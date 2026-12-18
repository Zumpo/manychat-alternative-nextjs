import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'ManyChat Alternative - Zumpo + Next.js',
  description:
    'Open-source Instagram comment-to-DM, Click-to-WhatsApp attribution, and CRM lead sync powered by Zumpo.',
};

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
          backgroundColor: '#0b0d12',
          color: '#f3f4f6',
        }}
      >
        {children}
      </body>
    </html>
  );
}
