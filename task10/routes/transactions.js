import { Router } from 'express';
import db from '../db.js';

const router = Router();

function findJoined(id) {
    return db.prepare(`
        SELECT t.*, c.name AS category_name, c.type AS type
        FROM transactions t JOIN categories c ON c.id = t.category_id
        WHERE t.id = ?
    `).get(id);
}

function validate(amount, categoryId, date) {
    if (!Number.isFinite(amount) || amount <= 0) return 'amount должен быть числом больше 0';
    if (!Number.isInteger(categoryId)) return 'category_id должен быть целым числом';
    if (!db.prepare('SELECT id FROM categories WHERE id = ?').get(categoryId)) return 'Категория не найдена';
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return 'date должна быть в формате YYYY-MM-DD';
    return null;
}

router.get('/', (req, res) => {
    try {
        const { category_id, type, from, to } = req.query;
        if (type && !['income', 'expense'].includes(type)) {
            return res.status(400).json({ error: 'type должен быть income или expense' });
        }
        if (category_id && !Number.isInteger(Number(category_id))) {
            return res.status(400).json({ error: 'category_id должен быть целым числом' });
        }
        const conditions = [];
        const params = [];
        if (category_id) {
            conditions.push('t.category_id = ?');
            params.push(Number(category_id));
        }
        if (type) {
            conditions.push('c.type = ?');
            params.push(type);
        }
        if (from) {
            conditions.push('t.date >= ?');
            params.push(from);
        }
        if (to) {
            conditions.push('t.date <= ?');
            params.push(to);
        }
        const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
        const rows = db.prepare(`
            SELECT t.*, c.name AS category_name, c.type AS type
            FROM transactions t JOIN categories c ON c.id = t.category_id
            ${where}
            ORDER BY t.date DESC, t.id DESC
        `).all(...params);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', (req, res) => {
    try {
        const { amount, category_id, date, comment } = req.body || {};
        const error = validate(Number(amount), Number(category_id), date);
        if (error) return res.status(400).json({ error });
        const info = db.prepare(
            'INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)'
        ).run(Number(amount), Number(category_id), date, comment || '');
        res.status(201).json(findJoined(info.lastInsertRowid));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/:id', (req, res) => {
    try {
        const current = db.prepare('SELECT * FROM transactions WHERE id = ?').get(req.params.id);
        if (!current) return res.status(404).json({ error: 'Операция не найдена' });
        const body = req.body || {};
        const amount = body.amount !== undefined ? Number(body.amount) : current.amount;
        const categoryId = body.category_id !== undefined ? Number(body.category_id) : current.category_id;
        const date = body.date !== undefined ? body.date : current.date;
        const comment = body.comment !== undefined ? body.comment : current.comment;
        const error = validate(amount, categoryId, date);
        if (error) return res.status(400).json({ error });
        db.prepare(
            'UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?'
        ).run(amount, categoryId, date, comment, req.params.id);
        res.json(findJoined(req.params.id));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', (req, res) => {
    try {
        const info = db.prepare('DELETE FROM transactions WHERE id = ?').run(req.params.id);
        if (info.changes === 0) return res.status(404).json({ error: 'Операция не найдена' });
        res.json({ deleted: Number(req.params.id) });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
