const BASE = 'http://localhost:3001';

async function request(path, options = {}) {
    try {
        const response = await fetch(BASE + path, {
            headers: { 'Content-Type': 'application/json' },
            ...options
        });
        const data = await response.json().catch(() => null);
        if (!response.ok) {
            throw new Error(data && data.error ? data.error : 'Ошибка сервера: ' + response.status);
        }
        return data;
    } catch (error) {
        if (error.message === 'Failed to fetch') {
            throw new Error('Сервер недоступен. Запустите task10: npm start.');
        }
        throw error;
    }
}

export function getCategories() {
    return request('/categories');
}

export function createCategory(body) {
    return request('/categories', { method: 'POST', body: JSON.stringify(body) });
}

export function getTransactions(filters) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, value);
    });
    const query = params.toString();
    return request('/transactions' + (query ? '?' + query : ''));
}

export function createTransaction(body) {
    return request('/transactions', { method: 'POST', body: JSON.stringify(body) });
}

export function updateTransaction(id, body) {
    return request('/transactions/' + id, { method: 'PUT', body: JSON.stringify(body) });
}

export function deleteTransaction(id) {
    return request('/transactions/' + id, { method: 'DELETE' });
}
