import { useState } from 'react';
import { ArrowRightLeft, Languages, Loader2, Copy, Check, AlertCircle } from 'lucide-react';
import { apiClient } from '../api/client';
import type { TranslateRequest } from '../api/types';

export default function Translate() {
  const [sourceLang, setSourceLang] = useState<'English' | 'Kannada'>('English');
  const [targetLang, setTargetLang] = useState<'English' | 'Kannada'>('Kannada');
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSwap = () => {
    const newSource = targetLang;
    const newTarget = sourceLang;
    setSourceLang(newSource);
    setTargetLang(newTarget);

    // If there is an existing translated result, swap it into the input
    if (result.trim()) {
      setInput(result.trim());
      setResult('');
    }
    setError(null);
  };

  const handleTranslate = async () => {
    if (!input.trim() || loading) return;
    setLoading(true);
    setError(null);

    try {
      const payload: TranslateRequest = {
        text: input.trim(),
        source_lang: sourceLang,
        target_lang: targetLang
      };
      const response = await apiClient.post<{ translated_text: string }>('/translate', payload);
      setResult(response.translated_text);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Apex AI translation service is currently unavailable. Ensure the local backend and Ollama are running.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text', err);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto w-full flex flex-col h-full space-y-6 md:space-y-8 animate-in fade-in pb-10">
      
      {/* Page Header */}
      <header className="mt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] md:text-[26px] font-bold text-gray-900 dark:text-[#F8FAFC] tracking-tight">
            Translate
          </h1>
          <p className="text-[12px] md:text-[14px] text-gray-500 dark:text-[#94A3B8] mt-1 font-medium">
            Accurate, offline bidirectional translation between English and Kannada
          </p>
        </div>

        {/* Language Indicator Pill */}
        <div className="flex items-center space-x-2 bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] px-3.5 py-1.5 rounded-full shadow-xs self-start sm:self-auto">
          <span className="text-[12px] font-semibold text-blue-600 dark:text-[#3B82F6]">{sourceLang}</span>
          <ArrowRightLeft className="w-3 h-3 text-gray-400" />
          <span className="text-[12px] font-semibold text-indigo-600 dark:text-[#8B5CF6]">{targetLang}</span>
        </div>
      </header>

      {/* Error Alert */}
      {error && (
        <div className="flex items-center space-x-2.5 p-3.5 bg-red-50 dark:bg-[#EF4444]/10 border border-red-200 dark:border-[#EF4444]/20 text-red-600 dark:text-[#EF4444] rounded-xl text-[13px] font-medium shadow-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Translation Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 w-full">
        
        {/* Source Input Panel */}
        <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-[16px] overflow-hidden flex flex-col shadow-xs">
          
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-[#1B3048] bg-gray-50/70 dark:bg-[#101F33]">
            <span className="text-[13px] font-bold text-gray-900 dark:text-[#F8FAFC] flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              <span>{sourceLang}</span>
            </span>

            <button 
              type="button"
              onClick={handleSwap}
              title="Swap languages"
              className="flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-white dark:bg-[#1B3048] text-gray-700 dark:text-[#F8FAFC] hover:bg-gray-100 dark:hover:bg-[#1B3048]/80 border border-gray-200 dark:border-[#1B3048] text-[12px] font-semibold transition-colors cursor-pointer shadow-xs"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 text-blue-500" />
              <span>Swap</span>
            </button>

            <span className="text-[13px] font-semibold text-gray-400 dark:text-[#64748B]">
              {targetLang}
            </span>
          </div>

          <div className="relative flex-1 flex flex-col min-h-[260px] lg:min-h-[400px]">
            <textarea 
              value={input}
              maxLength={5000}
              onChange={(e) => {
                setInput(e.target.value);
                if (result) setResult(''); // Clear stale translation on edit
              }}
              placeholder={`Enter text in ${sourceLang} to translate into ${targetLang}...`}
              className="flex-1 w-full bg-transparent border-none p-4 md:p-6 text-[15px] md:text-[16px] text-gray-900 dark:text-[#F8FAFC] placeholder:text-gray-400 dark:placeholder:text-[#64748B] focus:outline-none resize-none leading-relaxed"
            />
            
            <div className="p-4 flex items-center justify-between border-t border-gray-50 dark:border-[#1B3048]/50 bg-white dark:bg-[#0D1B2D]">
              <span className={`text-[11px] font-medium ${input.length >= 4900 ? 'text-amber-500' : 'text-gray-400 dark:text-[#64748B]'}`}>
                {input.length} / 5000
              </span>

              <button 
                onClick={handleTranslate}
                disabled={loading || !input.trim()}
                className="flex items-center space-x-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 dark:from-[#2563EB] dark:to-[#7C3AED] dark:hover:from-[#3B82F6] dark:hover:to-[#8B5CF6] text-white px-5 py-2.5 rounded-xl text-[13px] font-semibold shadow-xs transition-all disabled:opacity-50 disabled:grayscale cursor-pointer"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Languages className="w-4 h-4" />}
                <span>{loading ? 'Translating...' : 'Translate'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Target Result Panel */}
        <div className="bg-gray-50/70 dark:bg-[#101F33] border border-gray-200 dark:border-[#1B3048] rounded-[16px] overflow-hidden flex flex-col shadow-xs">
          
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-[#1B3048] bg-gray-100/60 dark:bg-[#0D1B2D]">
            <span className="text-[13px] font-bold text-gray-900 dark:text-[#F8FAFC] flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
              <span>{targetLang} Translation</span>
            </span>

            {result && (
              <span className="text-[11px] font-medium text-emerald-600 dark:text-[#10B981] bg-emerald-50 dark:bg-[#10B981]/10 px-2 py-0.5 rounded-md">
                Translated
              </span>
            )}
          </div>

          <div className="relative flex-1 p-4 md:p-6 min-h-[260px] lg:min-h-[400px] flex flex-col justify-between">
            {loading ? (
              <div className="flex-1 flex flex-col items-center justify-center space-y-3 py-16 text-gray-400 dark:text-[#64748B]">
                <Loader2 className="w-7 h-7 animate-spin text-blue-500" />
                <p className="text-[13px] font-medium">Translating into {targetLang}...</p>
              </div>
            ) : result ? (
              <div className="h-full flex flex-col justify-between">
                <p className="flex-1 text-[16px] md:text-[17px] text-gray-900 dark:text-[#F8FAFC] leading-relaxed whitespace-pre-wrap select-text">
                  {result}
                </p>
                
                <div className="flex items-center justify-between pt-4 border-t border-gray-200/60 dark:border-[#1B3048] mt-4">
                  <span className="text-[11px] text-gray-400 dark:text-[#64748B]">
                    {result.length} characters
                  </span>
                  <button 
                    onClick={handleCopy}
                    className="flex items-center space-x-1.5 px-3 py-1.5 text-gray-700 dark:text-[#F8FAFC] hover:bg-gray-200/80 dark:hover:bg-[#1B3048] bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-lg transition-colors text-[12px] font-medium shadow-2xs cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="text-emerald-600 dark:text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-gray-500" />
                        <span>Copy translation</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-gray-400 dark:text-[#64748B]">
                <Languages className="w-8 h-8 mb-2 opacity-30" />
                <p className="text-[14px]">
                  Translation output will appear here in {targetLang} script.
                </p>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
