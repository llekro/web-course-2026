/**
 * @param {{ tasks: Array<{ id: number, text: string, completed: boolean }> }} props
 */
export default function Stats({ tasks }) {
    const done = tasks.filter((task) => task.completed).length;
    const left = tasks.length - done;

    return (
        <p className="stats">
            Всего: <b>{tasks.length}</b>, Осталось: <b>{left}</b>, Выполнено: <b>{done}</b>
        </p>
    );
}
