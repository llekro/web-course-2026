import { Router } from 'express';
import db from '../db.js';

const router = Router();

router.get('/', (req, res) => {
    try {
        res.json(db.prepare('SELECT * FROM categories ORDER BY id').all());
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', (req, res) => {
    try {
        const { name, type } = req.body || {};
        if (typeof name !== 'string' || name.trim() === '') {
            return res.status(400).json({ error: 'Название категории обязательно' });
        }
        if (!['income', 'expense'].includes(type)) {
            return res.status(400).json({ error: 'type должен быть income или expense' });
        }
        const info = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run(name.trim(), type);
        res.status(201).json(db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
