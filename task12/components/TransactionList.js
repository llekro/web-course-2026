'use client';

export default function TransactionList({ transactions, onDelete }) {
    if (transactions.length === 0) {
        return <p className="empty">Операций пока нет</p>;
    }
    return (
        <ul className="tx-list">
            {transactions.map((tx) => (
                <li key={tx.id} className={'tx ' + tx.type}>
                    <div className="tx-info">
                        <span className="tx-category">{tx.category_name}</span>
                        <span className="tx-meta">{tx.date}{tx.comment ? ' · ' + tx.comment : ''}</span>
                    </div>
                    <span className="tx-amount">{(tx.type === 'income' ? '+' : '-') + tx.amount.toFixed(2)}</span>
                    <button type="button" className="danger" onClick={() => onDelete(tx.id)}>Удалить</button>
                </li>
            ))}
        </ul>
    );
}
