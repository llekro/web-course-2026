'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import TransactionList from '../components/TransactionList.js';

const EMPTY_FILTERS = { category_id: '', type: '', from: '', to: '' };

export default function HomePage() {
    const [transactions, setTransactions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [filters, setFilters] = useState(EMPTY_FILTERS);
    const [message, setMessage] = useState('');

    const load = useCallback(async () => {
        try {
            const params = new URLSearchParams();
            Object.entries(filters).forEach(([key, value]) => {
                if (value) params.set(key, value);
            });
            const query = params.toString();
            const response = await fetch('/api/transactions' + (query ? '?' + query : ''));
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Ошибка загрузки операций');
            setTransactions(data);
            setMessage('');
        } catch (error) {
            setMessage(error.message);
        }
    }, [filters]);

    useEffect(() => {
        (async () => {
            try {
                const response = await fetch('/api/categories');
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Ошибка загрузки категорий');
                setCategories(data);
            } catch (error) {
                setMessage(error.message);
            }
        })();
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const summary = useMemo(() => {
        const income = transactions.filter((tx) => tx.type === 'income').reduce((sum, tx) => sum + tx.amount, 0);
        const expense = transactions.filter((tx) => tx.type === 'expense').reduce((sum, tx) => sum + tx.amount, 0);
        return { income, expense, balance: income - expense };
    }, [transactions]);

    async function removeTransaction(id) {
        if (!confirm('Удалить операцию?')) return;
        try {
            const response = await fetch('/api/transactions/' + id, { method: 'DELETE' });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Ошибка удаления');
            load();
        } catch (error) {
            setMessage(error.message);
        }
    }

    return (
        <main className="page">
            <section className="summary">
                <div className="sum income"><small>Доходы</small><span>{summary.income.toFixed(2)}</span></div>
                <div className="sum expense"><small>Расходы</small><span>{summary.expense.toFixed(2)}</span></div>
                <div className="sum"><small>Баланс</small><span>{summary.balance.toFixed(2)}</span></div>
            </section>

            <section className="card">
                <h2>Фильтры</h2>
                <div className="filters">
                    <label>Категория
                        <select value={filters.category_id} onChange={(e) => setFilters({ ...filters, category_id: e.target.value })}>
                            <option value="">Все</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>{category.name}</option>
                            ))}
                        </select>
                    </label>
                    <label>Тип
                        <select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
                            <option value="">Все</option>
                            <option value="income">Доходы</option>
                            <option value="expense">Расходы</option>
                        </select>
                    </label>
                    <label>С даты<input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} /></label>
                    <label>По дату<input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} /></label>
                    <button type="button" className="ghost" onClick={() => setFilters(EMPTY_FILTERS)}>Сбросить</button>
                </div>
            </section>

            {message !== '' && <p className="message error">{message}</p>}

            <section className="card">
                <h2>Операции</h2>
                <TransactionList transactions={transactions} onDelete={removeTransaction} />
            </section>
        </main>
    );
}
