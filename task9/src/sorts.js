export const SORTS = [
    { id: 'newest', label: 'Сначала новые', compare: (a, b) => (b.createdAt || 0) - (a.createdAt || 0) },
    { id: 'oldest', label: 'Сначала старые', compare: (a, b) => (a.createdAt || 0) - (b.createdAt || 0) },
    { id: 'alpha', label: 'По алфавиту А→Я', compare: (a, b) => a.text.localeCompare(b.text, 'ru') },
    { id: 'reverse', label: 'По алфавиту Я→А', compare: (a, b) => b.text.localeCompare(a.text, 'ru') }
];
