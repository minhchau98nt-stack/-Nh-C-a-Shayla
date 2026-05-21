
import React, { useState, useEffect, useCallback } from 'react';
import { Story, Chapter } from './types';
import Sidebar from './components/Sidebar';
import ChapterView from './components/ChapterView';
import CharacterDashboard from './components/CharacterDashboard';
import WorldDashboard from './components/WorldDashboard';
import AIChat from './components/AIChat';
import SettingsView from './components/Settings';
import { generateChapter } from './services/geminiService';
import { useAuth } from './contexts/AuthContext';
import { Book, Users, Sparkles, BookOpen, Settings, MessageSquare } from 'lucide-react';

const DEFAULT_STORY_ID = 'truyen-cua-toi-001';

// Hàm tạo ID an toàn hơn
const generateId = () => {
  try {
    return crypto.randomUUID();
  } catch (e) {
    return Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
  }
};

const App: React.FC = () => {
  const { user, settings } = useAuth();
  // --- State ---
  const [storyId, setStoryId] = useState(() => {
    return localStorage.getItem('thien-thu-ky-active-id') || DEFAULT_STORY_ID;
  });

  const [story, setStory] = useState<Story>(() => {
    const saved = localStorage.getItem(`thien-thu-ky-story-${storyId}`);
    const emptyWorld = { name: '', type: '', scale: '', era: '', rules: [], description: '', locations: [], events: [], items: [] };
    
    if (saved) {
      const parsed = JSON.parse(saved);
      
      // Ensure pillars exist
      if (!parsed.pillars) {
        parsed.pillars = { world: emptyWorld, characters: [], relationships: [], system: '', mainPlot: '' };
      }

      // Migration: Characters
      if (!parsed.pillars.characters) {
        parsed.pillars.characters = [];
      }
      // Migration: World
      if (!parsed.pillars.world) {
        parsed.pillars.world = emptyWorld;
      } else if (typeof parsed.pillars.world === 'string') {
        const oldWorld = parsed.pillars.world;
        parsed.pillars.world = { ...emptyWorld, description: oldWorld };
      } else {
        if (!parsed.pillars.world.rules) parsed.pillars.world.rules = [];
        if (!parsed.pillars.world.locations) parsed.pillars.world.locations = [];
        if (!parsed.pillars.world.events) parsed.pillars.world.events = [];
        if (!parsed.pillars.world.items) parsed.pillars.world.items = [];
      }
      // Migration: Relationships
      if (!parsed.pillars.relationships) {
        parsed.pillars.relationships = [];
      }
      // Migration: Chapters
      if (!parsed.chapters) {
        parsed.chapters = [];
      }
      return parsed;
    }
    return {
      id: storyId,
      title: 'Truyện Mới',
      pillars: { world: emptyWorld, characters: [], relationships: [], system: '', mainPlot: '' },
      style: '',
      readerFeedback: '',
      difficulty: 'Trung bình',
      isAdult: false,
      chapters: [],
      suggestions: ''
    };
  });

  const [undoStack, setUndoStack] = useState<Story | null>(null);
  const [currentView, setCurrentView] = useState<'writing' | 'characters' | 'world' | 'settings' | 'chat'>('writing');
  const [chatHistory, setChatHistory] = useState<any[]>(() => {
    const saved = localStorage.getItem(`chat_${storyId}`);
    return saved ? JSON.parse(saved) : [];
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // --- Resizable Sidebar State ---
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    return parseInt(localStorage.getItem('thien-thu-ky-sidebar-width') || '384');
  });
  const [isResizing, setIsResizing] = useState(false);

  const startResizing = useCallback(() => {
    setIsResizing(true);
  }, []);

  const stopResizing = useCallback(() => {
    setIsResizing(false);
  }, []);

  const resize = useCallback(
    (mouseMoveEvent: MouseEvent) => {
      if (isResizing) {
        // Nav bar is w-16 (64px)
        const newWidth = mouseMoveEvent.clientX - 64;
        if (newWidth > 240 && newWidth < 800) {
          setSidebarWidth(newWidth);
        }
      }
    },
    [isResizing]
  );

  useEffect(() => {
    if (isResizing) {
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      window.addEventListener('mousemove', resize);
      window.addEventListener('mouseup', stopResizing);
    } else {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    }
    return () => {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizing, resize, stopResizing]);

  useEffect(() => {
    localStorage.setItem('thien-thu-ky-sidebar-width', sidebarWidth.toString());
  }, [sidebarWidth]);

  // --- Persistence ---
  useEffect(() => {
    localStorage.setItem(`thien-thu-ky-story-${story.id}`, JSON.stringify(story));
    localStorage.setItem('thien-thu-ky-active-id', story.id);
  }, [story]);

  // --- Handlers ---
  const saveForUndo = useCallback(() => {
    setUndoStack(JSON.parse(JSON.stringify(story)));
  }, [story]);

  const undoStory = useCallback(() => {
    if (undoStack) {
      setStory(undoStack);
      setUndoStack(null);
    }
  }, [undoStack]);

  const updateStory = useCallback((updates: Partial<Story>) => {
    setStory(prev => {
      const newState = { ...prev, ...updates };
      if (updates.pillars) {
        newState.pillars = { ...(prev.pillars || {}), ...updates.pillars };
      }
      return newState;
    });
  }, []);

  const handleLoadStory = useCallback((id: string) => {
    const saved = localStorage.getItem(`thien-thu-ky-story-${id}`);
    const emptyWorld = { name: '', type: '', scale: '', era: '', rules: [], description: '', locations: [], events: [], items: [] };
    
    if (saved) {
      const parsed = JSON.parse(saved);
      
      // Ensure pillars exist
      if (!parsed.pillars) {
        parsed.pillars = { world: emptyWorld, characters: [], relationships: [], system: '', mainPlot: '' };
      }

      if (!parsed.pillars.characters) {
        parsed.pillars.characters = [];
      }
      if (!parsed.pillars.world) {
        parsed.pillars.world = emptyWorld;
      } else if (typeof parsed.pillars.world === 'string') {
        const oldWorld = parsed.pillars.world;
        parsed.pillars.world = { ...emptyWorld, description: oldWorld };
      } else {
        if (!parsed.pillars.world.rules) parsed.pillars.world.rules = [];
        if (!parsed.pillars.world.locations) parsed.pillars.world.locations = [];
        if (!parsed.pillars.world.events) parsed.pillars.world.events = [];
        if (!parsed.pillars.world.items) parsed.pillars.world.items = [];
      }
      // Migration: Relationships
      if (!parsed.pillars.relationships) {
        parsed.pillars.relationships = [];
      }
      // Migration: Chapters
      if (!parsed.chapters) {
        parsed.chapters = [];
      }
      setStory(parsed);
      setStoryId(id);
    } else {
      if (window.confirm(`Mã truyện "${id}" không tồn tại. Tạo truyện mới với mã này?`)) {
        const newStory: Story = {
          id,
          title: 'Truyện Mới',
          pillars: { world: emptyWorld, characters: [], relationships: [], system: '', mainPlot: '' },
          style: '',
          readerFeedback: '',
          difficulty: 'Trung bình',
          isAdult: false,
          chapters: [],
          suggestions: ''
        };
        setStory(newStory);
        setStoryId(id);
      }
    }
  }, []);

  const handleGenerate = useCallback(async () => {
    if (isGenerating) return;
    setError(null);
    setIsGenerating(true);

    try {
      // Tính toán số thứ tự chương dựa trên độ dài hiện tại của mảng chapters
      const nextNum = story.chapters.length + 1;
      const newChapterData = await generateChapter(story, nextNum, settings?.geminiApiKey);
      
      const newChapter: Chapter = {
        id: generateId(),
        number: nextNum,
        title: newChapterData.title,
        content: newChapterData.content,
        createdAt: Date.now()
      };

      setStory(prev => ({
        ...prev,
        chapters: [...prev.chapters, newChapter]
      }));
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Lỗi không xác định khi kết nối với AI');
    } finally {
      setIsGenerating(false);
    }
  }, [story, isGenerating]); // Loại bỏ autoGenerate khỏi dependencies ở đây để tránh re-run không cần thiết

  const handleDeleteChapter = useCallback((chapterId: string) => {
    if (!window.confirm('Xác nhận xóa chương này?')) return;
    saveForUndo();
    setStory(prev => {
      const filteredChapters = prev.chapters.filter(c => c.id !== chapterId);
      // Đánh lại số thứ tự sau khi xóa để đảm bảo tính liên tục
      const reindexedChapters = filteredChapters.map((c, index) => ({
        ...c,
        number: index + 1
      }));
      return {
        ...prev,
        chapters: reindexedChapters
      };
    });
  }, [saveForUndo]);

  const handleResetStory = useCallback(() => {
    if (!window.confirm('CẢNH BÁO: Xóa TOÀN BỘ truyện và các thiết lập? Hành động này không thể hoàn tác.')) return;
    
    // Clear storage for this specific story
    localStorage.removeItem(`thien-thu-ky-story-${story.id}`);
    
    saveForUndo();
    const emptyWorld = { name: '', type: '', scale: '', era: '', rules: [], description: '', locations: [], events: [], items: [] };
    setStory({
      id: storyId,
      title: 'Truyện Mới',
      pillars: { world: emptyWorld, characters: [], relationships: [], system: '', mainPlot: '' },
      style: '',
      readerFeedback: '',
      difficulty: 'Trung bình',
      isAdult: false,
      chapters: [],
      suggestions: ''
    });
  }, [storyId, story.id, saveForUndo]);

  // Auto-save chat history
  useEffect(() => {
    localStorage.setItem(`chat_${storyId}`, JSON.stringify(chatHistory));
  }, [chatHistory, storyId]);

  const handleUpdateChapter = useCallback((chapterId: string, updates: Partial<Chapter>) => {
    setStory(prev => ({
      ...prev,
      chapters: prev.chapters.map(c => c.id === chapterId ? { ...c, ...updates } : c)
    }));
  }, []);

  return (
    <div className="flex h-screen w-full bg-zinc-950 text-zinc-100 overflow-hidden">
      {/* Side Navigation Bar (Icons Only) */}
      <nav className="w-16 bg-zinc-900/50 border-r border-zinc-800 flex flex-col items-center py-6 gap-6 z-30">
        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-bold text-xl mb-4 shadow-lg shadow-blue-900/20">
          SF
        </div>
        
        <NavButton 
          active={currentView === 'writing'} 
          onClick={() => setCurrentView('writing')}
          icon={<Book size={20} />}
          label="Viết truyện"
        />
        
        <NavButton 
          active={currentView === 'characters'} 
          onClick={() => setCurrentView('characters')}
          icon={<Users size={20} />}
          label="Nhân vật"
        />

        <NavButton 
          active={currentView === 'world'} 
          onClick={() => setCurrentView('world')}
          icon={<Sparkles size={20} />}
          label="Thế giới"
        />

        <NavButton 
          active={currentView === 'chat'} 
          onClick={() => setCurrentView('chat')}
          icon={<MessageSquare size={20} />}
          label="Tư vấn AI"
        />

        <div className="mt-auto flex flex-col gap-4 pb-4">
          <NavButton 
            active={currentView === 'settings'} 
            onClick={() => setCurrentView('settings')}
            icon={<Settings size={20} />}
            label="Cài đặt"
          />
        </div>
      </nav>

      <aside 
        className="flex-shrink-0 shadow-2xl z-20 relative group"
        style={{ width: `${sidebarWidth}px` }}
      >
        <Sidebar 
          story={story} 
          updateStory={updateStory} 
          onLoadStory={handleLoadStory}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          onDeleteChapter={handleDeleteChapter}
          onResetStory={handleResetStory}
          undoStory={undoStory}
          hasUndo={undoStack !== null}
          saveForUndo={saveForUndo}
          currentView={currentView}
        />
        
        {/* Resize Handle */}
        <div 
          onMouseDown={startResizing}
          className={`absolute top-0 -right-1 w-2 h-full cursor-col-resize z-50 transition-all duration-200 ${isResizing ? 'bg-blue-600 opacity-100' : 'opacity-0 group-hover:opacity-100 hover:bg-blue-600/30'}`}
          title="Kéo để thay đổi kích thước"
        >
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-0.5 h-8 rounded-full bg-zinc-700 ${isResizing ? 'bg-white' : ''}`} />
        </div>
      </aside>

      <main className="flex-1 relative z-10">
        {currentView === 'writing' ? (
          <ChapterView 
            story={story} 
            isGenerating={isGenerating}
            onGenerate={handleGenerate}
            onDeleteChapter={handleDeleteChapter}
            onUpdateChapter={handleUpdateChapter}
            autoAdvance={autoAdvance}
            setAutoAdvance={setAutoAdvance}
            error={error}
          />
        ) : currentView === 'characters' ? (
          <CharacterDashboard 
            story={story} 
            updateStory={updateStory} 
          />
        ) : currentView === 'world' ? (
          <WorldDashboard 
            story={story} 
            updateStory={updateStory} 
          />
        ) : currentView === 'chat' ? (
          <AIChat 
            story={story} 
            chatHistory={chatHistory} 
            setChatHistory={setChatHistory} 
          />
        ) : (
          <SettingsView />
        )}
      </main>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`group relative p-3 rounded-xl transition-all duration-300 ${active ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/30' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800'}`}
  >
    {icon}
    <div className="absolute left-16 top-1/2 -translate-y-1/2 px-2 py-1 bg-zinc-800 text-white text-[10px] font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
      {label}
    </div>
  </button>
);

export default App;
