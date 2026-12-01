class PostsModel {
    constructor() {
        this.posts = [];
        this.searchQuery = '';
        this.isLoading = false;
        this.allLoaded = false;
        this.currentPage = 0;
    }

    getVisiblePosts() {
        const query = this.searchQuery.toLowerCase().trim();
        if (query === '') return this.posts;
        return this.posts.filter((post) => post.title.toLowerCase().includes(query));
    }

    appendPosts(newPosts) {
        newPosts.forEach((post) => this.posts.push(post));
    }

    startLoading() {
        this.isLoading = true;
    }

    finishLoading() {
        this.isLoading = false;
    }

    advancePage() {
        this.currentPage += 1;
    }

    markAllLoaded() {
        this.allLoaded = true;
    }

    setSearchQuery(value) {
        this.searchQuery = value;
    }

    canLoadMore() {
        return !this.isLoading && !this.allLoaded;
    }
}

class PostsView {
    constructor() {
        this.listEl = document.getElementById('postList');
        this.loaderEl = document.getElementById('loader');
        this.errorEl = document.getElementById('errorMessage');
        this.endEl = document.getElementById('endMessage');
        this.emptyEl = document.getElementById('emptyMessage');
    }

    createCard(post) {
        const card = document.createElement('article');
        card.className = 'post-card';

        const user = document.createElement('span');
        user.className = 'post-user';
        user.textContent = 'Автор #' + post.userId;

        const title = document.createElement('h2');
        title.className = 'post-title';
        title.textContent = post.title;

        const text = document.createElement('p');
        text.className = 'post-body';
        text.textContent = post.body;

        card.appendChild(user);
        card.appendChild(title);
        card.appendChild(text);
        return card;
    }

    renderPosts(posts) {
        this.listEl.innerHTML = '';
        posts.forEach((post) => {
            this.listEl.appendChild(this.createCard(post));
        });
    }

    setVisibility(el, on) {
        if (on) {
            el.classList.add('visible');
        } else {
            el.classList.remove('visible');
        }
    }

    showLoader() {
        this.setVisibility(this.loaderEl, true);
    }

    hideLoader() {
        this.setVisibility(this.loaderEl, false);
    }

    showError() {
        this.setVisibility(this.errorEl, true);
    }

    hideError() {
        this.setVisibility(this.errorEl, false);
    }

    showEnd() {
        this.setVisibility(this.endEl, true);
    }

    showEmpty(on) {
        this.setVisibility(this.emptyEl, on);
    }
}

class AppController {
    constructor(model, view) {
        this.model = model;
        this.view = view;
        this.debounceTimer = null;
        this.searchInput = document.getElementById('searchInput');
        this.retryBtn = document.getElementById('retryBtn');

        this.searchInput.addEventListener('input', () => this.handleSearch());
        this.retryBtn.addEventListener('click', () => {
            this.view.hideError();
            this.loadMore();
        });
        window.addEventListener('scroll', () => this.handleScroll());
    }

    async fetchNextBatch() {
        const nextPage = this.model.currentPage + 1;
        const url = 'https://jsonplaceholder.typicode.com/posts?_page=' + nextPage + '&_limit=10';
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Сервер вернул статус ' + response.status);
        }
        return response.json();
    }

    refreshList() {
        const visible = this.model.getVisiblePosts();
        this.view.renderPosts(visible);
        this.view.showEmpty(visible.length === 0 && this.model.posts.length > 0);
    }

    needMore() {
        if (!this.model.canLoadMore()) return false;
        const remaining = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
        return remaining <= 200;
    }

    async loadMore() {
        if (!this.model.canLoadMore()) return;

        this.model.startLoading();
        this.view.hideError();
        this.view.showLoader();

        let loadedOk = false;
        try {
            const data = await this.fetchNextBatch();
            if (data.length === 0) {
                this.model.markAllLoaded();
                this.view.showEnd();
            } else {
                this.model.appendPosts(data);
                this.model.advancePage();
                this.refreshList();
                loadedOk = true;
            }
        } catch (error) {
            this.view.showError();
        } finally {
            this.model.finishLoading();
            this.view.hideLoader();
        }

        if (loadedOk) {
            setTimeout(() => {
                if (this.needMore()) {
                    this.loadMore();
                }
            }, 100);
        }
    }

    handleScroll() {
        if (this.needMore()) {
            this.loadMore();
        }
    }

    getDebounceDelay() {
        if (this.searchInput.value.length <= 5) {
            return 2000;
        }
        return 300;
    }

    handleSearch() {
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(() => {
            this.model.setSearchQuery(this.searchInput.value);
            this.refreshList();
        }, this.getDebounceDelay());
    }

    start() {
        this.loadMore();
    }
}

const model = new PostsModel();
const view = new PostsView();
const controller = new AppController(model, view);
controller.start();
