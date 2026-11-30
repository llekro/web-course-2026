import TodoItem from './TodoItem.jsx';

/**
 * @param {{ tasks: Array<object>, onToggle: (id: number) => void, onDelete: (id: number) => void }} props
 */
export default function TodoList({ tasks, onToggle, onDelete }) {
    if (tasks.length === 0) {
        return <p className="empty">Пока пусто — добавьте первую задачу</p>;
    }

    return (
        <ul className="todo-list">
            {tasks.map((task) => (
                <TodoItem key={task.id} task={task} onToggle={onToggle} onDelete={onDelete} />
            ))}
        </ul>
    );
}
