# Лабораторная 16: защита итогового проекта
К защите представлен Zen-Money на Next.js (task12/task13): полный CRUD операций и категорий, фильтрация в SQL через API Route Handlers, динамический роут /transaction/[id], деплой на Vercel (ссылка в README task13).
Структура: app/ — страницы (данные приходят fetch-ем в useEffect, это CSR), app/api/ — route handlers (аналог Express из task10, но внутри одного приложения), lib/db.js — общее подключение better-sqlite3, components/ — клиентские компоненты с "use client".
Финальный чек-лист репозитория: task0-task7 — вёрстка, DOM, игры, Canvas, асинхронность; task8-task9 — React Todo (в task9 также тесты лаборатории 14, отчёт в task14); task10-task11 — Express + SQLite + клиент; task12-task13 — Next.js + Vercel; task15 — Angular; task16 — защита.
