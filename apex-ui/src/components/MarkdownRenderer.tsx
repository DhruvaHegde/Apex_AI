import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Prism from 'prismjs';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-markdown';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';
import 'prismjs/components/prism-java';
import { Copy, Check } from 'lucide-react';

interface CodeBlockProps {
  language: string;
  value: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ language, value }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard error
    }
  };

  const cleanLang = language.toLowerCase().trim();
  const grammar = Prism.languages[cleanLang] || Prism.languages.javascript || Prism.languages.clike;
  const highlighted = grammar ? Prism.highlight(value, grammar, cleanLang) : value;

  return (
    <div className="my-3 rounded-xl border border-gray-200 dark:border-[#1E3048] bg-gray-900 text-gray-100 overflow-hidden shadow-sm">
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-gray-800/80 dark:bg-[#0A1626] border-b border-gray-700/60 dark:border-[#1E3048] text-xs font-mono text-gray-300 dark:text-[#94A3B8]">
        <span className="font-semibold text-[11px] uppercase tracking-wider">{cleanLang || 'code'}</span>
        <button
          onClick={handleCopy}
          type="button"
          aria-label="Copy code"
          className="flex items-center space-x-1.5 px-2 py-0.5 rounded text-[11px] hover:bg-gray-700 dark:hover:bg-[#1B3048] transition-colors text-gray-300 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-medium">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="p-3.5 overflow-x-auto text-[13px] leading-relaxed font-mono">
        <pre className="!m-0 !p-0 bg-transparent">
          <code
            className={`language-${cleanLang}`}
            dangerouslySetInnerHTML={{ __html: highlighted }}
          />
        </pre>
      </div>
    </div>
  );
};

interface MarkdownRendererProps {
  content: string;
  isUser?: boolean;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, isUser = false }) => {
  if (isUser) {
    return <p className="text-[14px] leading-relaxed whitespace-pre-wrap break-words">{content}</p>;
  }

  return (
    <div className="prose prose-sm dark:prose-invert max-w-none text-[14px] leading-relaxed break-words space-y-2.5 text-gray-900 dark:text-[#F8FAFC]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-lg md:text-xl font-bold tracking-tight mt-3 mb-2 text-gray-900 dark:text-white border-b border-gray-200 dark:border-[#1E3048] pb-1">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-base md:text-lg font-bold tracking-tight mt-3 mb-1.5 text-gray-900 dark:text-white">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-sm md:text-base font-semibold tracking-tight mt-2.5 mb-1 text-gray-800 dark:text-gray-100">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="my-1.5 leading-relaxed text-gray-800 dark:text-[#E2E8F0]">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="list-disc list-outside pl-5 my-2 space-y-1 text-gray-800 dark:text-[#E2E8F0]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-outside pl-5 my-2 space-y-1 text-gray-800 dark:text-[#E2E8F0]">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="leading-relaxed pl-0.5">
              {children}
            </li>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-gray-900 dark:text-white">
              {children}
            </strong>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-blue-500/60 dark:border-blue-400 pl-3.5 my-2 italic text-gray-600 dark:text-[#94A3B8]">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto my-3 border border-gray-200 dark:border-[#1E3048] rounded-lg">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-[#1E3048] text-left text-xs">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="px-3 py-2 bg-gray-50 dark:bg-[#0E1A2C] font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-[#1E3048]">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-3 py-2 text-gray-800 dark:text-[#E2E8F0] border-b border-gray-100 dark:border-[#14233A]">
              {children}
            </td>
          ),
          hr: () => (
            <hr className="my-3 border-t border-gray-200 dark:border-[#1E3048]" />
          ),
          code(props) {
            const { className, children } = props;
            const match = /language-(\w+)/.exec(className || '');
            const isCodeBlock = Boolean(match) || (typeof children === 'string' && children.includes('\n'));
            const codeString = String(children).replace(/\n$/, '');

            if (isCodeBlock) {
              const lang = match ? match[1] : '';
              return <CodeBlock language={lang} value={codeString} />;
            }

            return (
              <code className="px-1.5 py-0.5 mx-0.5 rounded text-[13px] font-mono bg-gray-100 dark:bg-[#101F33] text-blue-600 dark:text-blue-400 border border-gray-200 dark:border-[#1E3048]">
                {children}
              </code>
            );
          }
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
