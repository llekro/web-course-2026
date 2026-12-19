import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TodoService, Task } from './todo.service';
import { TodoItemComponent } from './todo-item.component';
import { EmptyButtonComponent } from './empty-button.component';


type FilterId = 'all' | 'active' | 'done';

@Component({
    selector: 'app-root',
    standalone: true,
    imports: [CommonModule, FormsModule, TodoItemComponent, EmptyButtonComponent],
    templateUrl: './app.html'
}) 

@Component({
    selector: 'app-root',
    standalone: true,
    imports: [CommonModule, FormsModule, TodoItemComponent],
    templateUrl: './app.html'
})
export class App {
    text = '';
    completed = false;
    error = '';
    filter: FilterId = 'all';
    filters: { id: FilterId; label: string }[] = [
        { id: 'all', label: 'Все' },
        { id: 'active', label: 'Активные' },
        { id: 'done', label: 'Завершённые' }
    ];

    constructor(public todoService: TodoService) {}

    get visibleTasks(): Task[] {
        const tasks = this.todoService.getTasks();
        if (this.filter === 'active') return tasks.filter((t) => !t.completed);
        if (this.filter === 'done') return tasks.filter((t) => t.completed);
        return tasks;
    }

    get stats(): { total: number; left: number; done: number } {
        const tasks = this.todoService.getTasks();
        const done = tasks.filter((t) => t.completed).length;
        return { total: tasks.length, left: tasks.length - done, done };
    }

    trackById = (index: number, task: Task): number => task.id;

    addTask(): void {
        const value = this.text.trim();
        if (value === '') {
            this.error = 'Введите текст задачи';
            return;
        }
        this.todoService.addTask(value, this.completed);
        this.text = '';
        this.completed = false;
        this.error = '';
    }
}
