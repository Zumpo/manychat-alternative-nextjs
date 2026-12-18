import type { Metadata } from 'next';
import { DM_Sans, JetBrains_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ManyChat Alternative -- Zumpo Automation Studio on Next.js',
  description:
    'Open-source Instagram comment-to-DM, Click-to-WhatsApp attribution, and CRM lead sync powered by Zumpo and Next.js App Router.',
};

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-[#f6f5f1] font-sans text-[#161614] antialiased selection:bg-[#161614] selection:text-white">
        {children}
      </body>
    </html>
  );
}
