import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TodoItem from './TodoItem.jsx';

const task = { id: 7, text: 'Позвонить маме', completed: false };

describe('TodoItem', () => {
    it('показывает текст задачи', () => {
        render(<TodoItem task={task} onToggle={() => {}} onDelete={() => {}} />);
        expect(screen.getByText('Позвонить маме')).toBeInTheDocument();
    });

    it('вызывает onToggle с id при клике на чекбокс', async () => {
        const onToggle = vi.fn();
        const user = userEvent.setup();
        render(<TodoItem task={task} onToggle={onToggle} onDelete={() => {}} />);
        await user.click(screen.getByRole('checkbox'));
        expect(onToggle).toHaveBeenCalledWith(7);
    });

    it('вызывает onDelete с id при клике на кнопку удаления', async () => {
        const onDelete = vi.fn();
        const user = userEvent.setup();
        render(<TodoItem task={task} onToggle={() => {}} onDelete={onDelete} />);
        await user.click(screen.getByRole('button', { name: 'Удалить' }));
        expect(onDelete).toHaveBeenCalledWith(7);
    });
});
