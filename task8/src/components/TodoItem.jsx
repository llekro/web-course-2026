/**
 * @param {{ task: { id: number, text: string, completed: boolean }, onToggle: (id: number) => void, onDelete: (id: number) => void }} props
 */
export default function TodoItem({ task, onToggle, onDelete }) {
    return (
        <li className={task.completed ? 'todo-item done' : 'todo-item'}>
            <label className="todo-item-check">
                <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => onToggle(task.id)}
                />
                <span className="todo-item-text">{task.text}</span>
            </label>
            <button type="button" className="todo-item-delete" onClick={() => onDelete(task.id)}>
                Удалить
            </button>
        </li>
    );
}
