import { Search, Moon, Sun, Monitor, Menu, User, LogOut } from 'lucide-react';
import { useTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Header() {
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-[60px] bg-white dark:bg-[#07111F] border-b border-[var(--color-border)] flex items-center justify-between px-4 md:px-6 shrink-0">
      <div className="flex items-center flex-1 max-w-2xl">
        <button className="md:hidden p-2 -ml-2 mr-2 text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]">
          <Menu className="w-5 h-5" />
        </button>
        <div className="relative w-full hidden sm:block">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-muted-foreground)]" />
          <input 
            type="text" 
            placeholder="Search topics, documents or ask anything..." 
            className="w-full bg-[#F1F5F9] dark:bg-[#101D30] border border-transparent dark:border-[var(--color-border)] rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-[var(--color-foreground)] transition-shadow"
          />
        </div>
      </div>

      <div className="flex items-center space-x-3 md:space-x-4">
        {/* Theme Toggle */}
        <div className="flex items-center bg-[#F1F5F9] dark:bg-[#101D30] rounded-full p-1 border border-transparent dark:border-[var(--color-border)]">
          <button 
            onClick={() => setTheme('light')}
            className={`p-1.5 rounded-full transition-colors ${theme === 'light' ? 'bg-white shadow-sm text-blue-600' : 'text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]'}`}
          >
            <Sun className="w-[14px] h-[14px]" />
          </button>
          <button 
            onClick={() => setTheme('system')}
            className={`p-1.5 rounded-full transition-colors ${theme === 'system' ? 'bg-white shadow-sm text-blue-600 dark:bg-[#14233A]' : 'text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]'}`}
          >
            <Monitor className="w-[14px] h-[14px]" />
          </button>
          <button 
            onClick={() => setTheme('dark')}
            className={`p-1.5 rounded-full transition-colors ${theme === 'dark' ? 'bg-[#14233A] shadow-sm text-blue-400' : 'text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]'}`}
          >
            <Moon className="w-[14px] h-[14px]" />
          </button>
        </div>

        {/* Profile Button with Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="w-8 h-8 rounded-full bg-blue-600/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 flex items-center justify-center font-semibold text-sm border border-blue-600/20 hover:bg-blue-600/20 transition-colors"
          >
            {userInitial}
          </button>
          
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#101D30] rounded-xl shadow-lg border border-gray-100 dark:border-[var(--color-border)] py-1 z-50">
              <div className="px-4 py-2 border-b border-gray-100 dark:border-[var(--color-border)]">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{user?.name || 'User'}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email || 'user@example.com'}</p>
              </div>
              <button onClick={() => { setDropdownOpen(false); navigate('/profile'); }} className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#14233A] flex items-center">
                <User className="w-4 h-4 mr-2" /> Profile
              </button>
              <button onClick={() => { setDropdownOpen(false); logout(); }} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 flex items-center">
                <LogOut className="w-4 h-4 mr-2" /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
