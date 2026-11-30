import { NextResponse } from 'next/server';
import db from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        return NextResponse.json(db.prepare('SELECT * FROM categories ORDER BY id').all());
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const body = await request.json();
        const { name, type } = body || {};
        if (typeof name !== 'string' || name.trim() === '') {
            return NextResponse.json({ error: 'Название категории обязательно' }, { status: 400 });
        }
        if (!['income', 'expense'].includes(type)) {
            return NextResponse.json({ error: 'type должен быть income или expense' }, { status: 400 });
        }
        const info = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run(name.trim(), type);
        return NextResponse.json(db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid), { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
