import './globals.css';
import { AppProvider } from '@/lib/AppContext';

export const metadata = {
  title: 'WMS',
  description: 'Warehouse Management System',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="tr">
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
