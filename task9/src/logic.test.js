import { describe, it, expect } from 'vitest';
import { FILTERS } from './filters.js';
import { SORTS } from './sorts.js';

const tasks = [
    { id: 1, text: 'Яблоко', completed: true, createdAt: 10 },
    { id: 2, text: 'банан', completed: false, createdAt: 30 },
    { id: 3, text: 'Вишня', completed: false, createdAt: 20 }
];

const applyFilter = (id, list) => list.filter(FILTERS.find((f) => f.id === id).test);
const applySort = (id, list) => [...list].sort(SORTS.find((s) => s.id === id).compare);

describe('фильтры', () => {
    it('all возвращает все задачи', () => {
        expect(applyFilter('all', tasks)).toHaveLength(3);
    });

    it('active оставляет только невыполненные', () => {
        expect(applyFilter('active', tasks).map((t) => t.id)).toEqual([2, 3]);
    });

    it('completed оставляет только выполненные', () => {
        expect(applyFilter('completed', tasks).map((t) => t.id)).toEqual([1]);
    });

    it('пустой список остаётся пустым', () => {
        expect(applyFilter('active', [])).toEqual([]);
    });
});

describe('сортировки', () => {
    it('newest ставит свежие задачи сначала', () => {
        expect(applySort('newest', tasks).map((t) => t.id)).toEqual([2, 3, 1]);
    });

    it('oldest ставит старые задачи сначала', () => {
        expect(applySort('oldest', tasks).map((t) => t.id)).toEqual([1, 3, 2]);
    });

    it('alpha сортирует по алфавиту', () => {
        expect(applySort('alpha', tasks).map((t) => t.id)).toEqual([2, 3, 1]);
    });

    it('reverse зеркалит алфавитный порядок', () => {
        expect(applySort('reverse', tasks).map((t) => t.id)).toEqual([1, 3, 2]);
    });

    it('сортировка не мутирует исходный массив', () => {
        const copy = [...tasks];
        applySort('alpha', tasks);
        expect(tasks).toEqual(copy);
    });
});
