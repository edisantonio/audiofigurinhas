import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'AUDIOFIGURINHAS | Dê voz às suas conversas', description: 'Figurinhas com áudio para deixar suas conversas no WhatsApp mais divertidas.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="pt-BR"><body>{children}</body></html>; }
