import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Sparkles, MessageSquare, RefreshCw, Trash2, BookOpen, UserCircle2, Lightbulb } from 'lucide-react';
import { Story } from '../types';
import { chatWithAI } from '../services/geminiService';

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

interface AIChatProps {
  story: Story;
  chatHistory: Message[];
  setChatHistory: (history: Message[]) => void;
}

const AIChat: React.FC<AIChatProps> = ({ story, chatHistory, setChatHistory }) => {
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const handleSend = async (customMessage?: string) => {
    const textToSend = customMessage || input.trim();
    if (!textToSend || isSending) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: textToSend,
      timestamp: Date.now(),
    };

    const newHistory = [...chatHistory, userMsg];
    setChatHistory(newHistory);
    setInput('');
    setIsSending(true);

    try {
      const response = await chatWithAI(story, chatHistory, textToSend);
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: response,
        timestamp: Date.now(),
      };
      setChatHistory([...newHistory, aiMsg]);
    } catch (err) {
      console.error(err);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: 'Xin lỗi, tôi gặp chút trục trặc khi kết nối với bộ não AI. Vui lòng thử lại sau!',
        timestamp: Date.now(),
      };
      setChatHistory([...newHistory, errorMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const clearHistory = () => {
    if (window.confirm('Xác nhận xóa lịch sử trò chuyện?')) {
      setChatHistory([]);
    }
  };

  const suggestions = [
    { text: 'Gợi ý tình tiết mới cho chương tiếp theo', icon: <Sparkles className="w-4 h-4" /> },
    { text: 'Phân tích tính cách nhân vật chính', icon: <UserCircle2 className="w-4 h-4" /> },
    { text: 'Tạo một cú twist bất ngờ tại thời điểm này', icon: <Lightbulb className="w-4 h-4" /> },
    { text: 'Đề xuất mâu thuẫn mới giữa các nhân vật', icon: <MessageSquare className="w-4 h-4" /> },
  ];

  return (
    <div className="h-full flex flex-col bg-zinc-950 font-sans">
      {/* Header */}
      <div className="p-6 border-b border-zinc-900 bg-zinc-950/50 backdrop-blur-md flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600/20 rounded-xl flex items-center justify-center border border-indigo-500/30">
            <Sparkles className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-zinc-100 tracking-tight">Ngài Thư Lại</h2>
            <p className="text-xs text-zinc-500 font-medium">Cố vấn văn học của bạn</p>
          </div>
        </div>
        <button 
          onClick={clearHistory}
          className="p-2 hover:bg-red-500/10 text-zinc-500 hover:text-red-400 rounded-lg transition-colors"
          title="Xóa lịch sử"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth"
      >
        <AnimatePresence initial={false}>
          {chatHistory.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="h-full flex flex-col items-center justify-center space-y-8 py-12"
            >
              <div className="text-center space-y-3">
                <div className="w-20 h-20 bg-indigo-600/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageSquare className="w-10 h-10 text-indigo-500/50" />
                </div>
                <h3 className="text-xl font-bold text-zinc-200">Chào bạn, hôm nay chúng ta sẽ bàn gì về "{story.id}"?</h3>
                <p className="text-sm text-zinc-500 max-w-sm mx-auto">
                  Bạn có thể hỏi tôi bất cứ điều gì về cốt truyện, nhân vật hoặc nhờ tôi gợi ý những tình tiết mới.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
                {suggestions.map((s, i) => (
                  <motion.button
                    key={i}
                    whileHover={{ scale: 1.02, backgroundColor: 'rgba(39, 39, 42, 0.5)' }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSend(s.text)}
                    className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl text-left hover:border-indigo-500/50 transition-all flex items-start gap-4"
                  >
                    <div className="mt-0.5 text-indigo-400">{s.icon}</div>
                    <span className="text-sm text-zinc-300 font-medium">{s.text}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : (
            chatHistory.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center border ${
                    msg.role === 'user' 
                      ? 'bg-zinc-800 border-zinc-700 text-zinc-400' 
                      : 'bg-indigo-600/20 border-indigo-500/30 text-indigo-400'
                  }`}>
                    {msg.role === 'user' ? <UserCircle2 className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
                  </div>
                  <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-indigo-600 text-white shadow-lg' 
                      : 'bg-zinc-900 border border-zinc-800 text-zinc-300 whitespace-pre-wrap'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              </motion.div>
            ))
          )}
          {isSending && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="flex gap-3 items-center ml-11 p-3 bg-zinc-900/50 rounded-2xl border border-zinc-800">
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 bg-zinc-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 bg-zinc-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 bg-zinc-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Ngài Thư Lại đang suy nghĩ...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Input */}
      <div className="p-6 bg-zinc-950 border-t border-zinc-900">
        <div className="max-w-4xl mx-auto flex gap-3 p-1.5 bg-zinc-900 rounded-3xl border border-zinc-800 focus-within:border-indigo-500/50 transition-all shadow-xl">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Đặt câu hỏi về cốt truyện, nhân vật..."
            className="flex-1 bg-transparent px-5 py-3 outline-none text-zinc-200 placeholder:text-zinc-600 text-sm"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isSending}
            className={`p-3 rounded-2xl transition-all ${
              !input.trim() || isSending 
                ? 'text-zinc-600 opacity-50 cursor-not-allowed' 
                : 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
            }`}
          >
            {isSending ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </div>
        <p className="text-center mt-3 text-[10px] text-zinc-600 leading-tight">
          AI có thể nhầm lẫn. Luôn kiểm tra tính nhất quán với cốt truyện chính của bạn.
        </p>
      </div>
    </div>
  );
};

export default AIChat;
