
import React, { useState, useEffect } from 'react';
import { Story, Chapter } from '../types';

interface ChapterViewProps {
  story: Story;
  isGenerating: boolean;
  onGenerate: () => void;
  onDeleteChapter: (id: string) => void;
  onUpdateChapter: (id: string, updates: Partial<Chapter>) => void;
  autoAdvance: boolean;
  setAutoAdvance: (val: boolean) => void;
  error: string | null;
}

const ChapterView: React.FC<ChapterViewProps> = ({
  story,
  isGenerating,
  onGenerate,
  onDeleteChapter,
  onUpdateChapter,
  autoAdvance,
  setAutoAdvance,
  error
}) => {
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [localSuggestion, setLocalSuggestion] = useState('');

  useEffect(() => {
    if (story.chapters && story.chapters.length > 0) {
      const latestId = story.chapters[story.chapters.length - 1].id;
      setActiveChapterId(latestId);
      
      if (autoAdvance) {
        setTimeout(() => {
          const el = document.getElementById(`chapter-${latestId}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 300);
      }
    }
  }, [story.chapters?.length, autoAdvance]);

  const toggleChapter = (id: string) => {
    setActiveChapterId(activeChapterId === id ? null : id);
    if (editingChapterId === id) {
      setEditingChapterId(null);
    }
  };

  const startEditing = (e: React.MouseEvent, chapter: Chapter) => {
    e.stopPropagation();
    setEditingChapterId(chapter.id);
    setEditContent(chapter.content);
    setActiveChapterId(chapter.id);
  };

  const saveEdit = (id: string) => {
    onUpdateChapter(id, { content: editContent });
    setEditingChapterId(null);
  };

  const cancelEdit = () => {
    setEditingChapterId(null);
  };

  const handleManualGenerate = () => {
    onGenerate();
  };

  const downloadChapter = (e: React.MouseEvent | null, chapter: Chapter) => {
    if (e) e.stopPropagation();
    const content = `CHƯƠNG ${chapter.number}: ${chapter.title}\n\n${chapter.content}`;
    // Sanitize filename: remove special chars, replace spaces with underscores
    const sanitizedTitle = chapter.title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w\s]/gi, '').replace(/\s+/g, '_');
    const fileName = `Chuong_${chapter.number}_${sanitizedTitle || 'chapter'}.txt`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteChapter = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    onDeleteChapter(id);
  };

  if (!story.chapters || story.chapters.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-10 text-center space-y-6 bg-zinc-950">
        <div className="w-24 h-24 bg-blue-600/10 rounded-full flex items-center justify-center animate-pulse">
           <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
           </svg>
        </div>
        <div>
          <h1 className="text-4xl font-bold text-zinc-100 mb-4">Khởi tạo Thiên Thư</h1>
          <p className="text-zinc-500 max-w-md mx-auto leading-relaxed">
            Mã truyện <span className="text-blue-400 font-mono">"{story.id}"</span> hiện đang trống. 
            Hãy thiết lập các trụ cột và nhấn nút bên dưới để AI viết chương đầu tiên.
          </p>
        </div>
        <button 
          onClick={handleManualGenerate} 
          disabled={isGenerating} 
          className={`px-10 py-4 rounded-full font-bold text-xl shadow-2xl transition-all flex items-center gap-3 transform hover:scale-105 active:scale-95 ${isGenerating ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' : 'bg-zinc-100 text-zinc-950 hover:bg-white'}`}
        >
          {isGenerating ? <><div className="w-6 h-6 border-3 border-zinc-500 border-t-transparent rounded-full animate-spin" />Đang soạn thảo...</> : 'Bắt đầu viết Chương 1'}
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-zinc-950">
      {/* CONTROL BAR CHUYÊN NGHIỆP */}
      <div className="p-4 border-b border-zinc-800 bg-zinc-900/40 backdrop-blur-xl sticky top-0 z-30 flex flex-col gap-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-bold text-zinc-200 truncate max-w-[200px]">{story.id}</h2>
            <div className="h-4 w-px bg-zinc-800"></div>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={handleManualGenerate} 
              disabled={isGenerating} 
              className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-bold text-sm transition-all shadow-lg transform active:scale-95 ${isGenerating ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-500 shadow-blue-900/20'}`}
            >
              {isGenerating ? (
                <><div className="w-4 h-4 border-2 border-zinc-500 border-t-transparent rounded-full animate-spin" />Đang xử lý...</>
              ) : (
                <><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>Viết Chương {(story.chapters?.length || 0) + 1}</>
              )}
            </button>
          </div>
        </div>

        {/* Ô RA LỆNH NHANH */}
        <div className="flex gap-2">
           <div className="relative flex-1">
             <input 
               type="text" 
               placeholder="Ra lệnh nhanh cho chương tiếp theo (VD: 'Chương này nhân vật chính gặp nguy hiểm', 'Thêm cảnh hành động'...)"
               className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-sm text-zinc-300 focus:border-blue-500 outline-none transition-all pl-10"
               value={localSuggestion}
               onChange={(e) => setLocalSuggestion(e.target.value)}
               onKeyDown={(e) => e.key === 'Enter' && handleManualGenerate()}
             />
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-zinc-600 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
             </svg>
           </div>
           {localSuggestion && (
             <button 
               onClick={() => setLocalSuggestion('')}
               className="px-3 text-zinc-500 hover:text-zinc-300"
             >
               Xóa lệnh
             </button>
           )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 lg:p-10 space-y-10 custom-scroll">
        {error && (
          <div className="max-w-3xl mx-auto bg-red-950/20 border border-red-900/50 text-red-400 p-4 rounded-xl text-sm flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
              <span>Lỗi hệ thống: {error}</span>
            </div>
            <button onClick={() => window.location.reload()} className="bg-red-900/40 px-3 py-1 rounded-lg font-bold hover:bg-red-900/60 transition">Tải lại trang</button>
          </div>
        )}

        <div className="max-w-3xl mx-auto space-y-12 pb-48">
          {(story.chapters || []).slice().reverse().map((chapter, index) => {
            const isOpen = activeChapterId === chapter.id;
            return (
              <div 
                key={chapter.id} 
                id={`chapter-${chapter.id}`}
                className={`group border rounded-2xl overflow-hidden transition-all duration-500 ${isOpen ? 'border-zinc-700 bg-zinc-900/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)]' : 'border-zinc-800/50 bg-transparent hover:border-zinc-800'}`}
              >
                <div className={`flex items-center transition-colors ${isOpen ? 'bg-zinc-900/50' : 'bg-transparent'} pr-4`}>
                  <button onClick={() => toggleChapter(chapter.id)} className="flex-1 text-left p-6 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-blue-500 font-mono text-[10px] font-bold uppercase tracking-[0.2em]">Chương {chapter.number}</span>
                        <span className="w-1 h-1 bg-zinc-700 rounded-full"></span>
                        <span className="text-zinc-600 text-[10px] font-medium">{new Date(chapter.createdAt).toLocaleTimeString()}</span>
                      </div>
                      <h2 className={`text-2xl font-bold transition-all duration-300 ${isOpen ? 'text-zinc-100 tracking-tight' : 'text-zinc-500 group-hover:text-zinc-300'}`}>{chapter.title}</h2>
                    </div>
                    <div className={`w-8 h-8 rounded-full border border-zinc-800 flex items-center justify-center transition-all ${isOpen ? 'rotate-180 bg-zinc-800 text-white' : 'text-zinc-600 group-hover:text-zinc-400 group-hover:border-zinc-700'}`}>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </div>
                  </button>
                  <div className="flex items-center gap-1.5 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={(e) => startEditing(e, chapter)} 
                      className="p-2.5 text-zinc-500 hover:text-amber-400 hover:bg-amber-500/10 transition rounded-xl" 
                      title="Chỉnh sửa"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button 
                      onClick={(e) => downloadChapter(e, chapter)} 
                      className="p-2.5 text-zinc-500 hover:text-blue-400 hover:bg-blue-500/10 transition rounded-xl" 
                      title="Tải về"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0L8 8m4-4v12" />
                      </svg>
                    </button>
                    <button 
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onDeleteChapter(chapter.id);
                      }} 
                      className="p-2.5 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition rounded-xl active:scale-90" 
                      title="Xóa chương"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
                {isOpen && (
                  <div className="px-8 pb-10 border-t border-zinc-800/50 bg-zinc-900/20">
                    {editingChapterId === chapter.id ? (
                      <div className="py-8 space-y-4">
                        <textarea
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-700 rounded-xl p-6 text-xl leading-[2] text-zinc-100 serif min-h-[400px] outline-none focus:border-blue-500 transition-all shadow-inner"
                        />
                        <div className="flex justify-end gap-3 pb-4">
                          <button 
                            onClick={cancelEdit}
                            className="px-6 py-2 rounded-full font-bold text-sm text-zinc-500 hover:text-zinc-300 transition"
                          >
                            Hủy bỏ
                          </button>
                          <button 
                            onClick={() => saveEdit(chapter.id)}
                            className="px-8 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-bold text-sm transition shadow-lg shadow-blue-900/20"
                          >
                            Lưu thay đổi
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="serif text-xl leading-[2] text-zinc-300 whitespace-pre-wrap py-10 selection:bg-blue-600 selection:text-white drop-shadow-sm">
                        {chapter.content}
                      </div>
                    )}
                    <div className="flex justify-center border-t border-zinc-800/30 pt-8">
                      <div className="flex items-center gap-4 text-zinc-600 italic text-sm">
                         <span>Hết chương {chapter.number}</span>
                         <span className="w-1.5 h-1.5 bg-zinc-800 rounded-full"></span>
                         <span>~{chapter.content?.length || 0} ký tự</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ChapterView;
