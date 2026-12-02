import { useState } from 'react';
import { 
  Network, Monitor, Database, Brain, Code2, Globe, Layers, Lightbulb, 
  GitBranch, CheckCircle2, Loader2 
} from 'lucide-react';
import { apiClient } from '../api/client';
import type { ActivityRequest } from '../api/types';

interface Subject {
  name: string;
  lessons: number;
  icon: any;
  gradient: string;
  hoverGradient: string;
  iconColor: string;
  iconBg: string;
  borderColor: string;
}

export default function Learn() {
  const [logging, setLogging] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const subjects: Subject[] = [
    { 
      name: 'Data Structures & Algorithms', 
      lessons: 18, 
      icon: GitBranch, 
      gradient: 'from-[#1A1005] to-[#2D1606]', 
      hoverGradient: 'hover:from-[#241608] hover:to-[#381B08]',
      iconColor: 'text-orange-500 dark:text-[#F59E0B]',
      iconBg: 'bg-orange-500/10 dark:bg-[#F59E0B]/10',
      borderColor: 'dark:border-[#45220B]'
    },
    { 
      name: 'Operating Systems', 
      lessons: 18, 
      icon: Monitor, 
      gradient: 'from-[#120B20] to-[#1C1033]', 
      hoverGradient: 'hover:from-[#180E2A] hover:to-[#241544]',
      iconColor: 'text-purple-500 dark:text-[#A855F7]',
      iconBg: 'bg-purple-500/10 dark:bg-[#A855F7]/10',
      borderColor: 'dark:border-[#331C5C]'
    },
    { 
      name: 'Computer Networks', 
      lessons: 16, 
      icon: Network, 
      gradient: 'from-[#061815] to-[#0A2622]', 
      hoverGradient: 'hover:from-[#08201C] hover:to-[#0D332D]',
      iconColor: 'text-emerald-500 dark:text-[#10B981]',
      iconBg: 'bg-emerald-500/10 dark:bg-[#10B981]/10',
      borderColor: 'dark:border-[#12423B]'
    },
    { 
      name: 'DBMS', 
      lessons: 20, 
      icon: Database, 
      gradient: 'from-[#081525] to-[#0D223B]', 
      hoverGradient: 'hover:from-[#0B1B30] hover:to-[#122D4D]',
      iconColor: 'text-blue-500 dark:text-[#3B82F6]',
      iconBg: 'bg-blue-500/10 dark:bg-[#3B82F6]/10',
      borderColor: 'dark:border-[#1A385C]'
    },
    { 
      name: 'Machine Learning', 
      lessons: 22, 
      icon: Brain, 
      gradient: 'from-[#061B1B] to-[#0A2C2C]', 
      hoverGradient: 'hover:from-[#082424] hover:to-[#0D3B3B]',
      iconColor: 'text-teal-500 dark:text-[#14B8A6]',
      iconBg: 'bg-teal-500/10 dark:bg-[#14B8A6]/10',
      borderColor: 'dark:border-[#124B4B]'
    },
    { 
      name: 'Python Programming', 
      lessons: 30, 
      icon: Code2, 
      gradient: 'from-[#1A1205] to-[#2D1A06]', 
      hoverGradient: 'hover:from-[#241808] hover:to-[#382108]',
      iconColor: 'text-orange-500 dark:text-[#F97316]',
      iconBg: 'bg-orange-500/10 dark:bg-[#F97316]/10',
      borderColor: 'dark:border-[#45270B]'
    },
    { 
      name: 'Web Development', 
      lessons: 24, 
      icon: Globe, 
      gradient: 'from-[#051A15] to-[#082D24]', 
      hoverGradient: 'hover:from-[#07241D] hover:to-[#0B3A2E]',
      iconColor: 'text-emerald-500 dark:text-[#10B981]',
      iconBg: 'bg-emerald-500/10 dark:bg-[#10B981]/10',
      borderColor: 'dark:border-[#104A3A]'
    },
    { 
      name: 'System Design', 
      lessons: 15, 
      icon: Layers, 
      gradient: 'from-[#140C24] to-[#221340]', 
      hoverGradient: 'hover:from-[#1A102E] hover:to-[#2B1752]',
      iconColor: 'text-purple-500 dark:text-[#8B5CF6]',
      iconBg: 'bg-purple-500/10 dark:bg-[#8B5CF6]/10',
      borderColor: 'dark:border-[#3D2173]'
    },
    { 
      name: 'Aptitude', 
      lessons: 12, 
      icon: Lightbulb, 
      gradient: 'from-[#1C0A11] to-[#300E1C]', 
      hoverGradient: 'hover:from-[#240D16] hover:to-[#3D1123]',
      iconColor: 'text-rose-500 dark:text-[#F43F5E]',
      iconBg: 'bg-rose-500/10 dark:bg-[#F43F5E]/10',
      borderColor: 'dark:border-[#54172F]'
    },
  ];

  const handleStudy = async (subjectName: string) => {
    setLogging(subjectName);
    setMessage(null);
    try {
      const payload: ActivityRequest = {
        activity_type: `study_${subjectName.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
        duration_seconds: 1800
      };
      await apiClient.post('/learning/activity', payload);
      setMessage(`Started learning session for ${subjectName}!`);
    } catch (err) {
      console.error(err);
      setMessage(`Error: Backend offline or failed to log activity.`);
    } finally {
      setLogging(null);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  return (
    <div className="flex flex-col h-full animate-in fade-in">
      {/* Container to restrict max width for smaller compact cards layout */}
      <div className="max-w-[800px] w-full mx-auto">
        
        <header className="mb-6 md:mb-8 mt-2">
          <h1 className="text-[22px] md:text-[26px] font-bold text-gray-900 dark:text-[#F8FAFC] tracking-tight">
            Learning Modules
          </h1>
          <p className="text-[12px] md:text-[14px] text-gray-500 dark:text-[#94A3B8] mt-1 font-medium">
            Choose a subject to start learning
          </p>
        </header>

        {message && (
          <div className={`p-3 md:p-4 rounded-xl flex items-center mb-6 text-sm font-medium shadow-sm border ${message.includes('Error') ? 'bg-red-50 dark:bg-red-500/10 text-red-600 border-red-100 dark:border-red-500/20' : 'bg-green-50 dark:bg-green-500/10 text-green-600 border-green-100 dark:border-green-500/20'}`}>
            <CheckCircle2 className="w-4 h-4 mr-2 shrink-0" /> {message}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {subjects.map((subject, i) => (
            <button
              key={i}
              onClick={() => handleStudy(subject.name)}
              disabled={logging === subject.name}
              className={`
                relative flex flex-col text-left group
                w-full max-w-[240px] mx-auto sm:max-w-none h-[110px] md:h-[120px] 
                rounded-[12px] p-3.5 md:p-4
                bg-white dark:bg-gradient-to-br ${subject.gradient} ${subject.hoverGradient}
                border border-gray-200 dark:${subject.borderColor}
                shadow-sm hover:shadow-md
                transition-all duration-300 ease-out
                hover:-translate-y-[2px]
                dark:hover:border-opacity-80
                disabled:opacity-70 disabled:hover:translate-y-0 disabled:cursor-not-allowed
              `}
            >
              <div className="flex items-start justify-between w-full">
                <div className={`p-2 rounded-lg ${subject.iconBg} ${subject.iconColor} shrink-0 transition-transform group-hover:scale-105 duration-300`}>
                  <subject.icon className="w-5 h-5 md:w-[22px] md:h-[22px]" />
                </div>
                {logging === subject.name && (
                  <Loader2 className="w-4 h-4 animate-spin text-gray-400 dark:text-[#94A3B8]" />
                )}
              </div>
              
              <div className="mt-auto">
                <h3 className="text-[13px] md:text-[14px] font-semibold text-gray-900 dark:text-[#F8FAFC] leading-snug line-clamp-2 pr-2">
                  {subject.name}
                </h3>
                <p className="text-[11px] md:text-[12px] text-gray-500 dark:text-[#94A3B8] mt-0.5 font-medium">
                  {subject.lessons} lessons
                </p>
              </div>
            </button>
          ))}
        </div>

      </div>
    </div>
  );
}
