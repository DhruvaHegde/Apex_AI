import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { apiClient } from '../../api/client';
import { 
  Home, 
  MessageCircle, 
  Brain, 
  FileText, 
  Languages,
  BarChart3
} from 'lucide-react';

const navItems = [
  { name: 'Home', path: '/dashboard', icon: Home },
  { name: 'Chat', path: '/chat', icon: MessageCircle },
  { name: 'Quiz', path: '/quiz', icon: Brain },
  { name: 'Documents', path: '/documents', icon: FileText },
  { name: 'Translate', path: '/translate', icon: Languages },
  { name: 'Progress', path: '/progress', icon: BarChart3 },
];

export default function Sidebar() {
  const [modelName, setModelName] = useState<string>('offline');

  useEffect(() => {
    async function checkHealth() {
      try {
        const res = await apiClient.get<{ model_name: string }>('/health');
        if (res?.model_name) {
          setModelName(res.model_name);
        }
      } catch (err) {
        setModelName('offline');
      }
    }
    checkHealth();
  }, []);

  return (
    <aside className="hidden md:flex flex-col w-[240px] h-full bg-white dark:bg-[#0B1626] border-r border-[var(--color-border)] shrink-0">
      <div className="p-4 md:p-5 flex flex-col mb-2">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-xl">
            A
          </div>
          <span className="font-bold text-lg tracking-tight">Apex AI</span>
        </div>
        <p className="text-xs text-[var(--color-muted-foreground)] mt-1.5 ml-1">Your Offline Learning Assistant</p>
      </div>
      
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) => (
              `flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors text-sm font-medium
              ${isActive 
                ? "bg-blue-600 text-white shadow-sm" 
                : "text-[var(--color-muted-foreground)] hover:bg-blue-500/10 hover:text-blue-600 dark:hover:text-blue-400"
              }`
            )}
          >
            <item.icon className="w-[18px] h-[18px]" />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4">
        <div className="bg-[var(--color-muted)] rounded-xl p-3 text-xs border border-[var(--color-border)]">
          <div className="flex items-center space-x-2 mb-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="font-semibold text-[var(--color-foreground)]">Fully Offline</span>
          </div>
          <div className="text-[var(--color-muted-foreground)] space-y-1">
            <p>AI Model: {modelName}</p>
            <p>Storage: 6.2 GB free</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
