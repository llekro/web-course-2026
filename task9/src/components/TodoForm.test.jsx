import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TodoForm from './TodoForm.jsx';

describe('TodoForm', () => {
    it('рендерит поле ввода и кнопку добавления', () => {
        render(<TodoForm onAdd={() => {}} />);
        expect(screen.getByPlaceholderText('Что нужно сделать?')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Добавить' })).toBeInTheDocument();
    });

    it('вызывает onAdd с текстом и флагом выполнения', async () => {
        const onAdd = vi.fn();
        const user = userEvent.setup();
        render(<TodoForm onAdd={onAdd} />);
        await user.type(screen.getByPlaceholderText('Что нужно сделать?'), 'Купить молоко');
        await user.click(screen.getByRole('button', { name: 'Добавить' }));
        expect(onAdd).toHaveBeenCalledWith('Купить молоко', false);
    });

    it('не вызывает onAdd для пустого текста', async () => {
        const onAdd = vi.fn();
        const user = userEvent.setup();
        render(<TodoForm onAdd={onAdd} />);
        await user.click(screen.getByRole('button', { name: 'Добавить' }));
        expect(onAdd).not.toHaveBeenCalled();
    });
});
