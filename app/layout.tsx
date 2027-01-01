import type { Metadata } from 'next';
import './style.css';

export const metadata: Metadata = { title: { default: 'ShivYatra — मंदिरों की कहानियाँ', template: '%s | ShivYatra' }, description: 'सोमनाथ, काशी विश्वनाथ और केदारनाथ की कहानियाँ और यात्रा जानकारी।' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="hi"><body>{children}</body></html>;
}
