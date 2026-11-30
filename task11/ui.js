export function fillFilterCategories(select, categories) {
    select.innerHTML = '';
    const all = document.createElement('option');
    all.value = '';
    all.textContent = 'Все категории';
    select.appendChild(all);
    categories.forEach((category) => {
        const option = document.createElement('option');
        option.value = category.id;
        option.textContent = category.name;
        select.appendChild(option);
    });
}

export function fillFormCategories(select, categories, type) {
    const current = select.value;
    select.innerHTML = '';
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = '— выберите —';
    select.appendChild(placeholder);
    categories
        .filter((category) => category.type === type)
        .forEach((category) => {
            const option = document.createElement('option');
            option.value = category.id;
            option.textContent = category.name;
            select.appendChild(option);
        });
    select.value = current;
}

export function renderSummary(list, els) {
    const income = list.filter((tx) => tx.type === 'income').reduce((sum, tx) => sum + tx.amount, 0);
    const expense = list.filter((tx) => tx.type === 'expense').reduce((sum, tx) => sum + tx.amount, 0);
    els.income.textContent = income.toFixed(2);
    els.expense.textContent = expense.toFixed(2);
    els.balance.textContent = (income - expense).toFixed(2);
}

export function renderList(container, list, onEdit, onDelete) {
    container.innerHTML = '';
    if (list.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'empty';
        empty.textContent = 'Операций пока нет';
        container.appendChild(empty);
        return;
    }
    list.forEach((tx) => {
        const row = document.createElement('li');
        row.className = 'tx ' + tx.type;

        const info = document.createElement('div');
        info.className = 'tx-info';
        const title = document.createElement('span');
        title.className = 'tx-category';
        title.textContent = tx.category_name;
        const meta = document.createElement('span');
        meta.className = 'tx-meta';
        meta.textContent = tx.date + (tx.comment ? ' · ' + tx.comment : '');
        info.appendChild(title);
        info.appendChild(meta);

        const amount = document.createElement('span');
        amount.className = 'tx-amount';
        amount.textContent = (tx.type === 'income' ? '+' : '-') + tx.amount.toFixed(2);

        const actions = document.createElement('div');
        actions.className = 'tx-actions';
        const edit = document.createElement('button');
        edit.type = 'button';
        edit.textContent = 'Изменить';
        edit.addEventListener('click', () => onEdit(tx));
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'danger';
        remove.textContent = 'Удалить';
        remove.addEventListener('click', () => onDelete(tx.id));
        actions.appendChild(edit);
        actions.appendChild(remove);

        row.appendChild(info);
        row.appendChild(amount);
        row.appendChild(actions);
        container.appendChild(row);
    });
}

export function showMessage(el, text, kind) {
    el.textContent = text;
    el.className = 'message ' + (kind || '');
}
