import type { Metadata } from 'next';
import './style.css';

export const metadata: Metadata = { title: 'ShivYatra', description: 'Jyotirling journey browser game' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="hi"><body>{children}</body></html>;
}
