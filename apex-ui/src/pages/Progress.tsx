import { useEffect, useState } from 'react';
import { Clock, Target, Flame, Brain, Loader2, BookOpen } from 'lucide-react';
import { apiClient } from '../api/client';
import type { ProgressScoreResponse } from '../api/types';

export default function Progress() {
  const [data, setData] = useState<ProgressScoreResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState('Week');

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError(null);
        const response = await apiClient.get<ProgressScoreResponse>(`/progress?range=${timeRange}`);
        setData(response);
      } catch (err) {
        console.error(err);
        setError('Unable to load progress. Please check the local backend.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [timeRange]);

  // Total Study Time across all sessions
  const totalSeconds = data ? (data.total_study_seconds ?? (data.total_study_minutes ? data.total_study_minutes * 60 : data.study_minutes * 60)) : 0;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const studyHours = Math.floor(totalMinutes / 60);
  const studyMins = totalMinutes % 60;

  // Selected range study time
  const rangeSeconds = data?.range_study_seconds ?? (data?.range_study_minutes ? data.range_study_minutes * 60 : totalSeconds);
  const rangeMinutes = Math.floor(rangeSeconds / 60);
  const rangeHours = Math.floor(rangeMinutes / 60);
  const rangeMins = rangeMinutes % 60;

  const weeklyActivity = data?.weekly_activity || [0, 0, 0, 0, 0, 0, 0];

  return (
    <div className="max-w-[1000px] mx-auto w-full flex flex-col h-full space-y-6 md:space-y-8 animate-in fade-in pb-10">
      
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-2">
        <div>
          <h1 className="text-[22px] md:text-[26px] font-bold text-gray-900 dark:text-[#F8FAFC] tracking-tight">
            My Progress
          </h1>
          <p className="text-[12px] md:text-[14px] text-gray-500 dark:text-[#94A3B8] mt-1 font-medium">
            Track your learning journey
          </p>
        </div>
        
        <div className="flex bg-gray-100 dark:bg-[#101F33] p-1 rounded-[10px] self-start sm:self-auto border border-gray-200 dark:border-[#1B3048]">
          {['Week', 'Month', 'Year'].map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-1.5 rounded-lg text-[12px] font-semibold transition-all ${
                timeRange === range 
                ? 'bg-blue-600 dark:bg-[#2563EB] text-white shadow-sm' 
                : 'text-gray-500 dark:text-[#94A3B8] hover:text-gray-900 dark:hover:text-[#F8FAFC]'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </header>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-[#EF4444]/10 border border-red-100 dark:border-[#EF4444]/20 text-red-600 dark:text-[#EF4444] rounded-[12px] text-[13px] font-medium">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-12 flex justify-center text-blue-500">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : error ? null : (
        <>
          {/* STAT CARDS */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-[14px] p-4 flex flex-col shadow-sm">
              <div className="flex items-center space-x-2 text-gray-500 dark:text-[#94A3B8] mb-2">
                <Clock className="w-4 h-4 text-blue-500 dark:text-[#3B82F6]" />
                <span className="text-[12px] font-medium">Total Study Time</span>
              </div>
              <span className="text-[20px] md:text-[24px] font-bold text-gray-900 dark:text-[#F8FAFC]">
                {studyHours}h {studyMins}m
              </span>
              <span className="text-[11px] text-gray-400 dark:text-[#64748B] mt-0.5">
                {timeRange}: {rangeHours}h {rangeMins}m
              </span>
            </div>
            
            <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-[14px] p-4 flex flex-col shadow-sm">
              <div className="flex items-center space-x-2 text-gray-500 dark:text-[#94A3B8] mb-2">
                <Brain className="w-4 h-4 text-purple-500 dark:text-[#7C3AED]" />
                <span className="text-[12px] font-medium">Questions</span>
              </div>
              <span className="text-[20px] md:text-[24px] font-bold text-gray-900 dark:text-[#F8FAFC]">
                {data?.questions_asked || 0}
              </span>
            </div>
            
            <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-[14px] p-4 flex flex-col shadow-sm">
              <div className="flex items-center space-x-2 text-gray-500 dark:text-[#94A3B8] mb-2">
                <Target className="w-4 h-4 text-emerald-500 dark:text-[#10B981]" />
                <span className="text-[12px] font-medium">Quizzes</span>
              </div>
              <span className="text-[20px] md:text-[24px] font-bold text-gray-900 dark:text-[#F8FAFC]">
                {data?.quizzes_completed || 0}
              </span>
            </div>
            
            <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-[14px] p-4 flex flex-col shadow-sm">
              <div className="flex items-center space-x-2 text-gray-500 dark:text-[#94A3B8] mb-2">
                <Flame className="w-4 h-4 text-orange-500 dark:text-[#F59E0B]" />
                <span className="text-[12px] font-medium">Current Streak</span>
              </div>
              <span className="text-[20px] md:text-[24px] font-bold text-gray-900 dark:text-[#F8FAFC]">
                {data?.streak || 0} days
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:gap-6">
            
            {/* WEEKLY ACTIVITY */}
            <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-[14px] p-5 md:p-6 shadow-sm">
              <h2 className="text-[15px] font-semibold text-gray-900 dark:text-[#F8FAFC] mb-6">Weekly Activity (Progress Score)</h2>
              <div className="h-[220px] flex items-end justify-between gap-2 md:gap-4 border-b border-gray-100 dark:border-[#1B3048] pb-2 relative">
                
                {/* Subtle Grid lines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
                  <div className="w-full h-px bg-gray-400 dark:bg-[#64748B]"></div>
                  <div className="w-full h-px bg-gray-400 dark:bg-[#64748B]"></div>
                  <div className="w-full h-px bg-gray-400 dark:bg-[#64748B]"></div>
                  <div className="w-full h-px bg-gray-400 dark:bg-[#64748B]"></div>
                </div>

                {weeklyActivity.map((val: number, i: number) => (
                  <div key={i} className="flex flex-col items-center flex-1 h-full justify-end group z-10">
                    <div className="text-[10px] text-gray-400 opacity-0 group-hover:opacity-100 mb-1 transition-opacity">{val}</div>
                    <div className="w-full max-w-[48px] bg-gray-100 dark:bg-[#101F33] rounded-t-md relative transition-colors h-full flex items-end">
                      <div 
                        className="w-full bg-gradient-to-t from-blue-600 to-indigo-500 dark:from-[#2563EB] dark:to-[#7C3AED] rounded-t-md group-hover:opacity-80 transition-opacity" 
                        style={{ height: `${Math.min(100, val)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-3 px-1 md:px-3">
                {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day => (
                  <span key={day} className="text-[11px] font-medium text-gray-500 dark:text-[#94A3B8] w-full text-center max-w-[48px]">{day}</span>
                ))}
              </div>
            </div>

          </div>

          {/* RECOMMENDATIONS */}
          {data?.recommendations && data.recommendations.length > 0 && (
            <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-[14px] p-5 md:p-6 shadow-sm">
              <div className="flex items-center space-x-2 mb-4">
                <BookOpen className="w-5 h-5 text-emerald-500 dark:text-[#10B981]" />
                <h2 className="text-[15px] font-semibold text-gray-900 dark:text-[#F8FAFC]">Recommendations</h2>
              </div>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {data.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start space-x-2 bg-gray-50 dark:bg-[#101F33] p-3 rounded-lg border border-gray-100 dark:border-[#1B3048]">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 shrink-0"></div>
                    <span className="text-[13px] text-gray-600 dark:text-[#94A3B8] leading-relaxed">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

        </>
      )}
    </div>
  );
}
