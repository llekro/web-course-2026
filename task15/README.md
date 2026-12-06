# Лабораторная 15: Todo-list на Angular
Переписан Todo-list из лабораторной 8: корневой компонент App (форма с [(ngModel)], фильтры, сводка), TodoItemComponent (@Input/@Output вместо props и колбэков), состояние вынесено в TodoService с @Injectable и внедряется в компонент через конструктор (DI) — аналог useState в App на React.
Сравнение с React: [(ngModel)] даёт двустороннее связывание из коробки (в React нужен useState + onChange), данные живут в сервисе с DI, а не в состоянии компонента, шаблоны с *ngFor/*ngIf похожи на условия в JSX, но строже отделены от класса компонента; непривычнее — больше шаблонного кода и TypeScript по умолчанию.
Запуск: npm install, npm start (ng serve), открыть http://localhost:4200.
