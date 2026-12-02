import { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { 
  Send, Paperclip, ChevronDown, Home, MessageCircle, 
  Brain, FileText, Languages, BarChart3, 
  Search, Plus, MoreHorizontal, Copy, RotateCcw
} from 'lucide-react';
import { apiClient } from '../api/client';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  isCode?: boolean;
}

interface Conversation {
  id: number;
  title: string;
  created_at: string;
}

const navItems = [
  { name: 'Home', path: '/dashboard', icon: Home },
  { name: 'Chat', path: '/chat', icon: MessageCircle },
  { name: 'Quiz', path: '/quiz', icon: Brain },
  { name: 'Documents', path: '/documents', icon: FileText },
  { name: 'Translate', path: '/translate', icon: Languages },
  { name: 'Progress', path: '/progress', icon: BarChart3 },
];

export default function Chat() {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const documentId = searchParams.get('document_id');

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'general' | 'document'>(documentId ? 'document' : 'general');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (activeConversationId) {
      loadMessages(activeConversationId);
    } else {
      setMessages([]);
    }
  }, [activeConversationId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const loadConversations = async () => {
    try {
      setError(null);
      const response: any = await apiClient.get('/conversations');
      const data = response.conversations || [];
      setConversations(data);
      if (data.length > 0 && !activeConversationId) {
        setActiveConversationId(data[0].id);
      }
    } catch (err: any) {
      console.error(err);
      if (err.status === 401) {
        navigate('/login');
        return;
      }
      setError('Failed to load conversations.');
    }
  };

  const loadMessages = async (convId: number) => {
    try {
      setError(null);
      const data = await apiClient.get<any[]>(`/conversations/${convId}/messages`);
      const formattedMessages = data.map(m => ({
        id: m.id.toString(),
        sender: m.sender === 'assistant' ? 'ai' : m.sender,
        text: m.text
      }));
      setMessages(formattedMessages);
    } catch (err: any) {
      console.error(err);
      if (err.status === 401) {
        navigate('/login');
        return;
      }
      setError('Failed to load messages.');
    }
  };

  const handleNewChat = async () => {
    try {
      const newConv = await apiClient.post<Conversation>('/conversations', { title: 'New Chat' });
      setConversations([newConv, ...conversations]);
      setActiveConversationId(newConv.id);
      setMessages([]);
    } catch (err: any) {
      console.error(err);
      setError('Failed to create new chat.');
    }
  };

  const [generatingState, setGeneratingState] = useState<string>('Thinking...');

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    // If no active conversation, create one first
    let currentConvId = activeConversationId;
    if (!currentConvId) {
      try {
        const newConv = await apiClient.post<Conversation>('/conversations', { title: input.substring(0, 30) });
        setConversations([newConv, ...conversations]);
        setActiveConversationId(newConv.id);
        currentConvId = newConv.id;
      } catch (err: any) {
        console.error(err);
        setError('Failed to create new chat.');
        return;
      }
    }
    
    const userMessage: Message = { id: Date.now().toString(), sender: 'user', text: input.trim() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    setGeneratingState('Thinking...');
    setError(null);

    const aiMsgId = (Date.now() + 1).toString();
    const token = localStorage.getItem('token');
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

    try {
      const response = await fetch(`${baseUrl}/api/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          conversation_id: currentConvId,
          message: userMessage.text,
          mode: mode
        })
      });

      if (!response.ok || !response.body) {
        throw new Error(`Server returned ${response.status}`);
      }

      setGeneratingState('Generating response...');
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let streamedText = '';
      let hasStreamedToken = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.token) {
                if (!hasStreamedToken) {
                  hasStreamedToken = true;
                  setLoading(false);
                  setMessages(prev => [...prev, { id: aiMsgId, sender: 'ai', text: data.token }]);
                  streamedText = data.token;
                } else {
                  streamedText += data.token;
                  setMessages(prev => prev.map(m => m.id === aiMsgId ? { ...m, text: streamedText } : m));
                }
              } else if (data.error) {
                setError(data.error);
              }
            } catch {
              // Ignore non-json lines
            }
          }
        }
      }

      if (!hasStreamedToken) {
        // Fallback to standard chat response if stream didn't deliver tokens
        const fallbackRes = await apiClient.post<{ response: string }>('/chat', {
          conversation_id: currentConvId,
          message: userMessage.text,
          mode: mode
        });
        setMessages(prev => [...prev, { id: aiMsgId, sender: 'ai', text: fallbackRes.response }]);
      }
    } catch (err: any) {
      console.warn('Streaming encountered an issue, falling back to synchronous chat:', err);
      try {
        const fallbackRes = await apiClient.post<{ response: string }>('/chat', {
          conversation_id: currentConvId,
          message: userMessage.text,
          mode: mode
        });
        setMessages(prev => [...prev, { id: aiMsgId, sender: 'ai', text: fallbackRes.response }]);
      } catch (fbErr: any) {
        console.error(fbErr);
        setError(fbErr.message || 'Apex AI backend is offline or failed to respond.');
      }
    } finally {
      setLoading(false);
    }
  };

  const renderMessageContent = (msg: Message) => {
    return <MarkdownRenderer content={msg.text} isUser={msg.sender === 'user'} />;
  };

  const activeConv = conversations.find(c => c.id === activeConversationId);

  return (
    <div className="flex h-screen w-full bg-white dark:bg-[#050B14] text-gray-900 dark:text-[#F8FAFC] overflow-hidden font-sans">
      
      {/* 1. MAIN SIDEBAR */}
      <aside className="hidden md:flex flex-col w-[76px] bg-gray-50 dark:bg-[#07111F] border-r border-gray-200 dark:border-[#1B3048] shrink-0 items-center py-4 justify-between z-20">
        <div className="flex flex-col items-center space-y-6 w-full">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-xl cursor-pointer hover:bg-blue-500 transition-colors" onClick={() => navigate('/')}>
            A
          </div>
          
          <nav className="flex flex-col w-full space-y-2 px-2">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) => (
                  `flex flex-col items-center justify-center py-2.5 rounded-xl transition-colors cursor-pointer group
                  ${isActive 
                    ? "bg-blue-600 text-white shadow-sm" 
                    : "text-gray-500 dark:text-[#64748B] hover:bg-blue-50 dark:hover:bg-[#3B82F6]/10 hover:text-blue-600 dark:hover:text-[#3B82F6]"
                  }`
                )}
              >
                <item.icon className="w-5 h-5 mb-1" />
                <span className="text-[10px] font-medium leading-none">{item.name}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex flex-col items-center space-y-3 px-2 w-full">
          <div className="flex flex-col items-center justify-center bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] w-full rounded-xl py-2 px-1 text-center shadow-sm">
            <div className="relative flex h-2 w-2 mb-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </div>
            <span className="text-[9px] font-bold text-gray-900 dark:text-[#F8FAFC] leading-tight">Online</span>
            <span className="text-[8px] text-gray-500 dark:text-[#94A3B8] mt-0.5">Apex API</span>
          </div>
        </div>
      </aside>

      {/* 2. CONVERSATION SIDEBAR */}
      <aside className="hidden lg:flex flex-col w-[220px] bg-gray-50/50 dark:bg-[#0A1626] border-r border-gray-200 dark:border-[#1B3048] shrink-0 z-10">
        <div className="p-3 border-b border-gray-200 dark:border-[#1B3048]">
          <button 
            onClick={handleNewChat}
            className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 dark:bg-[#2563EB] dark:hover:bg-[#3B82F6] text-white py-2.5 rounded-lg text-[13px] font-semibold transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>New Chat</span>
          </button>
        </div>
        
        <div className="p-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 dark:text-[#64748B]" />
            <input 
              type="text" 
              placeholder="Search conversations..." 
              className="w-full bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-md pl-8 pr-3 py-1.5 text-[12px] text-gray-900 dark:text-[#F8FAFC] placeholder:text-gray-400 dark:placeholder:text-[#64748B] focus:outline-none focus:border-blue-500/50 dark:focus:border-[#3B82F6]/50 transition-colors"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-0.5">
          {conversations.map((conv) => (
            <div 
              key={conv.id} 
              onClick={() => setActiveConversationId(conv.id)}
              className={`group flex items-center justify-between px-3 py-2 rounded-md cursor-pointer transition-colors ${activeConversationId === conv.id ? 'bg-gray-200 dark:bg-[#101F33] text-gray-900 dark:text-[#F8FAFC]' : 'text-gray-600 dark:text-[#94A3B8] hover:bg-gray-100 dark:hover:bg-[#101F33]/50 hover:text-gray-900 dark:hover:text-[#F8FAFC]'}`}
            >
              <span className="text-[12px] truncate pr-2 font-medium">{conv.title}</span>
              <button className="opacity-0 group-hover:opacity-100 p-0.5 text-gray-400 dark:text-[#64748B] hover:text-gray-600 dark:hover:text-[#F8FAFC] transition-opacity">
                <MoreHorizontal className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </aside>

      {/* 3. CHAT AREA */}
      <main className="flex-1 flex flex-col min-w-0 h-full bg-white dark:bg-[#050B14]">
        
        {/* Chat Header */}
        <header className="h-[52px] bg-white dark:bg-[#07111F] border-b border-gray-200 dark:border-[#1B3048] flex items-center justify-between px-4 md:px-6 shrink-0 z-10">
          <h2 className="text-[14px] md:text-[15px] font-semibold text-gray-900 dark:text-[#F8FAFC]">
            {activeConv ? activeConv.title : 'New Chat'}
          </h2>
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => setMode(mode === 'general' ? 'document' : 'general')}
              className="flex items-center space-x-1.5 text-[12px] font-medium px-2.5 py-1.5 rounded-md border border-gray-200 dark:border-[#1B3048] bg-white dark:bg-[#0D1B2D] text-gray-600 dark:text-[#94A3B8] hover:text-gray-900 dark:hover:text-[#F8FAFC] transition-colors"
            >
              <span>{mode === 'general' ? 'General Mode' : 'Doc Mode'}</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Message Area */}
        <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto p-4 md:p-6 scroll-smooth">
          <div className="flex flex-col space-y-6 md:space-y-8 w-full max-w-[900px] mx-auto pb-4">
            {messages.map(msg => (
              <div key={msg.id} className={`flex w-full ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.sender === 'user' ? (
                  <div className="bg-blue-600 dark:bg-[#2563EB] text-white px-4 py-2.5 rounded-[20px] rounded-br-sm max-w-[85%] md:max-w-[75%] shadow-sm">
                    {renderMessageContent(msg)}
                  </div>
                ) : (
                  <div className="flex space-x-3 md:space-x-4 max-w-[95%] md:max-w-[85%]">
                    <div className="w-7 h-7 md:w-8 md:h-8 bg-blue-50 dark:bg-blue-600/20 text-blue-600 dark:text-[#3B82F6] border border-blue-100 dark:border-[#3B82F6]/30 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                      <span className="font-bold text-[10px] md:text-xs">A</span>
                    </div>
                    <div className="flex-1 text-gray-900 dark:text-[#F8FAFC]">
                      {renderMessageContent(msg)}
                      
                      {msg.isCode && (
                        <div className="mt-4 flex items-center space-x-2">
                          <button className="flex items-center space-x-1.5 text-[11px] font-medium px-2.5 py-1 rounded-md border border-gray-200 dark:border-[#1B3048] bg-white dark:bg-[#0D1B2D] text-gray-500 dark:text-[#94A3B8] hover:text-gray-900 dark:hover:text-[#F8FAFC] transition-colors shadow-sm">
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </button>
                          <button className="flex items-center space-x-1.5 text-[11px] font-medium px-2.5 py-1 rounded-md border border-gray-200 dark:border-[#1B3048] bg-white dark:bg-[#0D1B2D] text-gray-500 dark:text-[#94A3B8] hover:text-gray-900 dark:hover:text-[#F8FAFC] transition-colors shadow-sm">
                            <RotateCcw className="w-3 h-3" />
                            <span>Regenerate</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
            
            {loading && (
              <div className="flex justify-start w-full">
                <div className="flex space-x-4 max-w-[85%] animate-pulse">
                  <div className="w-8 h-8 bg-blue-50 dark:bg-blue-600/20 border border-blue-100 dark:border-[#3B82F6]/30 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-blue-600 dark:text-[#3B82F6] font-bold text-xs">A</span>
                  </div>
                  <div className="flex-1 bg-gray-50 dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-2xl rounded-tl-sm px-4 py-3">
                    <p className="text-[14px] text-gray-500 dark:text-[#94A3B8]">{generatingState}</p>
                  </div>
                </div>
              </div>
            )}
            
            {error && (
              <div className="self-center bg-red-50 dark:bg-[#EF4444]/10 border border-red-200 dark:border-[#EF4444]/20 text-red-600 dark:text-[#EF4444] px-4 py-2.5 rounded-xl text-[13px] font-medium">
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Message Composer Area */}
        <div className="shrink-0 bg-white dark:bg-[#050B14] border-t border-gray-100 dark:border-[#1B3048]/40 pt-3 pb-5 px-4 md:px-6 z-10">
          <div className="max-w-[900px] mx-auto w-full">
            <div className="relative flex items-end bg-gray-50 dark:bg-[#101F33] border border-gray-200 dark:border-[#1B3048] rounded-[24px] shadow-sm dark:shadow-md focus-within:border-blue-500/50 dark:focus-within:border-[#3B82F6]/50 focus-within:ring-1 focus-within:ring-blue-500/30 dark:focus-within:ring-[#3B82F6]/30 transition-all">
              <button 
                type="button"
                aria-label="Attach file"
                className="p-3 ml-1 mb-1 text-gray-400 dark:text-[#94A3B8] hover:text-gray-600 dark:hover:text-[#F8FAFC] transition-colors rounded-full hover:bg-gray-200 dark:hover:bg-[#1B3048]"
              >
                <Paperclip className="w-5 h-5" />
              </button>
              <textarea 
                placeholder="Type your message..." 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                disabled={loading}
                rows={1}
                className="flex-1 max-h-[160px] min-h-[44px] bg-transparent border-none py-3 px-2 text-[14px] md:text-[15px] text-gray-900 dark:text-[#F8FAFC] placeholder:text-gray-400 dark:placeholder:text-[#64748B] focus:outline-none resize-none leading-relaxed"
              />
              <div className="p-2 mb-1 mr-1">
                <button 
                  onClick={handleSend}
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="bg-blue-600 dark:bg-[#2563EB] hover:bg-blue-700 dark:hover:bg-[#3B82F6] disabled:bg-gray-300 dark:disabled:bg-[#1B3048] disabled:text-gray-500 dark:disabled:text-[#64748B] text-white p-2.5 rounded-full transition-colors shadow-sm"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="mt-2.5 text-center">
              <p className="text-[11px] text-gray-500 dark:text-[#64748B] tracking-tight">Apex AI can make mistakes. Verify important information.</p>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
