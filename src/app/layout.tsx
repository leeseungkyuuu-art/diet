import type { Metadata } from 'next';
import './globals.css';
import { ToastProvider } from '@/components/ui/toast';
import BottomNav from '@/components/BottomNav';

export const metadata: Metadata = {
  title: '다이어트 트래커',
  description: '개인 다이어트 & 운동 트래커',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className="h-full">
      <body className="h-full bg-[#0a0a0a] text-white antialiased">
        <ToastProvider>
          <div className="mx-auto max-w-[480px] min-h-full flex flex-col">
            <main className="flex-1 pb-20">{children}</main>
            <BottomNav />
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
