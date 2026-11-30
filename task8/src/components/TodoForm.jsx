import { useState } from 'react';

/**
 * @param {{ onAdd: (text: string, completed: boolean) => void }} props
 */
export default function TodoForm({ onAdd }) {
    const [text, setText] = useState('');
    const [completed, setCompleted] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = (event) => {
        event.preventDefault();
        const value = text.trim();
        if (value === '') {
            setError('Введите текст задачи');
            return;
        }
        onAdd(value, completed);
        setText('');
        setCompleted(false);
        setError('');
    };

    return (
        <form className="todo-form" onSubmit={handleSubmit}>
            <input
                type="text"
                value={text}
                placeholder="Что нужно сделать?"
                onChange={(event) => setText(event.target.value)}
            />
            <label className="todo-form-check">
                <input
                    type="checkbox"
                    checked={completed}
                    onChange={(event) => setCompleted(event.target.checked)}
                />
                сразу выполнено
            </label>
            <button type="submit">Добавить</button>
            {error !== '' && <p className="form-error">{error}</p>}
        </form>
    );
}
