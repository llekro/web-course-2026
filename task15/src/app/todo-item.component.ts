import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Task } from './todo.service';

@Component({
    selector: 'app-todo-item',
    standalone: true,
    template: `
        <li class="todo-item" [class.done]="task.completed">
            <label class="todo-item-check">
                <input type="checkbox" [checked]="task.completed" (change)="toggle.emit(task.id)" />
                <span class="todo-item-text">{{ task.text }}</span>
            </label>
            <button type="button" class="todo-item-delete" (click)="delete.emit(task.id)">Удалить</button>
        </li>
    `
})
export class TodoItemComponent {
    @Input() task!: Task;
    @Output() toggle = new EventEmitter<number>();
    @Output() delete = new EventEmitter<number>();
}
