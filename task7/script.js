const BATCH_SIZE = 10;
const SCROLL_THRESHOLD = 200;
const DEBOUNCE_DELAY = 300;
const SHORT_QUERY_DELAY = 2000;
const SHORT_QUERY_LENGTH = 5;
const API_URL = 'https://jsonplaceholder.typicode.com/posts';

const model = {
    posts: [],
    searchQuery: '',
    isLoading: false,
    allLoaded: false,
    currentPage: 0
};

const getVisiblePosts = () => {
    const query = model.searchQuery.toLowerCase().trim();
    if (query === '') return model.posts;
    return model.posts.filter((post) => post.title.toLowerCase().includes(query));
};

const fetchNextBatch = async () => {
    const nextPage = model.currentPage + 1;
    const url = `${API_URL}?_page=${nextPage}&_limit=${BATCH_SIZE}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error('Сервер вернул статус ' + response.status);
    }

    const data = await response.json();
    return { data, page: nextPage };
};

const listEl = document.getElementById('postList');
const loaderEl = document.getElementById('loader');
const errorEl = document.getElementById('errorMessage');
const endEl = document.getElementById('endMessage');
const emptyEl = document.getElementById('emptyMessage');

const createCard = (post) => {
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
};

const renderPosts = (posts) => {
    listEl.innerHTML = '';
    posts.forEach((post) => {
        listEl.appendChild(createCard(post));
    });
};

const setVisibility = (el, on) => {
    if (on) {
        el.classList.add('visible');
    } else {
        el.classList.remove('visible');
    }
};

const view = {
    renderPosts,
    showLoader: () => setVisibility(loaderEl, true),
    hideLoader: () => setVisibility(loaderEl, false),
    showError: () => setVisibility(errorEl, true),
    hideError: () => setVisibility(errorEl, false),
    showEnd: () => setVisibility(endEl, true),
    showEmpty: (on) => setVisibility(emptyEl, on)
};

let debounceTimer = null;
const searchInput = document.getElementById('searchInput');
const retryBtn = document.getElementById('retryBtn');

const needMore = () => {
    if (model.isLoading || model.allLoaded) return false;
    const remaining = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
    return remaining <= SCROLL_THRESHOLD;
};

const refreshList = () => {
    const visible = getVisiblePosts();
    view.renderPosts(visible);
    view.showEmpty(visible.length === 0 && model.posts.length > 0);
};

const loadMore = async () => {
    if (model.isLoading || model.allLoaded) return;

    model.isLoading = true;
    view.hideError();
    view.showLoader();

    try {
        const result = await fetchNextBatch();

        if (result.data.length === 0) {
            model.allLoaded = true;
            view.showEnd();
        } else {
            result.data.forEach((post) => {
                model.posts.push(post);
            });
            model.currentPage = result.page;
            refreshList();
        }
    } catch (error) {
        view.showError();
    } finally {
        model.isLoading = false;
        view.hideLoader();
    }

    setTimeout(() => {
        if (needMore()) {
            loadMore();
        }
    }, 100);
};

const getDebounceDelay = () => {
    if (searchInput.value.length <= SHORT_QUERY_LENGTH) {
        return SHORT_QUERY_DELAY;
    }
    return DEBOUNCE_DELAY;
};

const handleScroll = () => {
    if (needMore()) {
        loadMore();
    }
};

const handleSearch = () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        model.searchQuery = searchInput.value;
        refreshList();
    }, getDebounceDelay());
};

window.addEventListener('scroll', handleScroll);
searchInput.addEventListener('input', handleSearch);
retryBtn.addEventListener('click', () => {
    view.hideError();
    loadMore();
});

loadMore();
