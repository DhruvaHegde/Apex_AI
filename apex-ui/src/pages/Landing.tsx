import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Brain, 
  MessageSquare, 
  HelpCircle, 
  FileText, 
  Languages, 
  BarChart3, 
  ShieldCheck, 
  Cpu, 
  Zap, 
  ArrowRight, 
  Lock, 
  CheckCircle2,
  HardDrive,
  Sparkles
} from 'lucide-react';

const Landing: React.FC = () => {
  const token = localStorage.getItem('token');

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 px-6 py-4 bg-white/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-600/20 group-hover:scale-105 transition-transform">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-slate-900">
              Apex AI
            </span>
          </Link>

          <nav className="flex items-center">
            <Link 
              to="/signup" 
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-all shadow-sm shadow-blue-600/25 flex items-center gap-2 hover:translate-y-[-1px]"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 bg-white">
        {/* Hero Section */}
        <section className="pt-16 pb-20 sm:pt-24 sm:pb-28 px-6 bg-gradient-to-b from-slate-50/70 via-white to-white border-b border-slate-100">
          <div className="max-w-5xl mx-auto text-center">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold tracking-wide uppercase mb-8 shadow-xs">
              <Cpu className="w-3.5 h-3.5 text-blue-600" />
              <span>Offline-First · Powered by Local Ollama</span>
            </div>

            <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-slate-900 mb-6 leading-[1.12]">
              Master Any Subject with{' '}
              <span className="text-blue-600">
                Private Offline AI
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-600 max-w-3xl mx-auto mb-10 leading-relaxed font-normal">
              Apex AI is your intelligent offline-first learning companion. 
              Understand complex study materials, practice with auto-generated quizzes, chat with an interactive tutor, 
              and translate languages—all running securely on your machine with 100% privacy.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link 
                to={token ? "/dashboard" : "/signup"} 
                className="w-full sm:w-auto px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-base font-semibold transition-all shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2.5 hover:scale-[1.02]"
              >
                {token ? "Open Dashboard" : "Get Started"}
                <ArrowRight className="w-5 h-5" />
              </Link>
              {!token && (
                <Link 
                  to="/login" 
                  className="w-full sm:w-auto px-8 py-3.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-xl text-base font-semibold transition-all shadow-xs flex items-center justify-center gap-2 hover:border-slate-400"
                >
                  Log In
                </Link>
              )}
            </div>

            {/* Trust highlights banner */}
            <div className="mt-14 pt-10 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-4xl mx-auto text-left">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-sm font-semibold text-slate-900 block">100% Private</span>
                  <span className="text-xs text-slate-500">Zero data leaves PC</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
                  <HardDrive className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-sm font-semibold text-slate-900 block">Local Inference</span>
                  <span className="text-xs text-slate-500">Ollama Llama 3.2</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-100">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-sm font-semibold text-slate-900 block">Zero Cloud Fees</span>
                  <span className="text-xs text-slate-500">No token limits</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 border border-purple-100">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-sm font-semibold text-slate-900 block">Vector RAG</span>
                  <span className="text-xs text-slate-500">Fast local indexing</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Sections */}
        <section className="py-20 px-6 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">Core Features</h2>
              <p className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
                Designed for Focused, High-Impact Learning
              </p>
              <p className="mt-3 text-slate-600 text-base">
                Everything you need to master your coursework, prepare for exams, and retain knowledge effectively.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {/* Feature 1: AI Chat */}
              <div className="bg-white p-8 rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all duration-200 group flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mb-6 group-hover:scale-105 transition-transform">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">Interactive AI Chat</h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-6">
                    Ask questions, get concept breakdowns, and review step-by-step solutions formatted cleanly with Markdown and code blocks.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 pt-4 border-t border-slate-100">
                  <CheckCircle2 className="w-4 h-4" /> Context-aware conversational tutor
                </div>
              </div>

              {/* Feature 2: Quiz Generation */}
              <div className="bg-white p-8 rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all duration-200 group flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mb-6 group-hover:scale-105 transition-transform">
                    <HelpCircle className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">Quiz Generation</h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-6">
                    Generate tailored multiple-choice tests from your study topics or uploaded materials to test recall and reinforce memory.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 pt-4 border-t border-slate-100">
                  <CheckCircle2 className="w-4 h-4" /> Immediate scores & detailed answer reviews
                </div>
              </div>

              {/* Feature 3: Document Learning */}
              <div className="bg-white p-8 rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all duration-200 group flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-cyan-600 mb-6 group-hover:scale-105 transition-transform">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">Document-Based Learning</h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-6">
                    Upload textbooks, slides, and PDF notes. Apex AI parses and indexes text locally for lightning-fast semantic question answering.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-cyan-600 pt-4 border-t border-slate-100">
                  <CheckCircle2 className="w-4 h-4" /> Local FAISS vector index search
                </div>
              </div>

              {/* Feature 4: Translation */}
              <div className="bg-white p-8 rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all duration-200 group flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 mb-6 group-hover:scale-105 transition-transform">
                    <Languages className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">English ↔ Kannada Translation</h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-6">
                    High-quality bilingual translation between English and natural Kannada script, powered directly by local AI models without third-party APIs.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 pt-4 border-t border-slate-100">
                  <CheckCircle2 className="w-4 h-4" /> Natural grammar & accurate terminology
                </div>
              </div>

              {/* Feature 5: Learning Progress */}
              <div className="bg-white p-8 rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all duration-200 group flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 mb-6 group-hover:scale-105 transition-transform">
                    <BarChart3 className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">Learning Progress Analytics</h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-6">
                    Track actual study time, study consistency streaks, and quiz accuracy across subjects with persistent MySQL storage.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-purple-600 pt-4 border-t border-slate-100">
                  <CheckCircle2 className="w-4 h-4" /> Active session tracking & history
                </div>
              </div>

              {/* Feature 6: Privacy & Autonomy */}
              <div className="bg-blue-50/50 p-8 rounded-2xl border border-blue-200 hover:border-blue-400 hover:shadow-lg transition-all duration-200 flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white mb-6">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">True Local Autonomy</h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-6">
                    Your notes, queries, quiz scores, and conversations never leave your device. Study securely anywhere without internet connectivity.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 pt-4 border-t border-blue-200/60">
                  <CheckCircle2 className="w-4 h-4" /> 100% offline & subscription-free
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Why Offline-First Architecture Section */}
        <section className="py-20 px-6 bg-slate-50 border-t border-slate-200">
          <div className="max-w-6xl mx-auto">
            <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-12 shadow-sm">
              <div className="grid lg:grid-cols-2 gap-10 items-center">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Local Architecture</span>
                  <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mt-2 mb-6">
                    Why Offline-First Learning Matters
                  </h2>
                  <p className="text-slate-600 text-base leading-relaxed mb-6">
                    Most educational tools depend on external cloud servers, recurring fees, and steady internet. 
                    Apex AI runs on your local machine, giving you unmatched privacy and uninterrupted productivity.
                  </p>
                  
                  <ul className="space-y-4">
                    <li className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-200">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div>
                        <strong className="text-slate-900 text-sm block">Local LLM Inference with Ollama</strong>
                        <span className="text-slate-500 text-sm">Powered by optimized models like Llama 3.2 directly on your local hardware.</span>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-200">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div>
                        <strong className="text-slate-900 text-sm block">Zero Cloud Fees or API Limits</strong>
                        <span className="text-slate-500 text-sm">No token bills, subscription paywalls, or third-party rate limiting.</span>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-200">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div>
                        <strong className="text-slate-900 text-sm block">Learn Anywhere, Anytime</strong>
                        <span className="text-slate-500 text-sm">Reliable offline capability whether traveling or working in low-connectivity areas.</span>
                      </div>
                    </li>
                  </ul>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                    <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">System Components</span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Ready
                    </span>
                  </div>

                  <div className="mt-5 space-y-3 text-sm">
                    <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between shadow-2xs">
                      <span className="text-slate-600 font-medium">Frontend UI</span>
                      <span className="text-blue-600 font-semibold">React + Vite + Tailwind</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between shadow-2xs">
                      <span className="text-slate-600 font-medium">API Gateway</span>
                      <span className="text-indigo-600 font-semibold">FastAPI (Python 3.12)</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between shadow-2xs">
                      <span className="text-slate-600 font-medium">Data Storage</span>
                      <span className="text-cyan-600 font-semibold">MySQL Relational DB</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between shadow-2xs">
                      <span className="text-slate-600 font-medium">Local LLM Engine</span>
                      <span className="text-emerald-600 font-semibold">Ollama (llama3.2:latest)</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between shadow-2xs">
                      <span className="text-slate-600 font-medium">Vector Index</span>
                      <span className="text-purple-600 font-semibold">FAISS Vector Store</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Call to Action Section */}
        <section className="py-20 px-6 bg-white text-center">
          <div className="max-w-4xl mx-auto bg-blue-50 border border-blue-200 rounded-3xl p-10 sm:p-14 shadow-sm">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
              Ready to Upgrade Your Study Workflow?
            </h2>
            <p className="text-slate-600 max-w-xl mx-auto mb-8 text-base">
              Start learning immediately with intelligent offline tutoring, document search, and interactive quizzes.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link 
                to={token ? "/dashboard" : "/signup"} 
                className="w-full sm:w-auto px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-base font-semibold transition-all shadow-md shadow-blue-600/25 flex items-center justify-center gap-2 hover:scale-[1.02]"
              >
                {token ? "Go to Dashboard" : "Get Started"}
                <ArrowRight className="w-5 h-5" />
              </Link>
              {!token && (
                <Link 
                  to="/login" 
                  className="w-full sm:w-auto px-8 py-3.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-xl text-base font-semibold transition-all shadow-xs flex items-center justify-center gap-2 hover:border-slate-400"
                >
                  Log In
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-slate-200 bg-white text-slate-600 text-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-slate-900 text-base">Apex AI</span>
              <p className="text-xs text-slate-500">Offline-first personal AI learning companion</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
            <Link to="/" className="text-slate-600 hover:text-blue-600 transition-colors">Home</Link>
            <Link to="/login" className="text-slate-600 hover:text-blue-600 transition-colors">Log In</Link>
            <Link to="/signup" className="text-slate-600 hover:text-blue-600 transition-colors">Get Started</Link>
            {token && (
              <Link to="/dashboard" className="text-blue-600 hover:text-blue-700 font-medium transition-colors">
                Dashboard
              </Link>
            )}
          </div>

          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} Apex AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
