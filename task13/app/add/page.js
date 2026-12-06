'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AddPage() {
    const router = useRouter();
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState({
        amount: '',
        type: 'expense',
        category_id: '',
        date: new Date().toISOString().slice(0, 10),
        comment: ''
    });
    const [message, setMessage] = useState('');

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

    async function handleSubmit(event) {
        event.preventDefault();
        const amount = Number(form.amount);
        if (!Number.isFinite(amount) || amount <= 0) {
            setMessage('Сумма должна быть числом больше 0');
            return;
        }
        if (!form.category_id) {
            setMessage('Выберите категорию');
            return;
        }
        try {
            const response = await fetch('/api/transactions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    amount,
                    category_id: Number(form.category_id),
                    date: form.date,
                    comment: form.comment.trim()
                })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Ошибка сохранения');
            router.push('/');
        } catch (error) {
            setMessage(error.message);
        }
    }

    const visibleCategories = categories.filter((category) => category.type === form.type);

    return (
        <main className="page">
            <section className="card">
                <h2>Новая операция</h2>
                <form className="form-grid" onSubmit={handleSubmit}>
                    <label>Сумма<input type="number" step="0.01" min="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required /></label>
                    <label>Тип
                        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value, category_id: '' })}>
                            <option value="expense">Расход</option>
                            <option value="income">Доход</option>
                        </select>
                    </label>
                    <label>Категория
                        <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} required>
                            <option value="">— выберите —</option>
                            {visibleCategories.map((category) => (
                                <option key={category.id} value={category.id}>{category.name}</option>
                            ))}
                        </select>
                    </label>
                    <label>Дата<input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></label>
                    <label className="wide">Комментарий<input type="text" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} placeholder="необязательно" /></label>
                    <div className="wide row">
                        <button type="submit">Добавить</button>
                    </div>
                </form>
                {message !== '' && <p className="message error">{message}</p>}
            </section>
        </main>
    );
}
