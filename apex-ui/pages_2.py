import os

base_dir = r"C:\Users\ashri\OneDrive\Desktop\Apex_AI\apex-ui"

def write(path, content):
    full_path = os.path.join(base_dir, path)
    os.makedirs(os.path.dirname(full_path), exist_ok=True)
    with open(full_path, 'w', encoding='utf-8') as f:
        f.write(content)

# pages/Progress.tsx
write("src/pages/Progress.tsx", """import { Target, TrendingUp, Award, Calendar, BookOpen, Brain, Zap } from 'lucide-react';

export default function Progress() {
  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Student Analytics</h1>
          <p className="text-muted-foreground mt-1">Track your learning journey and mastery</p>
        </div>
        <button className="bg-card border border-border px-4 py-2 rounded-lg text-sm font-medium hover:bg-muted transition-colors shadow-sm">
          Download Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border border-border rounded-2xl p-6 flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 to-emerald-500"></div>
          <h3 className="text-sm font-medium text-muted-foreground mb-4">Overall Mastery</h3>
          <div className="relative w-32 h-32 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path strokeDasharray="100, 100" className="text-muted stroke-current" strokeWidth="3" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <path strokeDasharray="78, 100" className="text-primary stroke-current" strokeWidth="3" fill="none" strokeLinecap="round" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            </svg>
            <div className="absolute text-3xl font-bold">78%</div>
          </div>
          <p className="text-sm text-muted-foreground mt-4 flex items-center"><TrendingUp className="w-4 h-4 mr-1 text-green-500" /> +5% from last week</p>
        </div>

        <div className="md:col-span-2 grid grid-cols-2 gap-4">
          {[
            { label: 'Study Time', value: '34h 15m', icon: Calendar, color: 'text-blue-500', bg: 'bg-blue-500/10' },
            { label: 'Questions Asked', value: '412', icon: Brain, color: 'text-purple-500', bg: 'bg-purple-500/10' },
            { label: 'Quizzes Completed', value: '28', icon: Target, color: 'text-orange-500', bg: 'bg-orange-500/10' },
            { label: 'Quiz Accuracy', value: '84%', icon: Award, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
            { label: 'Current Streak', value: '12 Days', icon: Zap, color: 'text-red-500', bg: 'bg-red-500/10' },
            { label: 'Topics Mastered', value: '45', icon: BookOpen, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          ].map((stat, i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-4 flex items-center space-x-3">
              <div className={`p-2.5 rounded-lg ${stat.bg} ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
                <p className="text-lg font-bold">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-2xl p-6">
          <h2 className="text-xl font-bold mb-6">Subject Progress</h2>
          <div className="space-y-5">
            {[
              { name: 'Mathematics', val: 82 },
              { name: 'Computer Science', val: 78 },
              { name: 'DBMS', val: 65 },
              { name: 'Operating Systems', val: 50 },
              { name: 'Science', val: 40 },
            ].map((s, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm font-medium mb-1.5">
                  <span>{s.name}</span>
                  <span className="text-muted-foreground">{s.val}%</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: `${s.val}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 flex flex-col justify-between">
          <h2 className="text-xl font-bold mb-6">Study Focus Analysis</h2>
          <div className="flex-1 flex flex-col justify-center items-center text-center p-6 border-2 border-dashed border-border rounded-xl">
            <TrendingUp className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="font-semibold mb-2">Strongest: Mathematics</h3>
            <p className="text-sm text-muted-foreground mb-4">You're doing great! Accuracy is consistently above 90%.</p>
            <h3 className="font-semibold text-orange-500 mb-2 mt-2">Needs Review: Operating Systems</h3>
            <p className="text-sm text-muted-foreground">Consider spending more time on process scheduling topics.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
""")

# pages/Library.tsx
write("src/pages/Library.tsx", """import { DownloadCloud, CheckCircle2, Search, Trash2, HardDrive } from 'lucide-react';

export default function Library() {
  const packs = [
    { title: 'Computer Science Fundamentals', size: '450 MB', status: 'available', category: 'Computer Science' },
    { title: 'High School Mathematics', size: '1.2 GB', status: 'downloaded', category: 'Mathematics' },
    { title: 'English Grammar & Vocab', size: '200 MB', status: 'downloaded', category: 'English' },
    { title: 'General Science Knowledge Base', size: '850 MB', status: 'available', category: 'Science' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Offline Library</h1>
          <p className="text-muted-foreground mt-1">Download knowledge packs for offline use</p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-muted-foreground bg-card border border-border px-3 py-1.5 rounded-lg">
          <HardDrive className="w-4 h-4 mr-2" />
          <span>Storage: <strong>1.4 GB</strong> used</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search knowledge packs..." 
            className="w-full bg-card border border-border rounded-xl pl-10 pr-4 py-2.5 focus:ring-2 focus:ring-primary/50"
          />
        </div>
        <div className="flex gap-2">
          {['All', 'Downloaded', 'Available'].map((filter) => (
            <button key={filter} className={`px-4 py-2.5 rounded-xl text-sm font-medium border ${filter === 'All' ? 'bg-primary text-primary-foreground border-primary' : 'bg-card text-foreground border-border hover:bg-muted'}`}>
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {packs.map((pack, i) => (
          <div key={i} className="bg-card border border-border rounded-2xl p-5 flex items-center justify-between group hover:border-primary/30 transition-colors">
            <div>
              <div className="text-xs font-semibold text-primary mb-1 uppercase tracking-wider">{pack.category}</div>
              <h3 className="font-bold text-lg">{pack.title}</h3>
              <div className="flex items-center mt-2 space-x-3 text-sm">
                <span className="text-muted-foreground">{pack.size}</span>
                {pack.status === 'downloaded' ? (
                  <span className="flex items-center text-green-600 dark:text-green-500 bg-green-500/10 px-2 py-0.5 rounded text-xs font-medium">
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Available Offline
                  </span>
                ) : (
                  <span className="text-muted-foreground bg-muted px-2 py-0.5 rounded text-xs">
                    Not Downloaded
                  </span>
                )}
              </div>
            </div>
            
            <div>
              {pack.status === 'downloaded' ? (
                <div className="flex space-x-2">
                  <button className="px-4 py-2 bg-muted text-foreground font-medium rounded-lg hover:bg-muted/80 text-sm">Open</button>
                  <button className="p-2 text-muted-foreground hover:bg-red-500/10 hover:text-red-500 rounded-lg transition-colors tooltip" title="Remove">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <button className="px-4 py-2 bg-primary/10 text-primary font-medium rounded-lg hover:bg-primary/20 text-sm flex items-center">
                  <DownloadCloud className="w-4 h-4 mr-2" /> Download
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
""")

# pages/Settings.tsx
write("src/pages/Settings.tsx", """import { Monitor, Moon, Sun, Shield, Database, Trash2, Cpu, Globe } from 'lucide-react';
import { useTheme } from '../theme/ThemeContext';

export default function Settings() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your APEX AI experience</p>
      </div>

      <div className="space-y-6">
        {/* Appearance */}
        <section className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center mb-4">
            <Monitor className="w-5 h-5 text-primary mr-2" />
            <h2 className="text-xl font-semibold">Appearance</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { id: 'light', icon: Sun, label: 'Light Mode' },
              { id: 'dark', icon: Moon, label: 'Dark Mode' },
              { id: 'system', icon: Monitor, label: 'System Theme' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id as any)}
                className={`flex flex-col items-center justify-center p-4 border rounded-xl transition-all ${theme === t.id ? 'border-primary bg-primary/5 text-primary' : 'border-border bg-card text-foreground hover:bg-muted'}`}
              >
                <t.icon className="w-6 h-6 mb-2" />
                <span className="font-medium text-sm">{t.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Language */}
        <section className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center mb-4">
            <Globe className="w-5 h-5 text-primary mr-2" />
            <h2 className="text-xl font-semibold">Language</h2>
          </div>
          <div className="flex gap-4">
            <button className="flex-1 p-3 border border-primary bg-primary/5 text-primary rounded-xl font-medium">English</button>
            <button className="flex-1 p-3 border border-border bg-card text-foreground hover:bg-muted rounded-xl font-medium">ಕನ್ನಡ (Kannada)</button>
          </div>
        </section>

        {/* AI Preferences */}
        <section className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <div className="flex items-center mb-2">
            <Cpu className="w-5 h-5 text-primary mr-2" />
            <h2 className="text-xl font-semibold">AI Preferences</h2>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Default Learning Level</label>
            <select className="w-full bg-muted border-none rounded-xl p-3 focus:ring-2 focus:ring-primary/50">
              <option>High School</option>
              <option>Undergraduate</option>
              <option>Beginner</option>
            </select>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Response Length</label>
            <select className="w-full bg-muted border-none rounded-xl p-3 focus:ring-2 focus:ring-primary/50">
              <option>Concise</option>
              <option>Detailed</option>
              <option>Comprehensive</option>
            </select>
          </div>
        </section>

        {/* Offline & Privacy */}
        <section className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <div className="flex items-center mb-2">
            <Database className="w-5 h-5 text-primary mr-2" />
            <h2 className="text-xl font-semibold">Data & Privacy</h2>
          </div>
          
          <div className="flex items-center justify-between py-3 border-b border-border">
            <div>
              <p className="font-medium">Local Storage</p>
              <p className="text-sm text-muted-foreground">Manage downloaded knowledge bases</p>
            </div>
            <span className="text-sm font-medium bg-muted px-3 py-1 rounded-lg">1.4 GB Used</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button className="flex-1 px-4 py-3 border border-border text-foreground hover:bg-muted font-medium rounded-xl transition flex items-center justify-center">
              <Shield className="w-4 h-4 mr-2" /> View Local Data
            </button>
            <button className="flex-1 px-4 py-3 bg-red-500/10 text-red-600 hover:bg-red-500/20 font-medium rounded-xl transition flex items-center justify-center">
              <Trash2 className="w-4 h-4 mr-2" /> Clear History
            </button>
          </div>
        </section>

        {/* About */}
        <section className="text-center py-6 text-muted-foreground">
          <p className="font-bold text-lg text-foreground tracking-tight">APEX AI</p>
          <p className="text-sm mt-1">Version 1.0.0-phase1</p>
          <p className="text-xs mt-4">Offline AI Educational Assistant</p>
        </section>
      </div>
    </div>
  );
}
""")

# pages/NotFound.tsx
write("src/pages/NotFound.tsx", """import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center px-4">
      <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
        <span className="text-4xl font-bold text-muted-foreground">404</span>
      </div>
      <h1 className="text-3xl font-bold mb-2">Page not found</h1>
      <p className="text-muted-foreground mb-8 max-w-md">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link 
        to="/dashboard" 
        className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-medium hover:bg-primary/90 transition shadow-sm flex items-center"
      >
        <Home className="w-5 h-5 mr-2" />
        Return to Dashboard
      </Link>
    </div>
  );
}
""")

print("Final pages generated.")
