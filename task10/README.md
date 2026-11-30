# Лабораторная 10: Zen-Money, backend
Express + SQLite (better-sqlite3): маршруты GET/POST /categories и GET/POST/PUT/DELETE /transactions, фильтрация по категории, типу и диапазону дат выполняется в SQL (WHERE), валидация на сервере, ответы 400/404/500 с телом { error }.
Запуск: npm install, затем npm start (порт 3001). База database.sqlite создаётся автоматически при первом старте; если таблица categories пуста, добавляются стартовые категории.
Проверка маршрутов: при запущенном сервере во втором терминале выполнить node check.mjs; лог запросов сохранён в check-log.txt.
