import os

base_dir = r"C:\Users\ashri\OneDrive\Desktop\Apex_AI\apex-ui"

def write(path, content):
    full_path = os.path.join(base_dir, path)
    os.makedirs(os.path.dirname(full_path), exist_ok=True)
    with open(full_path, 'w', encoding='utf-8') as f:
        f.write(content)

# pages/Learn.tsx
write("src/pages/Learn.tsx", """import { Book, Code, Calculator, Globe2, Languages, Microscope, PlayCircle } from 'lucide-react';

export default function Learn() {
  const subjects = [
    { name: 'Mathematics', icon: Calculator, progress: 45, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { name: 'Science', icon: Microscope, progress: 30, color: 'text-green-500', bg: 'bg-green-500/10' },
    { name: 'Computer Science', icon: Code, progress: 80, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { name: 'English', icon: Book, progress: 60, color: 'text-rose-500', bg: 'bg-rose-500/10' },
    { name: 'Social Science', icon: Globe2, progress: 15, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { name: 'Kannada', icon: Languages, progress: 90, color: 'text-teal-500', bg: 'bg-teal-500/10' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Learning Hub</h1>
          <p className="text-muted-foreground mt-1">Pick up where you left off or explore new subjects</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjects.map((s, i) => (
          <div key={i} className="group bg-card border border-border rounded-2xl p-6 hover:shadow-md transition-all cursor-pointer">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl ${s.bg} ${s.color}`}>
                <s.icon className="w-6 h-6" />
              </div>
              <button className="text-muted-foreground hover:text-primary transition-colors">
                <PlayCircle className="w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            </div>
            <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{s.name}</h3>
            <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
              <span>24 Topics</span>
              <span className="font-medium">{s.progress}%</span>
            </div>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div 
                className={`h-full ${s.bg.replace('/10', '')} rounded-full transition-all duration-500`}
                style={{ width: `${s.progress}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
""")

# pages/Quiz.tsx
write("src/pages/Quiz.tsx", """import { Play, Clock, CheckCircle2, XCircle } from 'lucide-react';

export default function Quiz() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Quiz Dashboard</h1>
        <p className="text-muted-foreground mt-1">Test your knowledge and track your performance</p>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 md:p-8">
        <h2 className="text-2xl font-bold mb-6">Start a New Quiz</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="space-y-2">
            <label className="text-sm font-medium">Subject</label>
            <select className="w-full bg-muted border-none rounded-xl p-3 focus:ring-2 focus:ring-primary/50">
              <option>Computer Science</option>
              <option>Mathematics</option>
              <option>Science</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Difficulty</label>
            <select className="w-full bg-muted border-none rounded-xl p-3 focus:ring-2 focus:ring-primary/50">
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </div>
        </div>
        <button className="w-full md:w-auto px-8 py-3 bg-primary text-primary-foreground font-medium rounded-xl hover:bg-primary/90 transition shadow-sm flex items-center justify-center">
          <Play className="w-5 h-5 mr-2" />
          Start Quiz Now
        </button>
      </div>

      <h2 className="text-xl font-bold mt-8 mb-4">Recent Quizzes</h2>
      <div className="space-y-4">
        {[
          { title: 'Operating Systems Basics', score: 85, time: '10m', date: 'Today' },
          { title: 'Algebra Equations', score: 92, time: '15m', date: 'Yesterday' },
          { title: 'Data Structures', score: 65, time: '20m', date: '3 days ago' },
        ].map((q, i) => (
          <div key={i} className="flex items-center justify-between p-4 bg-card border border-border rounded-2xl">
            <div className="flex items-center space-x-4">
              <div className={`p-2 rounded-full ${q.score >= 80 ? 'bg-green-500/10 text-green-500' : 'bg-orange-500/10 text-orange-500'}`}>
                {q.score >= 80 ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
              </div>
              <div>
                <h3 className="font-semibold">{q.title}</h3>
                <div className="flex items-center text-xs text-muted-foreground mt-1 space-x-3">
                  <span className="flex items-center"><Clock className="w-3 h-3 mr-1" /> {q.time}</span>
                  <span>{q.date}</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold">{q.score}%</div>
              <div className="text-xs text-muted-foreground">Score</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
""")

# pages/Documents.tsx
write("src/pages/Documents.tsx", """import { Search, Upload, FileText, MoreVertical, MessageSquare, Brain } from 'lucide-react';

export default function Documents() {
  const docs = [
    { name: 'Operating Systems.pdf', size: '2.4 MB', date: 'Oct 12', type: 'PDF' },
    { name: 'DBMS Notes.pdf', size: '1.1 MB', date: 'Oct 10', type: 'PDF' },
    { name: 'Machine Learning.pdf', size: '5.6 MB', date: 'Oct 05', type: 'PDF' },
    { name: 'Mathematics Formulas.docx', size: '500 KB', date: 'Oct 01', type: 'DOCX' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Documents</h1>
          <p className="text-muted-foreground mt-1">Upload and study your personal materials offline</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search docs..." 
              className="bg-card border border-border rounded-lg pl-9 pr-4 py-2 text-sm focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <button className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 flex items-center shadow-sm">
            <Upload className="w-4 h-4 mr-2" /> Upload
          </button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/50 text-muted-foreground">
            <tr>
              <th className="px-6 py-4 font-medium">Name</th>
              <th className="px-6 py-4 font-medium hidden md:table-cell">Size</th>
              <th className="px-6 py-4 font-medium hidden sm:table-cell">Date Modified</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {docs.map((doc, i) => (
              <tr key={i} className="hover:bg-muted/30 transition-colors group">
                <td className="px-6 py-4 flex items-center">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center mr-4">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{doc.name}</p>
                    <p className="text-xs text-muted-foreground md:hidden mt-0.5">{doc.size} • {doc.date}</p>
                  </div>
                </td>
                <td className="px-6 py-4 text-muted-foreground hidden md:table-cell">{doc.size}</td>
                <td className="px-6 py-4 text-muted-foreground hidden sm:table-cell">{doc.date}</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg tooltip" title="Ask AI">
                      <MessageSquare className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-muted-foreground hover:text-purple-500 hover:bg-purple-500/10 rounded-lg tooltip" title="Generate Quiz">
                      <Brain className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
""")

# pages/Translate.tsx
write("src/pages/Translate.tsx", """import { ArrowRightLeft, Copy, Trash2, Volume2 } from 'lucide-react';

export default function Translate() {
  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Translate</h1>
        <p className="text-muted-foreground mt-1">Offline translation between English and Kannada</p>
      </div>

      <div className="bg-card border border-border rounded-3xl shadow-sm overflow-hidden flex flex-col md:flex-row relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 hidden md:flex items-center justify-center w-12 h-12 bg-card border border-border rounded-full shadow-sm">
          <button className="text-muted-foreground hover:text-primary transition-colors">
            <ArrowRightLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Input Side */}
        <div className="flex-1 p-6 border-b md:border-b-0 md:border-r border-border min-h-[300px] flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-lg text-primary">English</h3>
            <button className="text-xs font-medium text-muted-foreground hover:text-foreground bg-muted px-2.5 py-1 rounded-md transition-colors">
              Clear
            </button>
          </div>
          <textarea 
            className="flex-1 w-full bg-transparent border-none resize-none focus:ring-0 text-xl md:text-2xl" 
            placeholder="Type something to translate..."
            defaultValue="What is machine learning?"
          />
          <div className="flex justify-between items-center mt-4 text-muted-foreground">
            <span className="text-xs">25 / 5000</span>
            <div className="flex space-x-2">
              <button className="p-2 hover:bg-muted rounded-lg transition-colors"><Volume2 className="w-5 h-5" /></button>
            </div>
          </div>
        </div>

        {/* Output Side */}
        <div className="flex-1 p-6 bg-secondary/20 min-h-[300px] flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-lg text-teal-600 dark:text-teal-400">ಕನ್ನಡ (Kannada)</h3>
          </div>
          <div className="flex-1 text-xl md:text-2xl text-foreground font-medium pt-2">
            ಮಷಿನ್ ಲರ್ನಿಂಗ್ ಎಂದರೇನು?
          </div>
          <div className="flex justify-end items-center mt-4 text-muted-foreground">
            <div className="flex space-x-2">
              <button className="p-2 hover:bg-muted rounded-lg transition-colors"><Copy className="w-5 h-5" /></button>
              <button className="p-2 hover:bg-muted rounded-lg transition-colors"><Volume2 className="w-5 h-5" /></button>
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex justify-end">
        <button className="bg-primary text-primary-foreground px-8 py-3 rounded-xl font-medium hover:bg-primary/90 transition shadow-sm">
          Translate
        </button>
      </div>
    </div>
  );
}
""")

print("Intermediate pages generated.")
