import { NextResponse } from 'next/server';
import db from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function validate(amount, categoryId, date) {
    if (!Number.isFinite(amount) || amount <= 0) return 'amount должен быть числом больше 0';
    if (!Number.isInteger(categoryId)) return 'category_id должен быть целым числом';
    if (!db.prepare('SELECT id FROM categories WHERE id = ?').get(categoryId)) return 'Категория не найдена';
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return 'date должна быть в формате YYYY-MM-DD';
    return null;
}

function findJoined(id) {
    return db.prepare(`
        SELECT t.*, c.name AS category_name, c.type AS type
        FROM transactions t JOIN categories c ON c.id = t.category_id
        WHERE t.id = ?
    `).get(id);
}

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const categoryId = searchParams.get('category_id');
        const type = searchParams.get('type');
        const from = searchParams.get('from');
        const to = searchParams.get('to');
        if (type && !['income', 'expense'].includes(type)) {
            return NextResponse.json({ error: 'type должен быть income или expense' }, { status: 400 });
        }
        if (categoryId && !Number.isInteger(Number(categoryId))) {
            return NextResponse.json({ error: 'category_id должен быть целым числом' }, { status: 400 });
        }
        const conditions = [];
        const params = [];
        if (categoryId) { conditions.push('t.category_id = ?'); params.push(Number(categoryId)); }
        if (type) { conditions.push('c.type = ?'); params.push(type); }
        if (from) { conditions.push('t.date >= ?'); params.push(from); }
        if (to) { conditions.push('t.date <= ?'); params.push(to); }
        const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
        const rows = db.prepare(`
            SELECT t.*, c.name AS category_name, c.type AS type
            FROM transactions t JOIN categories c ON c.id = t.category_id
            ${where}
            ORDER BY t.date DESC, t.id DESC
        `).all(...params);
        return NextResponse.json(rows);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const body = await request.json();
        const { amount, category_id, date, comment } = body || {};
        const error = validate(Number(amount), Number(category_id), date);
        if (error) return NextResponse.json({ error }, { status: 400 });
        const info = db.prepare(
            'INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)'
        ).run(Number(amount), Number(category_id), date, comment || '');
        return NextResponse.json(findJoined(info.lastInsertRowid), { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
