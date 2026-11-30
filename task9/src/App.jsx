import { useCallback, useEffect, useMemo, useState } from 'react';
import TodoForm from './components/TodoForm.jsx';
import Filters from './components/Filters.jsx';
import Sorts from './components/Sorts.jsx';
import Stats from './components/Stats.jsx';
import TodoList from './components/TodoList.jsx';
import { FILTERS } from './filters.js';
import { SORTS } from './sorts.js';

const STORAGE_KEY = 'todo-react-tasks';
const INITIAL_TASKS = [
    { id: 1, text: 'Разобраться с компонентами', completed: true, createdAt: 1 },
    { id: 2, text: 'Сдать лабораторную 9', completed: false, createdAt: 2 }
];

export default function App() {
    const [tasks, setTasks] = useState(INITIAL_TASKS);
    const [ready, setReady] = useState(false);
    const [filterId, setFilterId] = useState('all');
    const [sortId, setSortId] = useState('newest');

    useEffect(() => {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            try {
                setTasks(JSON.parse(raw));
            } catch {
                localStorage.removeItem(STORAGE_KEY);
            }
        }
        setReady(true);
    }, []);

    useEffect(() => {
        if (!ready) return;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }, [tasks, ready]);

    useEffect(() => {
        const left = tasks.filter((task) => !task.completed).length;
        document.title = 'Осталось: ' + left + ' — Todo на React';
    }, [tasks]);

    const addTask = useCallback((text, completed) => {
        setTasks((prev) => {
            const id = prev.reduce((max, task) => Math.max(max, task.id), 0) + 1;
            return [...prev, { id, text, completed, createdAt: Date.now() }];
        });
    }, []);

    const toggleTask = useCallback((id) => {
        setTasks((prev) => prev.map((task) => (
            task.id === id ? { ...task, completed: !task.completed } : task
        )));
    }, []);

    const deleteTask = useCallback((id) => {
        setTasks((prev) => prev.filter((task) => task.id !== id));
    }, []);

    const visibleTasks = useMemo(() => {
        const filter = FILTERS.find((item) => item.id === filterId);
        const sort = SORTS.find((item) => item.id === sortId);
        const filtered = tasks.filter(filter.test);
        return [...filtered].sort(sort.compare);
    }, [tasks, filterId, sortId]);

    return (
        <main className="page">
            <h1>Список задач</h1>
            <TodoForm onAdd={addTask} />
            <Filters filters={FILTERS} current={filterId} onChange={setFilterId} />
            <Sorts sorts={SORTS} current={sortId} onChange={setSortId} />
            <Stats tasks={tasks} />
            <TodoList tasks={visibleTasks} onToggle={toggleTask} onDelete={deleteTask} />
        </main>
    );
}
