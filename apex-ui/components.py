import os

base_dir = r"C:\Users\ashri\OneDrive\Desktop\Apex_AI\apex-ui"

def write(path, content):
    full_path = os.path.join(base_dir, path)
    os.makedirs(os.path.dirname(full_path), exist_ok=True)
    with open(full_path, 'w', encoding='utf-8') as f:
        f.write(content)

# components/layout/Layout.tsx
write("src/components/layout/Layout.tsx", """import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

export default function Layout() {
  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
""")

# components/layout/Sidebar.tsx
write("src/components/layout/Sidebar.tsx", """import { NavLink } from 'react-router-dom';
import { LayoutDashboard, MessageSquare, BookOpen, FileText, Languages, TrendingUp, Library, Settings, GraduationCap, FileQuestion } from 'lucide-react';
import { clsx } from 'clsx';

export default function Sidebar() {
  const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/chat', icon: MessageSquare, label: 'AI Chat' },
    { to: '/learn', icon: BookOpen, label: 'Learn' },
    { to: '/quiz', icon: FileQuestion, label: 'Quiz' },
    { to: '/documents', icon: FileText, label: 'Documents' },
    { to: '/translate', icon: Languages, label: 'Translate' },
    { to: '/progress', icon: TrendingUp, label: 'Progress' },
    { to: '/library', icon: Library, label: 'Offline Library' },
  ];

  return (
    <aside className="w-64 bg-card border-r border-border hidden md:flex flex-col">
      <div className="h-16 flex items-center px-6 border-b border-border">
        <GraduationCap className="w-8 h-8 text-primary mr-2" />
        <span className="font-bold text-xl tracking-tight">APEX AI</span>
      </div>
      
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => clsx(
              "flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
              isActive 
                ? "bg-primary/10 text-primary" 
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <item.icon className="w-5 h-5 mr-3" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-border">
        <NavLink
          to="/settings"
          className={({ isActive }) => clsx(
            "flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
            isActive 
              ? "bg-primary/10 text-primary" 
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <Settings className="w-5 h-5 mr-3" />
          Settings
        </NavLink>
      </div>
    </aside>
  );
}
""")

# components/layout/Header.tsx
write("src/components/layout/Header.tsx", """import { Bell, Search, Sun, Moon, Monitor, Menu } from 'lucide-react';
import { useTheme } from '../../theme/ThemeContext';

export default function Header() {
  const { theme, setTheme, isDarkMode } = useTheme();

  return (
    <header className="h-16 bg-card border-b border-border flex items-center justify-between px-4 md:px-6 shrink-0">
      <div className="flex items-center flex-1">
        <button className="md:hidden p-2 -ml-2 mr-2 text-muted-foreground hover:text-foreground">
          <Menu className="w-5 h-5" />
        </button>
        <div className="relative w-full max-w-md hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search..." 
            className="w-full bg-muted border-none rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>
      </div>

      <div className="flex items-center space-x-3 md:space-x-4">
        <button className="p-2 text-muted-foreground hover:bg-muted rounded-full transition-colors">
          <Bell className="w-5 h-5" />
        </button>
        
        <div className="flex items-center bg-muted rounded-full p-1">
          <button 
            onClick={() => setTheme('light')}
            className={`p-1.5 rounded-full transition-colors ${theme === 'light' ? 'bg-card shadow-sm text-primary' : 'text-muted-foreground'}`}
          >
            <Sun className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setTheme('system')}
            className={`p-1.5 rounded-full transition-colors ${theme === 'system' ? 'bg-card shadow-sm text-primary' : 'text-muted-foreground'}`}
          >
            <Monitor className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setTheme('dark')}
            className={`p-1.5 rounded-full transition-colors ${theme === 'dark' ? 'bg-card shadow-sm text-primary' : 'text-muted-foreground'}`}
          >
            <Moon className="w-4 h-4" />
          </button>
        </div>

        <div className="w-8 h-8 bg-primary/20 text-primary rounded-full flex items-center justify-center font-semibold text-sm border border-primary/30">
          ST
        </div>
      </div>
    </header>
  );
}
""")

# pages/Dashboard.tsx
write("src/pages/Dashboard.tsx", """import { Mic, ArrowRight, Brain, Clock, Target, Flame } from 'lucide-react';
import { mockUser, continueLearning, recentActivity } from '../mock/dashboard';

export default function Dashboard() {
  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Good morning, {mockUser.name}</h1>
        <p className="text-muted-foreground mt-1 text-lg">What would you like to learn today?</p>
      </div>

      {/* Main AI Input */}
      <div className="relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-primary/5 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-300 opacity-50"></div>
        <div className="relative bg-card border border-border shadow-sm rounded-2xl p-2 flex items-center">
          <input 
            type="text" 
            placeholder="Ask Apex AI anything..." 
            className="flex-1 bg-transparent border-none px-4 py-3 text-lg focus:outline-none"
          />
          <button className="p-3 text-muted-foreground hover:text-primary transition-colors bg-muted rounded-xl mr-2">
            <Mic className="w-5 h-5" />
          </button>
          <button className="px-6 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary/90 transition-colors shadow-sm">
            Ask
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Brain, label: 'Study Time', value: mockUser.studyTime, color: 'text-blue-500', bg: 'bg-blue-500/10' },
          { icon: Target, label: 'Questions', value: mockUser.questionsAsked, color: 'text-purple-500', bg: 'bg-purple-500/10' },
          { icon: ArrowRight, label: 'Quizzes', value: mockUser.quizzesCompleted, color: 'text-green-500', bg: 'bg-green-500/10' },
          { icon: Flame, label: 'Streak', value: `${mockUser.streak} Days`, color: 'text-orange-500', bg: 'bg-orange-500/10' },
        ].map((stat, i) => (
          <div key={i} className="bg-card border border-border rounded-2xl p-4 flex items-center space-x-4">
            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
              <p className="text-xl font-bold">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Continue Learning</h2>
            <button className="text-sm text-primary hover:underline font-medium">View all</button>
          </div>
          <div className="space-y-5">
            {continueLearning.map((item) => (
              <div key={item.id}>
                <div className="flex justify-between text-sm font-medium mb-2">
                  <span>{item.title}</span>
                  <span className="text-muted-foreground">{item.progress}%</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6">
          <h2 className="text-xl font-bold mb-6">Recent Activity</h2>
          <div className="space-y-4">
            {recentActivity.map((item) => (
              <div key={item.id} className="flex items-start space-x-3">
                <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                <div>
                  <p className="font-medium text-sm">{item.action}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
""")

# pages/Chat.tsx
write("src/pages/Chat.tsx", """import { Send, Paperclip, CheckCircle2, ChevronDown } from 'lucide-react';

export default function Chat() {
  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
      <div className="p-4 border-b border-border flex justify-between items-center bg-card z-10">
        <div className="flex items-center space-x-2">
          <span className="font-semibold text-lg">AI Assistant</span>
          <span className="px-2 py-0.5 bg-green-500/10 text-green-600 text-xs font-medium rounded-full flex items-center">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Offline Ready
          </span>
        </div>
        <button className="flex items-center space-x-1 text-sm font-medium bg-muted px-3 py-1.5 rounded-lg hover:bg-muted/80 transition">
          <span>General Mode</span>
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-secondary/30">
        {/* Mock Chat History */}
        <div className="flex flex-col space-y-4 max-w-3xl mx-auto w-full">
          <div className="self-end bg-primary text-primary-foreground px-5 py-3 rounded-2xl rounded-tr-sm max-w-[80%] shadow-sm">
            <p>Explain recursion in simple terms.</p>
          </div>
          
          <div className="self-start bg-card border border-border px-5 py-4 rounded-2xl rounded-tl-sm max-w-[85%] shadow-sm flex space-x-4">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
              <span className="text-primary font-bold text-xs">AI</span>
            </div>
            <div className="prose prose-sm dark:prose-invert">
              <p>Recursion is a technique where a function calls itself to solve a smaller piece of a problem.</p>
              <p>Think of it like looking up a word in a dictionary, and the definition contains another word you don't know, so you look that one up, and so on, until you find a word you understand (the <strong>base case</strong>), and then you can finally understand the original word.</p>
              <pre className="bg-muted p-3 rounded-lg mt-2 text-xs overflow-x-auto border border-border">
                <code>
{`function factorial(n) {
  // Base case
  if (n === 1) return 1;
  // Recursive step
  return n * factorial(n - 1);
}`}
                </code>
              </pre>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 bg-card border-t border-border">
        <div className="max-w-3xl mx-auto relative flex items-center">
          <button className="absolute left-3 text-muted-foreground hover:text-primary transition p-2">
            <Paperclip className="w-5 h-5" />
          </button>
          <input 
            type="text" 
            placeholder="Type your message..." 
            className="w-full bg-muted border border-transparent focus:border-primary/30 focus:bg-card focus:ring-0 rounded-xl pl-12 pr-12 py-3.5 transition-colors"
          />
          <button className="absolute right-3 bg-primary text-white p-2 rounded-lg hover:bg-primary/90 transition shadow-sm">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
""")

print("Components layout generated.")
