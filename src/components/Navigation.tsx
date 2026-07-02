'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  BookOpen, 
  PlusCircle, 
  ClipboardList, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  School,
  GraduationCap
} from 'lucide-react';

export default function Navigation() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Load theme preference on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
      document.documentElement.classList.toggle('light', savedTheme === 'light');
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setTheme(prefersDark ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark', prefersDark);
      document.documentElement.classList.toggle('light', !prefersDark);
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    document.documentElement.classList.toggle('dark', nextTheme === 'dark');
    document.documentElement.classList.toggle('light', nextTheme === 'light');
  };

  const navItems = [
    { href: '/', label: 'แดชบอร์ดสถิติ', icon: LayoutDashboard },
    { href: '/media', label: 'คลังสื่อและแหล่งเรียนรู้', icon: BookOpen },
    { href: '/media/new', label: 'ลงทะเบียนสื่อการสอน', icon: PlusCircle },
    { href: '/reports/new', label: 'รายงานการใช้งานสื่อ', icon: ClipboardList },
  ];

  return (
    <>
      {/* Top Header */}
      <header className="sticky top-0 z-40 w-full glassmorphism border-b border-card-border shadow-xs">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary text-white shadow-md shadow-brand-primary-light">
              <School className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-foreground flex items-center gap-1.5">
                TUNorth EdMedia
                <span className="hidden md:inline-block text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-primary-light text-brand-primary">
                  มาตรฐาน 3.2.4
                </span>
              </h1>
              <p className="hidden sm:block text-xxs text-gray-500 dark:text-gray-400">
                ระบบสารสนเทศด้านสื่อ เทคโนโลยี และแหล่งเรียนรู้ โรงเรียนเตรียมอุดมศึกษาภาคเหนือ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-500 dark:text-gray-400"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5 text-amber-500" /> : <Moon className="h-5 w-5" />}
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 lg:hidden text-gray-500 dark:text-gray-400"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Sidebar Layout for Desktop */}
      <aside className="fixed bottom-0 top-16 left-0 z-30 hidden w-64 border-r border-card-border bg-card-bg p-6 lg:block">
        <div className="flex flex-col h-full justify-between">
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 group ${
                    isActive
                      ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary-light'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/60'
                  }`}
                >
                  <Icon className={`h-5 w-5 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-gray-400 dark:text-gray-500'}`} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          
          <div className="border-t border-card-border pt-4">
            <div className="flex items-center gap-3 p-2 rounded-xl bg-gray-50 dark:bg-gray-900/60">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-secondary text-white">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-foreground truncate">ครูผู้สอน / บุคลากร</p>
                <p className="text-xxs text-gray-400 truncate">ข้อมูลงานสื่อการสอน</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Mobile Drawer Menu */}
      <div
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-xs bg-card-bg p-6 shadow-xl transition-transform duration-300 lg:hidden top-16 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        } border-l border-card-border`}
      >
        <nav className="space-y-1.5 mt-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all group ${
                  isActive
                    ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary-light'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        
        <div className="border-t border-card-border mt-8 pt-4">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-900/60">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-secondary text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-foreground">ครูผู้สอน / บุคลากร</p>
              <p className="text-xxs text-gray-400">กลุ่มสาระและงานเทคโนโลยี</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
