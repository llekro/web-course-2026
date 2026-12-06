import { NextResponse } from 'next/server';
import db from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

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

export async function GET(request, context) {
    try {
        const { id } = await context.params;
        const row = findJoined(id);
        if (!row) return NextResponse.json({ error: 'Операция не найдена' }, { status: 404 });
        return NextResponse.json(row);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PUT(request, context) {
    try {
        const { id } = await context.params;
        const current = db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);
        if (!current) return NextResponse.json({ error: 'Операция не найдена' }, { status: 404 });
        const body = await request.json();
        const amount = body.amount !== undefined ? Number(body.amount) : current.amount;
        const categoryId = body.category_id !== undefined ? Number(body.category_id) : current.category_id;
        const date = body.date !== undefined ? body.date : current.date;
        const comment = body.comment !== undefined ? body.comment : current.comment;
        const error = validate(amount, categoryId, date);
        if (error) return NextResponse.json({ error }, { status: 400 });
        db.prepare(
            'UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?'
        ).run(amount, categoryId, date, comment, id);
        return NextResponse.json(findJoined(id));
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE(request, context) {
    try {
        const { id } = await context.params;
        const info = db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
        if (info.changes === 0) return NextResponse.json({ error: 'Операция не найдена' }, { status: 404 });
        return NextResponse.json({ deleted: Number(id) });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
