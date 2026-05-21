
import React, { useState, useEffect, useRef } from 'react';
import { Story, StoryTemplate } from '../types';
import { GENRE_TEMPLATES } from '../data/templates';
import { analyzeManuscript } from '../services/geminiService';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
  story: Story;
  updateStory: (updates: Partial<Story>) => void;
  onLoadStory: (id: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  onDeleteChapter: (id: string) => void;
  onResetStory: () => void;
  undoStory: () => void;
  hasUndo: boolean;
  saveForUndo: () => void;
  currentView: string;
}

const Sidebar: React.FC<SidebarProps> = ({
  story,
  updateStory,
  onLoadStory,
  onGenerate,
  isGenerating,
  onDeleteChapter,
  onResetStory,
  undoStory,
  hasUndo,
  saveForUndo
}) => {
  const [selectedGenre, setSelectedGenre] = useState<string>('');
  const [tempId, setTempId] = useState(story.id);
  const [showModal, setShowModal] = useState<'fill' | 'analyze' | null>(null);
  const [pendingData, setPendingData] = useState<any>(null);
  const [customTemplates, setCustomTemplates] = useState<StoryTemplate[]>([]);
  const [manuscriptText, setManuscriptText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showTOC, setShowTOC] = useState(true);
  const [recentStories, setRecentStories] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const list = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('thien-thu-ky-story-')) {
        list.push(key.replace('thien-thu-ky-story-', ''));
      }
    }
    setRecentStories(list);
  }, [story.id]);

  const handleDeleteSavedStory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm(`Xóa vĩnh viễn truyện "${id}" khỏi bộ nhớ trình duyệt?`)) return;
    localStorage.removeItem(`thien-thu-ky-story-${id}`);
    setRecentStories(prev => prev.filter(s => s !== id));
    if (id === story.id) {
      onResetStory();
    }
  };

  useEffect(() => {
    setTempId(story.id);
  }, [story.id]);

  useEffect(() => {
    const saved = localStorage.getItem(`templates_custom_${story.id}`);
    if (saved) setCustomTemplates(JSON.parse(saved));
  }, [story.id]);

  const updatePillar = (key: keyof Story['pillars'], value: string) => {
    updateStory({ pillars: { ...story.pillars, [key]: value } });
  };

  const handleSuggestClick = () => {
    if (!selectedGenre) return;
    let variants: StoryTemplate[] = [];
    if (selectedGenre.startsWith("Mẫu của tôi: ")) {
      const templateName = selectedGenre.replace("Mẫu của tôi: ", "");
      const found = customTemplates.find(t => t.name === templateName);
      if (found) variants = [found];
    } else {
      variants = GENRE_TEMPLATES[selectedGenre];
    }
    if (!variants || variants.length === 0) return;
    const variant = variants[Math.floor(Math.random() * variants.length)];
    setPendingData(variant);
    setShowModal('fill');
  };

  const applyData = (data: any, mode: 'overwrite' | 'append') => {
    saveForUndo();
    const updates: Partial<Story> = {
      difficulty: data.difficulty || story.difficulty,
      style: mode === 'overwrite' ? data.style : `${story.style}\n\n${data.style}`
    };

    const sourcePillars = data.pillars || data;
    if (mode === 'overwrite') {
      updates.pillars = {
        world: sourcePillars.world && typeof sourcePillars.world === 'object' 
          ? sourcePillars.world 
          : { name: '', type: '', scale: '', era: '', rules: [], description: sourcePillars.world || '', locations: [], events: [], items: [] },
        characters: sourcePillars.characters || [],
        relationships: sourcePillars.relationships || [],
        system: sourcePillars.system || '',
        mainPlot: sourcePillars.mainPlot || '',
      };
      if (data.chapters) {
        updates.chapters = data.chapters;
      }
    } else {
      // Append mode
      const newWorld = sourcePillars.world;
      const mergedWorld = { 
        ...story.pillars.world, 
        description: `${story.pillars.world.description}\n\n${typeof newWorld === 'string' ? newWorld : newWorld?.description || ''}`.trim()
      };

      updates.pillars = {
        world: mergedWorld,
        characters: [...story.pillars.characters, ...(sourcePillars.characters || [])],
        relationships: [...(story.pillars.relationships || []), ...(sourcePillars.relationships || [])],
        system: `${story.pillars.system}\n\n${sourcePillars.system || ''}`.trim(),
        mainPlot: `${story.pillars.mainPlot}\n\n${sourcePillars.mainPlot || ''}`.trim(),
      };
    }
    updateStory(updates);
    setShowModal(null);
    setPendingData(null);
  };

  const { settings } = useAuth();

  const handleStartAnalysis = async () => {
    if (!manuscriptText.trim()) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeManuscript(manuscriptText, settings?.geminiApiKey);
      setPendingData(result);
      setShowModal('fill');
    } catch (error) {
      alert("Lỗi khi phân tích bản thảo. Hãy thử lại với đoạn văn ngắn hơn.");
    } finally {
      setIsAnalyzing(false);
      setManuscriptText('');
    }
  };

  const scrollToChapter = (id: string) => {
    const element = document.getElementById(`chapter-${id}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const downloadFile = (content: string, fileName: string, contentType: string) => {
    const a = document.createElement("a");
    const file = new Blob([content], { type: contentType });
    a.href = URL.createObjectURL(file);
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleDownloadFullTXT = () => {
    const chars = story.pillars.characters || [];
    const charList = chars.map(c => `[${c.role.toUpperCase()}] ${c.name} - ${c.description}`).join('\n');
    let content = `TÊN TRUYỆN: ${story.id}\nTHẾ GIỚI: ${story.pillars.world?.name || 'Trống'}\nNHÂN VẬT:\n${charList}\nHỆ THỐNG: ${story.pillars.system}\nCỐT TRUYỆN: ${story.pillars.mainPlot}\nPHONG CÁCH: ${story.style}\nGÓP Ý NGƯỜI ĐỌC: ${story.readerFeedback}\n\n========================================\n\n`;
    (story.chapters || []).forEach(c => {
      content += `CHƯƠNG ${c.number}: ${c.title}\n\n${c.content}\n\n----------------------------------------\n\n`;
    });
    downloadFile(content, `${story.id}.txt`, 'text/plain');
  };

  return (
    <div className="h-full flex flex-col bg-zinc-900 border-r border-zinc-800 overflow-y-auto relative">
      <input type="file" ref={fileInputRef} onChange={(e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const imported = JSON.parse(event.target?.result as string);
            if (imported.id && imported.pillars) {
              saveForUndo();
              updateStory(imported);
              alert("Tải truyện thành công!");
            }
          } catch (err) { alert("Lỗi khi đọc file JSON."); }
        };
        reader.readAsText(file);
      }} className="hidden" accept=".json" />
      
      {showModal === 'fill' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl max-w-sm w-full p-6 shadow-2xl text-center">
            <h3 className="text-lg font-bold text-zinc-100 mb-2">Cập nhật thiết lập</h3>
            <p className="text-xs text-zinc-400 mb-6">Bạn muốn ghi đè các trụ cột hiện tại bằng dữ liệu mới hay ghép thêm vào cuối?</p>
            <div className="grid grid-cols-1 gap-3 mt-4">
              <button onClick={() => applyData(pendingData, 'overwrite')} className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-bold">Ghi đè hoàn toàn</button>
              <button onClick={() => applyData(pendingData, 'append')} className="w-full py-2 bg-zinc-800 text-zinc-200 rounded-lg text-sm font-bold">Ghép thêm vào cuối</button>
              <button onClick={() => setShowModal(null)} className="w-full py-2 text-zinc-500 text-sm">Hủy bỏ</button>
            </div>
          </div>
        </div>
      )}

      {showModal === 'analyze' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl max-w-2xl w-full p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-zinc-100 mb-2">Trích xuất từ bản thảo</h3>
            <textarea
              value={manuscriptText}
              onChange={(e) => setManuscriptText(e.target.value)}
              placeholder="Dán nội dung truyện tại đây..."
              className="w-full h-64 bg-zinc-950 border border-zinc-800 rounded p-4 text-sm text-zinc-300 resize-none outline-none focus:border-blue-500 mb-4"
              disabled={isAnalyzing}
            />
            <div className="flex justify-between items-center mb-4">
              <button 
                onClick={() => setManuscriptText('')}
                className="text-[10px] text-zinc-500 hover:text-red-400 transition"
              >
                Xóa văn bản
              </button>
              <div className="flex gap-3">
                <button onClick={() => setShowModal(null)} disabled={isAnalyzing} className="px-4 py-2 text-zinc-500 text-sm hover:text-zinc-300">Đóng</button>
                <button 
                  onClick={handleStartAnalysis} 
                  disabled={isAnalyzing || !manuscriptText.trim()} 
                  className={`px-6 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 ${isAnalyzing ? 'bg-zinc-800 text-zinc-500' : 'bg-blue-600 text-white hover:bg-blue-500'}`}
                >
                  {isAnalyzing ? <><div className="w-4 h-4 border-2 border-zinc-500 border-t-transparent rounded-full animate-spin" /> Đang trích xuất...</> : 'Bắt đầu trích xuất'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="p-4 border-b border-zinc-800 bg-zinc-900/50 sticky top-0 z-10 backdrop-blur-md">
        <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Mã Truyện (ID)</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={tempId}
            onChange={(e) => setTempId(e.target.value)}
            className="flex-1 bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
            placeholder="Mã truyện..."
          />
          <button onClick={() => onLoadStory(tempId)} className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 rounded text-xs font-bold text-zinc-200 transition">Tải</button>
          <button onClick={() => fileInputRef.current?.click()} className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded text-zinc-300 transition" title="Tải file JSON">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
          </button>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Recent Stories List */}
        {recentStories.length > 1 && (
          <div className="border border-zinc-800 rounded-lg overflow-hidden bg-zinc-950/20">
            <div className="p-3 bg-zinc-950/30 text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-800">
              Truyện đã lưu ({recentStories.length})
            </div>
            <div className="max-h-32 overflow-y-auto p-1">
              {recentStories.map(id => (
                <div key={id} className="flex items-center gap-1 group">
                  <button
                    onClick={() => onLoadStory(id)}
                    className={`flex-1 text-left px-3 py-1.5 text-[11px] transition rounded flex gap-2 truncate ${id === story.id ? 'bg-blue-600/10 text-blue-400' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'}`}
                  >
                    <span className="truncate">{id}</span>
                    {id === story.id && <span className="text-[9px] bg-blue-600 text-white px-1 rounded ml-auto">Đang mở</span>}
                  </button>
                  <button 
                    onClick={(e) => handleDeleteSavedStory(id, e)}
                    className="p-1.5 text-zinc-600 hover:text-red-500 transition-all rounded opacity-0 group-hover:opacity-100"
                    title="Xóa vĩnh viễn"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TOC Section */}
        {story.chapters && story.chapters.length > 0 && (
          <div className="border border-zinc-800 rounded-lg overflow-hidden shadow-sm">
            <button 
              onClick={() => setShowTOC(!showTOC)}
              className="w-full flex items-center justify-between p-3 bg-zinc-950/30 text-[10px] font-bold text-zinc-400 uppercase tracking-widest hover:bg-zinc-950/50 transition"
            >
              <span>Mục lục ({story.chapters.length})</span>
              <svg xmlns="http://www.w3.org/2000/svg" className={`h-3 w-3 transition-transform ${showTOC ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {showTOC && (
              <div className="max-h-48 overflow-y-auto bg-zinc-950/20 p-1 border-t border-zinc-800">
                {story.chapters.map(c => (
                  <div key={c.id} className="flex items-center gap-1 group">
                    <button
                      onClick={() => scrollToChapter(c.id)}
                      className="flex-1 text-left px-3 py-1.5 text-[11px] text-zinc-500 hover:text-blue-400 hover:bg-zinc-800/50 transition rounded flex gap-2 truncate"
                    >
                      <span className="font-mono text-zinc-700 shrink-0">#{c.number}</span>
                      <span className="truncate">{c.title}</span>
                    </button>
                    <button 
                      onClick={(e) => { 
                        e.preventDefault();
                        e.stopPropagation(); 
                        onDeleteChapter(c.id); 
                      }}
                      className="p-2 text-zinc-600 hover:text-red-500 transition-all rounded-lg hover:bg-red-500/10 active:scale-90"
                      title="Xóa chương"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Pillars Section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2">
              <span className="bg-blue-600 w-1 h-4 rounded-full"></span>
              0. Dữ Liệu Cốt Lõi (AI Ghi Nhớ)
            </h3>
            <button onClick={() => setShowModal('analyze')} className="text-[10px] bg-blue-900/30 text-blue-400 border border-blue-900/50 px-2 py-1 rounded hover:bg-blue-900/50 transition">Trích xuất</button>
          </div>
          
          <div className="bg-zinc-950/50 border border-zinc-800 rounded-lg p-3 mb-4 space-y-3">
            <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-tight">Gợi ý mẫu theo thể loại</label>
            <div className="flex gap-2">
              <select 
                value={selectedGenre} 
                onChange={(e) => setSelectedGenre(e.target.value)} 
                className="flex-1 bg-zinc-900 border border-zinc-800 rounded px-2 py-1.5 text-xs text-zinc-300 outline-none focus:border-blue-700 transition"
              >
                <option value="">Chọn thể loại...</option>
                <optgroup label="Hệ thống mẫu">
                  {Object.keys(GENRE_TEMPLATES).map(g => <option key={g} value={g}>{g}</option>)}
                </optgroup>
                {customTemplates.length > 0 && (
                  <optgroup label="Mẫu của tôi">
                    {customTemplates.map(t => <option key={t.name} value={`Mẫu của tôi: ${t.name}`}>{t.name}</option>)}
                  </optgroup>
                )}
              </select>
              <button 
                onClick={handleSuggestClick} 
                disabled={!selectedGenre} 
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white rounded text-xs font-bold transition shadow-lg shadow-blue-900/20"
              >
                Gợi ý
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-3 bg-zinc-950/30 border border-zinc-800 rounded-lg">
              <label className="text-[11px] text-zinc-500 font-semibold block mb-2 uppercase tracking-tighter">Thế Giới & Lore</label>
              <h4 className="text-xs font-bold text-zinc-300 mb-1">{story.pillars.world?.name || 'Chưa đặt tên'}</h4>
              <div className="flex flex-wrap gap-1 mb-2">
                <span className="text-[10px] bg-zinc-900 px-1.5 py-0.5 rounded text-indigo-400">{story.pillars.world?.type || 'N/A'}</span>
                <span className="text-[10px] bg-zinc-900 px-1.5 py-0.5 rounded text-zinc-500">{(story.pillars.world?.locations || []).length} địa điểm</span>
              </div>
              <p className="text-[10px] text-zinc-600 mb-2 italic">Quản lý bối cảnh & địa điểm tại tab "Thế giới".</p>
            </div>
            
            <div className="p-3 bg-zinc-950/30 border border-zinc-800 rounded-lg">
              <label className="text-[11px] text-zinc-500 font-semibold block mb-2 uppercase tracking-tighter">Nhân Vật ({(story.pillars.characters || []).length})</label>
              <div className="flex flex-wrap gap-1 mb-2">
                {(story.pillars.characters || []).slice(0, 5).map(c => (
                  <span key={c.id} className="text-[10px] bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400">{c.name}</span>
                ))}
                {(story.pillars.characters || []).length > 5 && <span className="text-[10px] text-zinc-600 italic">...</span>}
              </div>
              <p className="text-[10px] text-zinc-600 mb-2 italic">Quản lý nhân vật tại tab "Nhân vật" ở thanh điều hướng bên trái.</p>
            </div>
            <div><label className="text-[11px] text-zinc-500 font-semibold block mb-1 uppercase tracking-tighter">Hệ Thống / Kim Thủ Chỉ</label><textarea value={story.pillars.system} onChange={(e) => updatePillar('system', e.target.value)} rows={2} className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm text-zinc-300 resize-y min-h-[60px] outline-none focus:border-blue-900/50 transition" placeholder="Năng lực đặc biệt, hệ thống AI, bảo vật..."/></div>
            <div><label className="text-[11px] text-zinc-500 font-semibold block mb-1 uppercase tracking-tighter">Cốt Truyện Tổng Thể</label><textarea value={story.pillars.mainPlot} onChange={(e) => updatePillar('mainPlot', e.target.value)} rows={3} className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm text-zinc-300 resize-y min-h-[80px] outline-none focus:border-blue-900/50 transition" placeholder="Đích đến cuối cùng của bộ truyện..."/></div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-zinc-200 mb-3 flex items-center gap-2"><span className="bg-amber-600 w-1 h-4 rounded-full"></span>1. Phong Cách & Văn Phong</h3>
          <textarea value={story.style} onChange={(e) => updateStory({ style: e.target.value })} rows={2} className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm text-zinc-300 resize-y min-h-[60px] outline-none focus:border-amber-900/50 transition" placeholder="VD: Hài hước, bi tráng, lãnh khốc..."/>
        </div>

        <div>
          <h3 className="text-sm font-bold text-zinc-200 mb-3 flex items-center gap-2"><span className="bg-rose-600 w-1 h-4 rounded-full"></span>Góp Ý Người Đọc</h3>
          <textarea value={story.readerFeedback || ''} onChange={(e) => updateStory({ readerFeedback: e.target.value })} rows={2} className="w-full bg-zinc-950 border border-rose-900/30 rounded p-2 text-sm text-zinc-300 resize-y min-h-[60px] outline-none focus:border-rose-800/50 transition" placeholder="Cần chỉnh sửa gì so với các chương trước..."/>
        </div>

        <div>
          <h3 className="text-sm font-bold text-zinc-200 mb-3 flex items-center gap-2"><span className="bg-emerald-600 w-1 h-4 rounded-full"></span>2. Độ Khó & Giới Hạn</h3>
          <div className="grid grid-cols-2 gap-2">
            <select value={story.difficulty} onChange={(e) => updateStory({ difficulty: e.target.value as any })} className="bg-zinc-950 border border-zinc-800 rounded p-2 text-xs text-zinc-300 outline-none focus:border-emerald-900/50 transition">
              <option value="Dễ">Độ khó: Dễ</option>
              <option value="Trung bình">Độ khó: Trung bình</option>
              <option value="Khó">Độ khó: Khó</option>
            </select>
            <button 
              onClick={() => updateStory({ isAdult: !story.isAdult })}
              className={`text-[10px] font-bold px-2 py-1 rounded border transition ${story.isAdult ? 'bg-red-950/40 text-red-400 border-red-900/50 shadow-inner' : 'bg-zinc-800 text-zinc-500 border-zinc-700'}`}
            >
              18+: {story.isAdult ? 'BẬT' : 'TẮT'}
            </button>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-zinc-200 mb-3 flex items-center gap-2"><span className="bg-purple-600 w-1 h-4 rounded-full"></span>3. Định Hướng Chương Tiếp</h3>
          <textarea 
            value={story.suggestions} 
            onChange={(e) => updateStory({ suggestions: e.target.value })} 
            className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm text-zinc-300 resize-y outline-none focus:border-purple-900/50 transition" 
            style={{ height: '124px' }}
            placeholder="Sự kiện cụ thể sẽ xảy ra ở chương này..."
          />
        </div>

        <div className="pt-6 border-t border-zinc-800 space-y-4 pb-10">
          <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Lưu Trữ & Xuất Bản</h3>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={handleDownloadFullTXT} className="flex items-center justify-center gap-2 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded text-xs font-semibold transition border border-zinc-700/50">Tải .txt</button>
            <button onClick={() => downloadFile(JSON.stringify(story, null, 2), `${story.id}.json`, 'application/json')} className="flex items-center justify-center gap-2 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded text-xs font-semibold transition border border-zinc-700/50">Lưu .json</button>
          </div>
          <button 
            onClick={(e) => {
              e.preventDefault();
              onResetStory();
            }} 
            className="w-full py-3 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white border border-red-900/30 rounded-xl text-xs font-bold transition-all duration-300 shadow-lg active:scale-95"
          >
            Xóa Toàn Bộ Truyện (Reset)
          </button>
        </div>
      </div>
      <div className="mt-auto p-4 text-center text-zinc-600 text-[10px] bg-zinc-900 border-t border-zinc-800/50">Thiên Thư Ký v1.6 • AI Novel Engine</div>
    </div>
  );
};

export default Sidebar;
