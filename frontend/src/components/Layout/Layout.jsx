import Header from './Header';
import Footer from './Footer';
import { Toaster } from 'react-hot-toast';
import { useTheme } from '../../context/ThemeContext';

export default function Layout({ children }) {
  const { isDark } = useTheme();
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <Toaster 
        position="bottom-right" 
        toastOptions={{ 
          duration: 2000, 
          style: { 
            borderRadius: '999px', 
            fontSize: '14px', 
            fontWeight: '500',
            background: isDark ? '#1e293b' : '#fff',
            color: isDark ? '#e2e8f0' : '#1e293b',
          } 
        }} 
      />
    </div>
  );
}

