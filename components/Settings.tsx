
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { signInWithGoogle, logout } from '../lib/firebase';
import { LogIn, LogOut, Key, Save, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

const Settings: React.FC = () => {
  const { user, settings, updateSettings, loading } = useAuth();
  const [apiKey, setApiKey] = useState(settings?.geminiApiKey || '');
  const [isSaving, setIsSaving] = useState(false);
  const [showStatus, setShowStatus] = useState<'success' | 'error' | null>(null);

  const handleSave = async () => {
    setIsSaving(true);
    setShowStatus(null);
    try {
      await updateSettings({ geminiApiKey: apiKey });
      setShowStatus('success');
      setTimeout(() => setShowStatus(null), 3000);
    } catch (err) {
      console.error(err);
      setShowStatus('error');
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-8 space-y-8 h-full overflow-y-auto">
      <header>
        <h1 className="text-3xl font-bold text-white mb-2">Cài đặt</h1>
        <p className="text-zinc-400">Quản lý tài khoản và cấu hình AI của bạn</p>
      </header>

      <section className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {user ? (
              <img src={user.photoURL || ''} alt="" className="w-12 h-12 rounded-full border-2 border-blue-500/30" />
            ) : (
              <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center border-2 border-zinc-700">
                <LogIn className="text-zinc-500" />
              </div>
            )}
            <div>
              <h3 className="font-bold text-white">{user ? user.displayName : 'Chưa đăng nhập'}</h3>
              <p className="text-xs text-zinc-500">{user ? user.email : 'Đăng nhập để đồng bộ dữ liệu và dùng API riêng'}</p>
            </div>
          </div>
          
          {user ? (
            <button 
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-red-950/20 text-zinc-400 hover:text-red-400 rounded-xl text-sm font-bold transition"
            >
              <LogOut size={16} />
              Đăng xuất
            </button>
          ) : (
            <button 
              onClick={signInWithGoogle}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold transition"
            >
              <LogIn size={16} />
              Đăng nhập Google
            </button>
          )}
        </div>
      </section>

      {user && (
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 space-y-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-600/10 rounded-xl flex items-center justify-center text-blue-500">
              <Key size={20} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Google Gemini API Key</h3>
              <p className="text-xs text-zinc-500">Dùng mã riêng của bạn để tránh giới hạn chung</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <input 
                type="password"
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                placeholder="Nhập API Key của bạn tại đây..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-6 py-4 outline-none focus:border-blue-500 transition text-zinc-200 placeholder:text-zinc-700"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                {showStatus === 'success' && <CheckCircle2 className="text-green-500" size={20} />}
                {showStatus === 'error' && <AlertCircle className="text-red-500" size={20} />}
              </div>
            </div>

            <p className="text-[10px] text-zinc-500 leading-relaxed px-2">
              Lưu ý: API Key của bạn được lưu trữ an toàn trên Firebase. Chúng tôi chỉ sử dụng mã này để thực hiện các yêu cầu sinh văn bản từ Google Gemini cho truyện của chính bạn.
            </p>

            <button 
              onClick={handleSave}
              disabled={isSaving || apiKey === settings?.geminiApiKey}
              className={`w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold transition ${isSaving || apiKey === settings?.geminiApiKey ? 'bg-zinc-800 text-zinc-500' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20'}`}
            >
              {isSaving ? <div className="w-5 h-5 border-2 border-zinc-500 border-t-transparent rounded-full animate-spin" /> : <Save size={20} />}
              Lưu cấu hình
            </button>
          </div>

          <div className="pt-6 border-t border-zinc-800/50">
            <div className="flex items-start gap-3 p-4 bg-zinc-800/30 rounded-2xl border border-zinc-700/30">
              <ShieldCheck className="text-blue-400 mt-1 flex-shrink-0" size={18} />
              <div>
                <h4 className="text-sm font-bold text-zinc-200">Bảo mật API Key</h4>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Chúng tôi khuyến nghị bạn nên tạo API Key riêng tại <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">Google AI Studio</a>. Khi có API Key này, hệ thống sẽ ưu tiên dùng tài nguyên của bạn, giúp quá trình sáng tác mượt mà và không bị gián đoạn.
                </p>
              </div>
            </div>
          </div>
        </motion.section>
      )}
    </div>
  );
};

export default Settings;
