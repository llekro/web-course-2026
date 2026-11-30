import express from 'express';
import cors from 'cors';
import categoriesRouter from './routes/categories.js';
import transactionsRouter from './routes/transactions.js';

const app = express();
app.use(cors());
app.use(express.json());
app.use('/categories', categoriesRouter);
app.use('/transactions', transactionsRouter);
app.use((req, res) => res.status(404).json({ error: 'Маршрут не найден' }));

app.listen(3001, () => console.log('Zen-Money API: http://localhost:3001'));
