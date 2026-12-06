import Link from 'next/link';
import './globals.css';

export const metadata = {
    title: 'Zen-Money Next',
    description: 'Домашняя бухгалтерия на Next.js'
};

export default function RootLayout({ children }) {
    return (
        <html lang="ru">
            <body>
                <header className="topbar">
                    <span className="logo">Zen-Money</span>
                    <nav className="nav">
                        <Link href="/">Операции</Link>
                        <Link href="/add">Добавить</Link>
                    </nav>
                </header>
                {children}
            </body>
        </html>
    );
}
