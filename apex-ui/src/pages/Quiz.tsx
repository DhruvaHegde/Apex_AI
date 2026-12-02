import { useState, useEffect, useRef } from 'react';
import { Target, Clock, Loader2, CheckCircle2, XCircle, UploadCloud, ArrowRight, ArrowLeft } from 'lucide-react';
import { apiClient } from '../api/client';

interface QuizQuestion {
  id?: number;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: string;
  explanation: string;
  topic?: string;
}

interface QuizData {
  id?: number;
  quiz_id?: number;
  topic: string;
  title?: string;
  score: number;
  date: string;
}

interface DocumentData {
  id: number;
  filename: string;
  status: string;
}

export default function Quiz() {
  const [quizzes, setQuizzes] = useState<QuizData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [documents, setDocuments] = useState<DocumentData[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<number | ''>('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [questionCount, setQuestionCount] = useState<number | string>(5);
  const [difficulty, setDifficulty] = useState<'easy'|'medium'|'hard'>('medium');
  
  const [generating, setGenerating] = useState(false);
  const [activeQuizId, setActiveQuizId] = useState<number | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  
  const [quizFinished, setQuizFinished] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [quizData, docsData] = await Promise.all([
        apiClient.get<any>('/quizzes'),
        apiClient.get<DocumentData[]>('/documents')
      ]);
      setQuizzes(quizData.quizzes || []);
      setDocuments(docsData || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const token = localStorage.getItem('token');
      const res = await fetch('http://127.0.0.1:8000/api/documents', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'Upload failed');
      }
      const newDoc = await res.json();
      setDocuments(prev => [newDoc, ...prev]);
      setSelectedDocId(newDoc.id);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleGenerate = async () => {
    if (!selectedDocId) {
      setError("Please select a document first.");
      return;
    }
    const count = parseInt(questionCount.toString());
    if (isNaN(count) || count < 1 || count > 50) {
      setError("Please enter a valid question count (1-50).");
      return;
    }
    
    setGenerating(true);
    setError(null);
    try {
      const data = await apiClient.post<any>('/quizzes/generate-from-document', {
        document_id: selectedDocId,
        question_count: count,
        difficulty
      });
      setQuestions(data.questions);
      setActiveQuizId(data.quiz_id);
      setCurrentQIdx(0);
      setAnswers({});
      setQuizFinished(false);
    } catch (err: any) {
      setError(err.message || "Failed to generate quiz.");
    } finally {
      setGenerating(false);
    }
  };

  const handleSelectAnswer = (opt: string) => {
    setAnswers(prev => ({ ...prev, [currentQIdx]: opt }));
  };

  const handleSubmit = async () => {
    let correct = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.correct_option) correct++;
    });
    const wrong = questions.length - correct;
    const score = Math.round((correct / questions.length) * 100);

    try {
      await apiClient.post('/quizzes/submit', {
        quiz_id: activeQuizId,
        score,
        correct_answers: correct,
        wrong_answers: wrong
      });
      setQuizFinished(true);
      loadData();
    } catch (err: any) {
      setError("Failed to save quiz results.");
      setQuizFinished(true);
    }
  };

  if (activeQuizId && !quizFinished) {
    const q = questions[currentQIdx];
    return (
      <div className="max-w-[800px] mx-auto w-full flex flex-col h-full space-y-6 animate-in fade-in pb-10">
        <header className="mt-2 flex items-center justify-between">
          <div>
            <h1 className="text-[22px] md:text-[26px] font-bold text-gray-900 dark:text-[#F8FAFC]">Taking Quiz</h1>
            <p className="text-[14px] text-gray-500 dark:text-[#94A3B8]">Question {currentQIdx + 1} of {questions.length}</p>
          </div>
        </header>

        <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-xl p-6 md:p-8 shadow-sm">
          <h2 className="text-[18px] md:text-[20px] font-semibold text-gray-900 dark:text-[#F8FAFC] mb-6">
            {q.question}
          </h2>
          <div className="space-y-3">
            {['A', 'B', 'C', 'D'].map((opt) => {
              const optionKey = `option_${opt.toLowerCase()}` as keyof QuizQuestion;
              const isSelected = answers[currentQIdx] === opt;
              return (
                <button
                  key={opt}
                  onClick={() => handleSelectAnswer(opt)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-600/10 dark:border-[#3B82F6]'
                      : 'border-gray-200 dark:border-[#1B3048] bg-gray-50 dark:bg-[#101F33] hover:border-blue-300 dark:hover:border-blue-500/50 text-gray-700 dark:text-[#F8FAFC]'
                  }`}
                >
                  <span className="font-semibold mr-3 text-blue-600 dark:text-[#3B82F6]">{opt}.</span>
                  {q[optionKey]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <button 
            onClick={() => setCurrentQIdx(p => Math.max(0, p - 1))}
            disabled={currentQIdx === 0}
            className="flex items-center space-x-2 px-5 py-2.5 rounded-lg border border-gray-200 dark:border-[#1B3048] text-gray-700 dark:text-[#F8FAFC] disabled:opacity-50"
          >
            <ArrowLeft className="w-4 h-4" /> <span>Previous</span>
          </button>
          
          {currentQIdx === questions.length - 1 ? (
            <button 
              onClick={handleSubmit}
              disabled={Object.keys(answers).length < questions.length}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-lg font-semibold disabled:opacity-50"
            >
              Submit Quiz
            </button>
          ) : (
            <button 
              onClick={() => setCurrentQIdx(p => Math.min(questions.length - 1, p + 1))}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg disabled:opacity-50"
            >
              <span>Next</span> <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  if (quizFinished) {
    let correct = 0;
    const topicStats: Record<string, { total: number, correct: number }> = {};
    
    questions.forEach((q, idx) => {
      const isCorrect = answers[idx] === q.correct_option;
      if (isCorrect) correct++;
      
      const topic = q.topic || 'General';
      if (!topicStats[topic]) topicStats[topic] = { total: 0, correct: 0 };
      topicStats[topic].total++;
      if (isCorrect) topicStats[topic].correct++;
    });

    const accuracy = Math.round((correct / questions.length) * 100);

    return (
      <div className="max-w-[1000px] mx-auto w-full flex flex-col h-full space-y-6 animate-in fade-in pb-10">
        <header className="mt-2 text-center">
          <h1 className="text-[26px] md:text-[32px] font-bold text-gray-900 dark:text-[#F8FAFC]">Quiz Results</h1>
          <p className="text-gray-500 dark:text-[#94A3B8] mt-2">You scored {correct} out of {questions.length} ({accuracy}%)</p>
          <button onClick={() => { setActiveQuizId(null); setQuizFinished(false); }} className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg text-sm">Return to Quizzes</button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-[#0D1B2D] p-6 rounded-xl border border-gray-200 dark:border-[#1B3048]">
            <h3 className="font-bold text-gray-900 dark:text-[#F8FAFC] mb-4">Topic Analysis</h3>
            <div className="space-y-3">
              {Object.entries(topicStats).map(([topic, stats]) => (
                <div key={topic} className="flex items-center justify-between text-sm">
                  <span className="text-gray-700 dark:text-[#F8FAFC]">{topic}</span>
                  <span className="font-semibold text-blue-600 dark:text-[#3B82F6]">{Math.round((stats.correct/stats.total)*100)}%</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-white dark:bg-[#0D1B2D] p-6 rounded-xl border border-gray-200 dark:border-[#1B3048]">
            <h3 className="font-bold text-gray-900 dark:text-[#F8FAFC] mb-4">Strong Areas</h3>
            <ul className="space-y-1">
              {Object.entries(topicStats).filter(([_, s]) => (s.correct/s.total) >= 0.7).map(([topic]) => (
                <li key={topic} className="text-green-600 dark:text-green-400 flex items-center text-sm"><CheckCircle2 className="w-4 h-4 mr-2"/> {topic}</li>
              ))}
            </ul>
            <h3 className="font-bold text-gray-900 dark:text-[#F8FAFC] mb-4 mt-6">Needs Improvement</h3>
            <ul className="space-y-1">
              {Object.entries(topicStats).filter(([_, s]) => (s.correct/s.total) < 0.7).map(([topic]) => (
                <li key={topic} className="text-red-500 dark:text-red-400 flex items-center text-sm"><XCircle className="w-4 h-4 mr-2"/> {topic}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-bold text-lg text-gray-900 dark:text-[#F8FAFC] mt-4">Review Answers</h3>
          {questions.map((q, idx) => {
            const isCorrect = answers[idx] === q.correct_option;
            const userAnswerKey = answers[idx] ? `option_${answers[idx].toLowerCase()}` as keyof QuizQuestion : null;
            const correctAnswerKey = `option_${q.correct_option.toLowerCase()}` as keyof QuizQuestion;

            return (
              <div key={idx} className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-xl p-6">
                <div className="flex items-start gap-3 mb-4">
                  {isCorrect ? <CheckCircle2 className="w-6 h-6 text-green-500 shrink-0" /> : <XCircle className="w-6 h-6 text-red-500 shrink-0" />}
                  <p className="font-bold text-gray-900 dark:text-[#F8FAFC]">{q.question}</p>
                </div>
                <div className="ml-9 space-y-2 text-sm">
                  {!isCorrect && (
                    <p className="text-red-600 dark:text-red-400">
                      <span className="font-semibold">Your Answer:</span> {userAnswerKey ? q[userAnswerKey] : 'No answer'}
                    </p>
                  )}
                  <p className="text-green-600 dark:text-green-400">
                    <span className="font-semibold">Correct Answer:</span> {q[correctAnswerKey]}
                  </p>
                  <div className="mt-3 p-3 bg-gray-50 dark:bg-[#101F33] rounded-lg text-gray-600 dark:text-[#94A3B8]">
                    {q.explanation}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1000px] mx-auto w-full flex flex-col h-full space-y-6 md:space-y-8 animate-in fade-in pb-10">
      
      <header className="mt-2">
        <h1 className="text-[22px] md:text-[26px] font-bold text-gray-900 dark:text-[#F8FAFC] tracking-tight">
          Document-Based Quizzes
        </h1>
        <p className="text-[12px] md:text-[14px] text-gray-500 dark:text-[#94A3B8] mt-1 font-medium">
          Generate strict AI quizzes directly from your study materials.
        </p>
      </header>

      {error && (
        <div className="p-3 bg-red-50 dark:bg-[#EF4444]/10 border border-red-100 dark:border-[#EF4444]/20 text-red-600 dark:text-[#EF4444] rounded-xl text-[13px] font-medium">
          {error}
        </div>
      )}

      {/* Setup Box */}
      <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-[14px] p-5 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div className="space-y-4">
            <h3 className="text-[14px] font-semibold text-gray-900 dark:text-[#F8FAFC]">1. Select Document</h3>
            <select 
              value={selectedDocId} 
              onChange={e => setSelectedDocId(Number(e.target.value))}
              className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-[#1B3048] bg-gray-50 dark:bg-[#101F33] text-gray-900 dark:text-[#F8FAFC] text-sm"
            >
              <option value="">-- Choose an uploaded document --</option>
              {documents.map(d => (
                <option key={d.id} value={d.id}>{d.filename}</option>
              ))}
            </select>
            
            <div className="relative">
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload}
                accept=".pdf,.txt,.docx"
                className="hidden" 
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="flex items-center justify-center w-full space-x-2 py-2.5 border-2 border-dashed border-gray-300 dark:border-[#1B3048] rounded-lg text-gray-500 dark:text-[#94A3B8] hover:bg-gray-50 dark:hover:bg-[#101F33] transition-colors text-sm font-medium disabled:opacity-50"
              >
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
                <span>{uploading ? 'Uploading...' : 'Upload New PDF'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-[14px] font-semibold text-gray-900 dark:text-[#F8FAFC]">2. Setup & Generate</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] text-gray-500 dark:text-[#94A3B8] mb-1">Question Count</label>
                <input 
                  type="number" 
                  value={questionCount} 
                  onChange={e => setQuestionCount(e.target.value)}
                  min={1} max={50}
                  className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-[#1B3048] bg-gray-50 dark:bg-[#101F33] text-gray-900 dark:text-[#F8FAFC] text-sm"
                />
              </div>
              <div>
                <label className="block text-[12px] text-gray-500 dark:text-[#94A3B8] mb-1">Difficulty</label>
                <select 
                  value={difficulty} 
                  onChange={e => setDifficulty(e.target.value as any)}
                  className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-[#1B3048] bg-gray-50 dark:bg-[#101F33] text-gray-900 dark:text-[#F8FAFC] text-sm"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>

            <button 
              onClick={handleGenerate}
              disabled={generating || !selectedDocId}
              className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-[#2563EB] text-white py-3 rounded-lg font-semibold flex items-center justify-center space-x-2 disabled:opacity-50 disabled:grayscale transition-colors"
            >
              {generating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Target className="w-5 h-5" />}
              <span>{generating ? 'Reading Doc & Generating...' : 'Generate Quiz'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="pt-8 border-t border-gray-200 dark:border-[#1B3048]">
        <h2 className="text-[16px] md:text-[18px] font-semibold text-gray-900 dark:text-[#F8FAFC] mb-4 md:mb-6">Recent Quizzes</h2>
        
        {loading ? (
          <div className="py-12 text-center text-gray-500 dark:text-[#94A3B8]">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-500 dark:text-[#3B82F6]" />
          </div>
        ) : quizzes.length === 0 ? (
          <div className="py-12 bg-gray-50 dark:bg-[#0D1B2D] border border-gray-100 dark:border-[#1B3048] rounded-xl text-center text-[13px] text-gray-500 dark:text-[#94A3B8]">
            No quizzes taken yet. Generate one from a document!
          </div>
        ) : (
          <div className="space-y-3">
            {quizzes.map((quiz, i) => (
              <div key={i} className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors hover:bg-gray-50 dark:hover:bg-[#101F33]">
                <div className="flex items-center space-x-3 md:space-x-4">
                  <div className="p-2.5 md:p-3 bg-blue-50 dark:bg-[#3B82F6]/10 text-blue-600 dark:text-[#3B82F6] rounded-[10px] shrink-0">
                    <Target className="w-5 h-5 md:w-6 md:h-6" />
                  </div>
                  <div>
                    <h3 className="text-[13px] md:text-[14px] font-semibold text-gray-900 dark:text-[#F8FAFC]">{quiz.topic || quiz.title || 'General Quiz'}</h3>
                    <p className="text-[11px] md:text-[12px] text-gray-500 dark:text-[#94A3B8] flex items-center mt-0.5">
                      <Clock className="w-3 h-3 mr-1" /> {quiz.date || 'Recently'}
                    </p>
                  </div>
                </div>
                <div className="sm:text-right flex sm:block items-center justify-between sm:justify-end border-t sm:border-0 border-gray-100 dark:border-[#1B3048] pt-3 sm:pt-0">
                  <span className="text-[11px] md:text-[12px] text-gray-500 dark:text-[#94A3B8] sm:hidden">Accuracy</span>
                  <div>
                    <p className="text-[16px] md:text-[18px] font-bold text-gray-900 dark:text-[#F8FAFC] leading-none">{quiz.score || 0}%</p>
                    <p className="text-[10px] md:text-[11px] text-gray-500 dark:text-[#94A3B8] hidden sm:block mt-1">Accuracy</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
