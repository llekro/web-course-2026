import * as api from './api.js';
import * as ui from './ui.js';

const SETTINGS_KEY = 'zen-money-ui';

function loadSettings() {
    try {
        return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {};
    } catch {
        return {};
    }
}

function saveSettings(patch) {
    const next = { ...loadSettings(), ...patch };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
}

async function init() {
    const els = {
        message: document.getElementById('message'),
        sumIncome: document.getElementById('sumIncome'),
        sumExpense: document.getElementById('sumExpense'),
        sumBalance: document.getElementById('sumBalance'),
        filterCategory: document.getElementById('filterCategory'),
        filterType: document.getElementById('filterType'),
        filterFrom: document.getElementById('filterFrom'),
        filterTo: document.getElementById('filterTo'),
        resetFilters: document.getElementById('resetFilters'),
        form: document.getElementById('txForm'),
        formAmount: document.getElementById('formAmount'),
        formType: document.getElementById('formType'),
        formCategory: document.getElementById('formCategory'),
        formDate: document.getElementById('formDate'),
        formComment: document.getElementById('formComment'),
        submitBtn: document.getElementById('submitBtn'),
        cancelEdit: document.getElementById('cancelEdit'),
        categoryForm: document.getElementById('categoryForm'),
        categoryName: document.getElementById('categoryName'),
        categoryType: document.getElementById('categoryType'),
        list: document.getElementById('list'),
        themeBtn: document.getElementById('themeBtn')
    };

    let categories = [];
    let editingId = null;
    const settings = loadSettings();

    if (settings.theme === 'dark') document.body.classList.add('dark');

    async function refreshCategories() {
        categories = await api.getCategories();
        ui.fillFilterCategories(els.filterCategory, categories);
        els.filterCategory.value = settings.category || '';
        els.filterType.value = settings.type || '';
        els.filterFrom.value = settings.from || '';
        els.filterTo.value = settings.to || '';
        ui.fillFormCategories(els.formCategory, categories, els.formType.value);
    }

    function currentFilters() {
        return {
            category_id: els.filterCategory.value,
            type: els.filterType.value,
            from: els.filterFrom.value,
            to: els.filterTo.value
        };
    }

    async function refreshList() {
        try {
            const list = await api.getTransactions(currentFilters());
            ui.renderList(els.list, list, startEdit, removeTransaction);
            ui.renderSummary(list, { income: els.sumIncome, expense: els.sumExpense, balance: els.sumBalance });
        } catch (error) {
            ui.showMessage(els.message, error.message, 'error');
        }
    }

    function resetForm() {
        editingId = null;
        els.form.reset();
        els.formDate.value = new Date().toISOString().slice(0, 10);
        ui.fillFormCategories(els.formCategory, categories, els.formType.value);
        els.submitBtn.textContent = 'Добавить';
        els.cancelEdit.hidden = true;
    }

    function startEdit(tx) {
        editingId = tx.id;
        els.formAmount.value = tx.amount;
        els.formType.value = tx.type;
        ui.fillFormCategories(els.formCategory, categories, tx.type);
        els.formCategory.value = tx.category_id;
        els.formDate.value = tx.date;
        els.formComment.value = tx.comment || '';
        els.submitBtn.textContent = 'Сохранить';
        els.cancelEdit.hidden = false;
    }

    async function removeTransaction(id) {
        if (!confirm('Удалить операцию?')) return;
        try {
            await api.deleteTransaction(id);
            await refreshList();
        } catch (error) {
            ui.showMessage(els.message, error.message, 'error');
        }
    }

    els.form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const amount = Number(els.formAmount.value);
        if (!Number.isFinite(amount) || amount <= 0) {
            ui.showMessage(els.message, 'Сумма должна быть числом больше 0', 'error');
            return;
        }
        if (!els.formCategory.value) {
            ui.showMessage(els.message, 'Выберите категорию', 'error');
            return;
        }
        if (!els.formDate.value) {
            ui.showMessage(els.message, 'Укажите дату', 'error');
            return;
        }
        const body = {
            amount,
            category_id: Number(els.formCategory.value),
            date: els.formDate.value,
            comment: els.formComment.value.trim()
        };
        try {
            if (editingId) {
                await api.updateTransaction(editingId, body);
            } else {
                await api.createTransaction(body);
            }
            resetForm();
            ui.showMessage(els.message, '', '');
            await refreshList();
        } catch (error) {
            ui.showMessage(els.message, error.message, 'error');
        }
    });

    els.formType.addEventListener('change', () => {
        ui.fillFormCategories(els.formCategory, categories, els.formType.value);
    });

    els.cancelEdit.addEventListener('click', resetForm);

    els.categoryForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const name = els.categoryName.value.trim();
        if (!name) {
            ui.showMessage(els.message, 'Введите название категории', 'error');
            return;
        }
        try {
            await api.createCategory({ name, type: els.categoryType.value });
            els.categoryName.value = '';
            await refreshCategories();
            ui.showMessage(els.message, 'Категория добавлена', 'ok');
        } catch (error) {
            ui.showMessage(els.message, error.message, 'error');
        }
    });

    [els.filterCategory, els.filterType, els.filterFrom, els.filterTo].forEach((input) => {
        input.addEventListener('change', () => {
            saveSettings(currentFilters());
            refreshList();
        });
    });

    els.resetFilters.addEventListener('click', () => {
        els.filterCategory.value = '';
        els.filterType.value = '';
        els.filterFrom.value = '';
        els.filterTo.value = '';
        saveSettings(currentFilters());
        refreshList();
    });

    els.themeBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark');
        saveSettings({ theme: document.body.classList.contains('dark') ? 'dark' : 'light' });
    });

    try {
        await refreshCategories();
    } catch (error) {
        ui.showMessage(els.message, error.message, 'error');
    }
    resetForm();
    await refreshList();
}

init();
