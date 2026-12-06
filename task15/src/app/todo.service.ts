import { Injectable } from '@angular/core';

export interface Task {
    id: number;
    text: string;
    completed: boolean;
}

@Injectable({ providedIn: 'root' })
export class TodoService {
    private tasks: Task[] = [
        { id: 1, text: 'Разобраться с Angular', completed: false },
        { id: 2, text: 'Сдать лабораторную 15', completed: true }
    ];
    private nextId = 3;

    getTasks(): Task[] {
        return this.tasks;
    }

    addTask(text: string, completed: boolean): void {
        this.tasks = [...this.tasks, { id: this.nextId, text, completed }];
        this.nextId += 1;
    }

    toggleTask(id: number): void {
        this.tasks = this.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
    }

    deleteTask(id: number): void {
        this.tasks = this.tasks.filter((t) => t.id !== id);
    }
}
