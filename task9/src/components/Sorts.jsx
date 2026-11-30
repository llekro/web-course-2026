/**
 * @param {{ sorts: Array<{ id: string, label: string }>, current: string, onChange: (id: string) => void }} props
 */
export default function Sorts({ sorts, current, onChange }) {
    return (
        <div className="filters" role="group" aria-label="Сортировка задач">
            {sorts.map((sort) => (
                <button
                    key={sort.id}
                    type="button"
                    className={sort.id === current ? 'filter-btn active' : 'filter-btn'}
                    onClick={() => onChange(sort.id)}
                >
                    {sort.label}
                </button>
            ))}
        </div>
    );
}
