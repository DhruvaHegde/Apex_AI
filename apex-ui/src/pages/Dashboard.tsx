import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  MessageCircle, Brain, FileText, Languages, 
  Clock, Target, Flame, ArrowRight, 
  Calendar, CheckCircle2, ChevronRight,
  TrendingUp, Award, BarChart2, PieChart
} from 'lucide-react';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { ProgressScoreResponse } from '../api/types';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState<ProgressScoreResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError(null);
        const response = await apiClient.get<ProgressScoreResponse>('/progress');
        setData(response);
      } catch (err: any) {
        console.error(err);
        setError('Failed to load dashboard metrics. Check backend connection.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const displayName = user?.name ? user.name.split(' ')[0] : 'Student';

  // KPI Calculations
  const totalSeconds = data ? (data.total_study_seconds ?? (data.total_study_minutes ? data.total_study_minutes * 60 : data.study_minutes * 60)) : 0;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const studyHours = Math.floor(totalMinutes / 60);
  const studyMins = totalMinutes % 60;
  const questionsCount = data?.questions_asked || 0;
  const quizzesCount = data?.quizzes_completed || 0;
  const streakDays = data?.streak || 0;

  // Analytics Trends
  const weeklyActivity = data?.weekly_activity || [0, 0, 0, 0, 0, 0, 0];
  const maxWeekly = Math.max(...weeklyActivity, 1);

  const studyTrend = data?.study_time_trend || [
    { day: 'Mon', minutes: 0 }, { day: 'Tue', minutes: 0 }, { day: 'Wed', minutes: 0 },
    { day: 'Thu', minutes: 0 }, { day: 'Fri', minutes: 0 }, { day: 'Sat', minutes: 0 }, { day: 'Sun', minutes: 0 }
  ];
  const maxStudyMins = Math.max(...studyTrend.map(t => t.minutes), 1);

  const recentQuizzes = data?.recent_quizzes || [];
  const recentActivities = data?.recent_activities || [];
  const recentDocs = data?.recent_documents || [];
  const recommendations = data?.recommendations || [];
  const activityDist = data?.activity_distribution || {};
  const totalActivities = Object.values(activityDist).reduce((a, b) => a + b, 0);

  const quickActions = [
    {
      name: 'Ask AI Chat',
      desc: 'Instant offline tutoring & conceptual help',
      icon: MessageCircle,
      path: '/chat',
      color: 'text-blue-600 dark:text-[#3B82F6]',
      bg: 'bg-blue-50 dark:bg-[#3B82F6]/10',
      border: 'hover:border-blue-300 dark:hover:border-blue-500/40'
    },
    {
      name: 'Practice Quiz',
      desc: 'Generate topic or document-based quizzes',
      icon: Brain,
      path: '/quiz',
      color: 'text-purple-600 dark:text-[#8B5CF6]',
      bg: 'bg-purple-50 dark:bg-[#8B5CF6]/10',
      border: 'hover:border-purple-300 dark:hover:border-purple-500/40'
    },
    {
      name: 'Document Study',
      desc: 'Upload notes, PDFs, or lecture docs',
      icon: FileText,
      path: '/documents',
      color: 'text-emerald-600 dark:text-[#10B981]',
      bg: 'bg-emerald-50 dark:bg-[#10B981]/10',
      border: 'hover:border-emerald-300 dark:hover:border-emerald-500/40'
    },
    {
      name: 'Translate',
      desc: 'English ↔ Kannada multilingual study',
      icon: Languages,
      path: '/translate',
      color: 'text-amber-600 dark:text-[#F59E0B]',
      bg: 'bg-amber-50 dark:bg-[#F59E0B]/10',
      border: 'hover:border-amber-300 dark:hover:border-amber-500/40'
    }
  ];

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto pb-12 animate-in fade-in">
      
      {/* 1. Welcome Section & Personalized Banner */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-blue-900 via-[#0F1E36] to-[#0A1628] border border-gray-200 dark:border-[#1B3048] shadow-sm p-6 md:p-8">
        <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-15 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-400 via-indigo-400 to-transparent pointer-events-none"></div>
        
        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6 z-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-[12px] font-semibold mb-3 border border-blue-400/20">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Apex Offline Learning Engine</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Welcome back, {displayName}! 👋
            </h1>
            <p className="text-gray-300 text-sm md:text-[15px] mt-1.5 font-normal leading-relaxed">
              Continue your offline study session, practice custom quizzes, or review notes with local AI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => navigate('/chat')}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Ask AI</span>
            </button>
            <button
              onClick={() => navigate('/quiz')}
              className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 text-white border border-white/15 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm cursor-pointer"
            >
              <Brain className="w-4 h-4" />
              <span>Start Quiz</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 md:gap-4">
        
        <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-2xl p-4 md:p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[12px] md:text-[13px] font-medium text-gray-500 dark:text-[#94A3B8]">Total Study Time</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-[#3B82F6]/10 text-blue-600 dark:text-[#3B82F6] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-[#F8FAFC]">
              {loading ? '...' : error ? '--' : `${studyHours}h ${studyMins}m`}
            </span>
            <p className="text-[11px] text-gray-400 dark:text-[#64748B] mt-0.5">
              {error ? 'Unable to load' : 'Recorded study sessions'}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-2xl p-4 md:p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[12px] md:text-[13px] font-medium text-gray-500 dark:text-[#94A3B8]">Questions Asked</span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-[#8B5CF6]/10 text-purple-600 dark:text-[#8B5CF6] flex items-center justify-center">
              <MessageCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-[#F8FAFC]">
              {loading ? '...' : questionsCount}
            </span>
            <p className="text-[11px] text-gray-400 dark:text-[#64748B] mt-0.5">Chat & document inquiries</p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-2xl p-4 md:p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[12px] md:text-[13px] font-medium text-gray-500 dark:text-[#94A3B8]">Quizzes Completed</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-[#10B981]/10 text-emerald-600 dark:text-[#10B981] flex items-center justify-center">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-[#F8FAFC]">
              {loading ? '...' : quizzesCount}
            </span>
            <p className="text-[11px] text-gray-400 dark:text-[#64748B] mt-0.5">
              Accuracy: {data?.quiz_accuracy ? `${data.quiz_accuracy}%` : 'N/A'}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-2xl p-4 md:p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[12px] md:text-[13px] font-medium text-gray-500 dark:text-[#94A3B8]">Current Streak</span>
            <div className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-[#F59E0B]/10 text-orange-600 dark:text-[#F59E0B] flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-[#F8FAFC]">
              {loading ? '...' : `${streakDays} days`}
            </span>
            <p className="text-[11px] text-gray-400 dark:text-[#64748B] mt-0.5">Daily learning consistency</p>
          </div>
        </div>

      </div>

      {/* 3. Quick Actions Cards */}
      <div>
        <h2 className="text-[15px] font-bold text-gray-900 dark:text-[#F8FAFC] mb-3">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {quickActions.map(action => (
            <button
              key={action.name}
              onClick={() => navigate(action.path)}
              className={`p-4 bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] ${action.border} rounded-2xl text-left transition-all hover:shadow-xs group cursor-pointer flex flex-col justify-between min-h-[110px]`}
            >
              <div className="flex items-center justify-between w-full">
                <div className={`w-9 h-9 rounded-xl ${action.bg} ${action.color} flex items-center justify-center`}>
                  <action.icon className="w-5 h-5" />
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
              </div>
              <div className="mt-3">
                <h3 className="font-semibold text-[14px] text-gray-900 dark:text-[#F8FAFC]">
                  {action.name}
                </h3>
                <p className="text-[12px] text-gray-500 dark:text-[#94A3B8] mt-0.5 line-clamp-1">
                  {action.desc}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 4. Balanced 2-Column Analytics & History Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 md:gap-6">
        
        {/* Left Column: Weekly Activity & Study Time Trends */}
        <div className="space-y-5 md:space-y-6">
          
          {/* Chart 1: Weekly Activity (Progress Score) */}
          <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-2xl p-5 md:p-6 shadow-xs">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-[15px] font-bold text-gray-900 dark:text-[#F8FAFC] flex items-center space-x-2">
                  <BarChart2 className="w-4 h-4 text-blue-500" />
                  <span>Weekly Learning Activity</span>
                </h3>
                <p className="text-[12px] text-gray-500 dark:text-[#94A3B8] mt-0.5">
                  Aggregated progress score across the last 7 days
                </p>
              </div>
              <span className="text-[12px] font-semibold text-blue-600 dark:text-[#3B82F6] bg-blue-50 dark:bg-blue-500/10 px-2.5 py-1 rounded-lg">
                Score: {data?.progress_score || 0}
              </span>
            </div>

            <div className="h-[180px] flex items-end justify-between gap-3 border-b border-gray-100 dark:border-[#1B3048] pb-2 relative">
              {weeklyActivity.map((val, idx) => {
                const heightPct = val > 0 ? Math.max(8, Math.round((val / maxWeekly) * 100)) : 0;
                return (
                  <div key={idx} className="flex flex-col items-center flex-1 h-full justify-end group">
                    <span className="text-[10px] text-gray-400 opacity-0 group-hover:opacity-100 mb-1 transition-opacity">
                      {val}
                    </span>
                    <div className="w-full max-w-[42px] bg-gray-100 dark:bg-[#101F33] rounded-t-lg h-full flex items-end overflow-hidden">
                      {val > 0 ? (
                        <div
                          className="w-full bg-gradient-to-t from-blue-600 to-indigo-500 rounded-t-lg transition-all duration-500 group-hover:opacity-85"
                          style={{ height: `${heightPct}%` }}
                        />
                      ) : (
                        <div className="w-full h-1 bg-gray-200 dark:bg-[#1B3048] rounded-t-sm" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between mt-2.5 px-1">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                <span key={day} className="text-[11px] font-medium text-gray-400 dark:text-[#64748B] w-full text-center max-w-[42px]">
                  {day}
                </span>
              ))}
            </div>
          </div>

          {/* Chart 2: Daily Study Duration (Minutes) */}
          <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-2xl p-5 md:p-6 shadow-xs">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-[15px] font-bold text-gray-900 dark:text-[#F8FAFC] flex items-center space-x-2">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  <span>Study-Time Trend</span>
                </h3>
                <p className="text-[12px] text-gray-500 dark:text-[#94A3B8] mt-0.5">
                  Daily study session minutes
                </p>
              </div>
              <span className="text-[12px] font-semibold text-emerald-600 dark:text-[#10B981] bg-emerald-50 dark:bg-emerald-500/10 px-2.5 py-1 rounded-lg">
                Today: {studyMins}m
              </span>
            </div>

            <div className="h-[180px] flex items-end justify-between gap-3 border-b border-gray-100 dark:border-[#1B3048] pb-2">
              {studyTrend.map((item, idx) => {
                const heightPct = item.minutes > 0 ? Math.max(8, Math.round((item.minutes / maxStudyMins) * 100)) : 0;
                return (
                  <div key={idx} className="flex flex-col items-center flex-1 h-full justify-end group">
                    <span className="text-[10px] text-gray-400 opacity-0 group-hover:opacity-100 mb-1 transition-opacity">
                      {item.minutes}m
                    </span>
                    <div className="w-full max-w-[42px] bg-gray-100 dark:bg-[#101F33] rounded-t-lg h-full flex items-end overflow-hidden">
                      {item.minutes > 0 ? (
                        <div
                          className="w-full bg-gradient-to-t from-emerald-600 to-teal-400 rounded-t-lg transition-all duration-500 group-hover:opacity-85"
                          style={{ height: `${heightPct}%` }}
                        />
                      ) : (
                        <div className="w-full h-1 bg-gray-200 dark:bg-[#1B3048] rounded-t-sm" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between mt-2.5 px-1">
              {studyTrend.map((item, idx) => (
                <span key={idx} className="text-[11px] font-medium text-gray-400 dark:text-[#64748B] w-full text-center max-w-[42px]">
                  {item.day}
                </span>
              ))}
            </div>
          </div>

          {/* Activity Distribution */}
          {totalActivities > 0 && (
            <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-2xl p-5 md:p-6 shadow-xs">
              <h3 className="text-[15px] font-bold text-gray-900 dark:text-[#F8FAFC] flex items-center space-x-2 mb-4">
                <PieChart className="w-4 h-4 text-purple-500" />
                <span>Learning Activity Distribution</span>
              </h3>
              <div className="space-y-3">
                {Object.entries(activityDist).map(([actType, count]) => {
                  const pct = Math.round((count / totalActivities) * 100);
                  return (
                    <div key={actType} className="space-y-1">
                      <div className="flex justify-between text-[12px] font-medium">
                        <span className="capitalize text-gray-700 dark:text-[#94A3B8]">{actType}</span>
                        <span className="font-semibold text-gray-900 dark:text-[#F8FAFC]">{count} ({pct}%)</span>
                      </div>
                      <div className="w-full h-2 bg-gray-100 dark:bg-[#101F33] rounded-full overflow-hidden">
                        <div className="h-full bg-purple-500 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>

        {/* Right Column: Quiz Performance, Recent Activity & Documents */}
        <div className="space-y-5 md:space-y-6">
          
          {/* Recent Quiz Attempts */}
          <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-2xl p-5 md:p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[15px] font-bold text-gray-900 dark:text-[#F8FAFC] flex items-center space-x-2">
                <Award className="w-4 h-4 text-purple-500" />
                <span>Recent Quiz Performance</span>
              </h3>
              <button 
                onClick={() => navigate('/quiz')}
                className="text-[12px] font-semibold text-blue-600 dark:text-[#3B82F6] hover:underline flex items-center"
              >
                <span>View all</span>
                <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
              </button>
            </div>

            {recentQuizzes.length > 0 ? (
              <div className="divide-y divide-gray-100 dark:divide-[#1B3048]">
                {recentQuizzes.map(quiz => (
                  <div key={quiz.id} className="py-3 flex items-center justify-between first:pt-0 last:pb-0">
                    <div>
                      <h4 className="text-[13px] font-semibold text-gray-900 dark:text-[#F8FAFC] truncate max-w-[200px] sm:max-w-xs">
                        {quiz.title}
                      </h4>
                      <p className="text-[11px] text-gray-400 dark:text-[#64748B] mt-0.5">
                        {quiz.date}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2.5 py-1 rounded-lg text-[12px] font-bold ${
                        quiz.score >= 70 
                          ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-[#10B981]' 
                          : 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-[#F59E0B]'
                      }`}>
                        {quiz.score}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-[13px] text-gray-500 dark:text-[#94A3B8]">No quiz attempts recorded yet.</p>
                <button
                  onClick={() => navigate('/quiz')}
                  className="mt-3 text-[12px] font-semibold text-blue-600 dark:text-[#3B82F6] hover:underline"
                >
                  Start your first quiz →
                </button>
              </div>
            )}
          </div>

          {/* Recently Uploaded Documents */}
          <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-2xl p-5 md:p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[15px] font-bold text-gray-900 dark:text-[#F8FAFC] flex items-center space-x-2">
                <FileText className="w-4 h-4 text-emerald-500" />
                <span>Study Documents</span>
              </h3>
              <button 
                onClick={() => navigate('/documents')}
                className="text-[12px] font-semibold text-blue-600 dark:text-[#3B82F6] hover:underline flex items-center"
              >
                <span>Manage</span>
                <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
              </button>
            </div>

            {recentDocs.length > 0 ? (
              <div className="space-y-2.5">
                {recentDocs.map(doc => (
                  <div 
                    key={doc.id}
                    onClick={() => navigate(`/chat?document_id=${doc.id}`)}
                    className="p-3 bg-gray-50 dark:bg-[#101F33] border border-gray-100 dark:border-[#1B3048] rounded-xl flex items-center justify-between hover:border-blue-400 dark:hover:border-blue-500/40 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center space-x-3 truncate">
                      <FileText className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span className="text-[13px] font-medium text-gray-800 dark:text-[#F8FAFC] truncate">
                        {doc.filename}
                      </span>
                    </div>
                    <span className="text-[11px] text-gray-400 dark:text-[#64748B] shrink-0 ml-2">
                      {doc.created_at}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-[13px] text-gray-500 dark:text-[#94A3B8]">No study documents uploaded yet.</p>
                <button
                  onClick={() => navigate('/documents')}
                  className="mt-2 text-[12px] font-semibold text-blue-600 dark:text-[#3B82F6] hover:underline"
                >
                  Upload your first document →
                </button>
              </div>
            )}
          </div>

          {/* Recent Learning Activity Log */}
          {recentActivities.length > 0 && (
            <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-2xl p-5 md:p-6 shadow-xs">
              <h3 className="text-[15px] font-bold text-gray-900 dark:text-[#F8FAFC] flex items-center space-x-2 mb-4">
                <Calendar className="w-4 h-4 text-cyan-500" />
                <span>Recent Activity Log</span>
              </h3>
              <div className="space-y-2.5">
                {recentActivities.map(act => (
                  <div key={act.id} className="flex items-center justify-between text-[12px] p-2.5 bg-gray-50 dark:bg-[#101F33] rounded-xl border border-gray-100 dark:border-[#1B3048]">
                    <span className="capitalize font-medium text-gray-800 dark:text-[#F8FAFC]">
                      {act.activity_type} {act.topic ? `— ${act.topic}` : ''}
                    </span>
                    <span className="text-gray-400 dark:text-[#64748B] text-[11px]">
                      {act.created_at}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations Banner */}
          {recommendations.length > 0 && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-[#0D1F38] dark:to-[#122240] border border-blue-100 dark:border-[#1B3048] rounded-2xl p-4 md:p-5">
              <h4 className="text-[13px] font-bold text-blue-900 dark:text-blue-300 flex items-center space-x-1.5 mb-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Study Suggestion</span>
              </h4>
              <ul className="space-y-1.5">
                {recommendations.map((rec, i) => (
                  <li key={i} className="text-[12px] text-gray-700 dark:text-gray-300 leading-relaxed">
                    • {rec}
                  </li>
                ))}
              </ul>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
