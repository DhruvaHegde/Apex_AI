import os
import json

base_dir = r"C:\Users\ashri\OneDrive\Desktop\Apex_AI\apex-ui"

# Create directories
directories = [
    "src/components/layout",
    "src/components/common",
    "src/pages",
    "src/mock",
    "src/theme",
    "src/types"
]
for d in directories:
    os.makedirs(os.path.join(base_dir, d), exist_ok=True)

def write(path, content):
    with open(os.path.join(base_dir, path), 'w', encoding='utf-8') as f:
        f.write(content)

# vite.config.ts
write("vite.config.ts", """import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
""")

# src/index.css (Tailwind v4)
write("src/index.css", """@import "tailwindcss";

@theme {
  --color-primary: #3b82f6;
  --color-primary-foreground: #ffffff;
  --color-secondary: #f1f5f9;
  --color-secondary-foreground: #0f172a;
  
  --color-background: #ffffff;
  --color-foreground: #0f172a;
  --color-card: #ffffff;
  --color-card-foreground: #0f172a;
  --color-border: #e2e8f0;
  --color-muted: #f1f5f9;
  --color-muted-foreground: #64748b;
  --color-success: #22c55e;
  --color-warning: #f59e0b;
  --color-danger: #ef4444;
}

@custom-variant dark (&:is(.dark *));

.dark {
  --color-background: #0f172a;
  --color-foreground: #f8fafc;
  --color-card: #1e293b;
  --color-card-foreground: #f8fafc;
  --color-border: #334155;
  --color-muted: #1e293b;
  --color-muted-foreground: #94a3b8;
  --color-secondary: #1e293b;
  --color-secondary-foreground: #f8fafc;
}

body {
  background-color: var(--color-background);
  color: var(--color-foreground);
  font-family: system-ui, -apple-system, sans-serif;
}
""")

# src/main.tsx
write("src/main.tsx", """import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { ThemeProvider } from './theme/ThemeContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
""")

# src/theme/ThemeContext.tsx
write("src/theme/ThemeContext.tsx", """import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

type Theme = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  isDarkMode: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem('theme') as Theme) || 'system';
  });

  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    localStorage.setItem('theme', theme);
    
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
      setIsDarkMode(systemTheme === 'dark');
    } else {
      root.classList.add(theme);
      setIsDarkMode(theme === 'dark');
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, isDarkMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
""")

# mock/dashboard.ts
write("src/mock/dashboard.ts", """
export const mockUser = {
  name: "Student",
  streak: 5,
  studyTime: "12h 45m",
  questionsAsked: 134,
  quizzesCompleted: 12
};

export const continueLearning = [
  { id: 1, title: "Operating Systems", progress: 78 },
  { id: 2, title: "Data Structures", progress: 64 },
  { id: 3, title: "Database Management", progress: 52 }
];

export const recentActivity = [
  { id: 1, action: "Asked about recursion", time: "2h ago" },
  { id: 2, action: "Completed DBMS quiz", time: "4h ago" },
  { id: 3, action: "Studied Operating Systems PDF", time: "1d ago" },
  { id: 4, action: "Practiced Kannada translation", time: "2d ago" }
];
""")

# src/App.tsx
write("src/App.tsx", """import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Chat from './pages/Chat';
import Learn from './pages/Learn';
import Quiz from './pages/Quiz';
import Documents from './pages/Documents';
import Translate from './pages/Translate';
import Progress from './pages/Progress';
import Library from './pages/Library';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="chat" element={<Chat />} />
          <Route path="learn" element={<Learn />} />
          <Route path="quiz" element={<Quiz />} />
          <Route path="documents" element={<Documents />} />
          <Route path="translate" element={<Translate />} />
          <Route path="progress" element={<Progress />} />
          <Route path="library" element={<Library />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
""")

print("Setup completed successfully.")
