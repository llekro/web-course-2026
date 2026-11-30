import { memo } from 'react';

/**
 * @param {{ tasks: Array<{ id: number, text: string, completed: boolean }> }} props
 */
const Stats = memo(function Stats({ tasks }) {
    const done = tasks.filter((task) => task.completed).length;
    const left = tasks.length - done;

    return (
        <p className="stats">
            Всего: <b>{tasks.length}</b>, Осталось: <b>{left}</b>, Выполнено: <b>{done}</b>
        </p>
    );
});

export default Stats;
