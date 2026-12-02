import { useState, useEffect } from 'react';
import { Upload, Search, MoreHorizontal, FileText, Loader2, MessageSquare, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../api/client';

interface Document {
  id: string | number;
  filename: string;
  file_type: string;
  size: number;
  uploaded_at: string;
}

export default function Documents() {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<Document[]>([]);
  
  const [isUploading, setIsUploading] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const docs = await apiClient.get<Document[]>('/documents');
      setDocuments(docs);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUploadClick = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.onchange = async (e: any) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setIsUploading(true);
      try {
        const formData = new FormData();
        formData.append('file', file);
        
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:8000/api/documents', {
          method: 'POST',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        });
        
        if (!response.ok) throw new Error('Upload failed');
        loadDocuments();
      } catch (err) {
        console.error(err);
      } finally {
        setIsUploading(false);
      }
    };
    input.click();
  };

  const handleDelete = async (id: string | number) => {
    try {
      await apiClient.delete(`/documents/${id}`);
      setDocuments(prev => prev.filter(d => d.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleAsk = (id: string | number) => {
    navigate(`/chat?document_id=${id}`);
  };

  const filteredDocs = documents.filter(d => d.filename?.toLowerCase().includes(search.toLowerCase()));

  const formatSize = (bytes: number) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="max-w-[1000px] mx-auto w-full flex flex-col h-full space-y-6 md:space-y-8 animate-in fade-in pb-10">
      
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mt-2">
        <div>
          <h1 className="text-[22px] md:text-[26px] font-bold text-gray-900 dark:text-[#F8FAFC] tracking-tight">
            My Documents
          </h1>
          <p className="text-[12px] md:text-[14px] text-gray-500 dark:text-[#94A3B8] mt-1 font-medium">
            Upload and study your personal materials offline
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-[#64748B]" />
            <input 
              type="text" 
              placeholder="Search documents..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-[220px] bg-white dark:bg-[#101F33] border border-gray-200 dark:border-[#1B3048] rounded-[12px] pl-9 pr-4 py-2 text-[13px] text-gray-900 dark:text-[#F8FAFC] placeholder:text-gray-400 dark:placeholder:text-[#64748B] focus:outline-none focus:border-blue-500/50 dark:focus:border-[#3B82F6]/50 transition-colors"
            />
          </div>
          <button 
            onClick={handleUploadClick}
            disabled={isUploading}
            className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 dark:bg-[#2563EB] dark:hover:bg-[#3B82F6] text-white px-4 py-2 rounded-[12px] text-[13px] font-semibold transition-colors shadow-sm disabled:opacity-70 shrink-0"
          >
            {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            <span className="hidden sm:inline">Upload</span>
          </button>
        </div>
      </header>

      {/* Document List */}
      <div className="space-y-3">
        {filteredDocs.length === 0 ? (
          <div className="py-12 bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-[14px] flex flex-col items-center justify-center text-center text-gray-500 dark:text-[#94A3B8]">
            <FileText className="w-12 h-12 mb-4 text-gray-300 dark:text-[#1B3048]" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-[#F8FAFC]">No documents yet</h3>
            <p className="text-[13px] mt-1 max-w-sm">Upload your first PDF or text document to start studying and generating quizzes.</p>
          </div>
        ) : (
          filteredDocs.map((doc) => (
            <div 
              key={doc.id} 
              className="group flex flex-col sm:flex-row sm:items-center justify-between p-3.5 md:p-4 bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-[14px] shadow-sm hover:border-gray-300 dark:hover:border-[#3B82F6]/50 transition-colors gap-4"
            >
              <div className="flex items-center space-x-3.5 md:space-x-4 min-w-0">
                <div className={`p-2.5 bg-gray-50 dark:bg-[#101F33] rounded-[10px] shrink-0 text-blue-500`}>
                  <FileText className="w-5 h-5 md:w-6 md:h-6" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[13px] md:text-[14px] font-semibold text-gray-900 dark:text-[#F8FAFC] truncate">
                    {doc.filename || `Document ${doc.id}`}
                  </h3>
                  <p className="text-[11px] md:text-[12px] text-gray-500 dark:text-[#94A3B8] mt-0.5">
                    {doc.file_type || 'PDF'} • {formatSize(doc.size)} • Uploaded {new Date(doc.uploaded_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2 sm:justify-end shrink-0 pl-14 sm:pl-0">
                <button 
                  onClick={() => handleAsk(doc.id)}
                  className="flex items-center space-x-1.5 bg-blue-50 hover:bg-blue-100 dark:bg-[#2563EB]/10 dark:hover:bg-[#2563EB]/20 text-blue-600 dark:text-[#3B82F6] px-3.5 py-1.5 rounded-lg text-[12px] font-semibold transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Ask</span>
                </button>
                <div className="relative group/menu">
                  <button className="p-1.5 text-gray-400 dark:text-[#64748B] hover:text-gray-900 dark:hover:text-[#F8FAFC] hover:bg-gray-100 dark:hover:bg-[#101F33] rounded-lg transition-colors">
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                  <div className="absolute right-0 top-full mt-1 w-32 bg-white dark:bg-[#101F33] border border-gray-200 dark:border-[#1B3048] rounded-xl shadow-lg opacity-0 invisible group-hover/menu:opacity-100 group-hover/menu:visible transition-all z-10">
                    <button 
                      onClick={() => handleDelete(doc.id)}
                      className="w-full text-left px-3 py-2 text-[12px] font-medium text-red-600 dark:text-[#EF4444] hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl flex items-center"
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
