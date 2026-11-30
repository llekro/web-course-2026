/**
 * @param {{ filters: Array<{ id: string, label: string }>, current: string, onChange: (id: string) => void }} props
 */
export default function Filters({ filters, current, onChange }) {
    return (
        <div className="filters" role="group" aria-label="Фильтры задач">
            {filters.map((filter) => (
                <button
                    key={filter.id}
                    type="button"
                    className={filter.id === current ? 'filter-btn active' : 'filter-btn'}
                    onClick={() => onChange(filter.id)}
                >
                    {filter.label}
                </button>
            ))}
        </div>
    );
}
