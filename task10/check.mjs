import { writeFileSync } from 'node:fs';

const BASE = 'http://localhost:3001';
const lines = [];

async function call(method, path, body) {
    const res = await fetch(BASE + path, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined
    });
    const data = await res.json().catch(() => null);
    const line = method + ' ' + path + ' -> ' + res.status + ' ' + JSON.stringify(data);
    lines.push(line);
    console.log(line);
    return data;
}

await call('GET', '/categories');
const category = await call('POST', '/categories', { name: 'Кафе', type: 'expense' });
await call('GET', '/transactions');
const tx = await call('POST', '/transactions', { amount: 12.5, category_id: category.id, date: '2026-12-01', comment: 'латте' });
await call('GET', '/transactions?type=expense&from=2026-12-01&to=2026-12-31');
await call('PUT', '/transactions/' + tx.id, { amount: 15, comment: 'латте и круассан' });
await call('DELETE', '/transactions/' + tx.id);
await call('DELETE', '/transactions/999999');
await call('POST', '/transactions', { amount: -5, category_id: 1, date: '2026-12-01' });

writeFileSync('check-log.txt', lines.join('\n') + '\n', 'utf8');
