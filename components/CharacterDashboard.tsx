
import React, { useState, useRef } from 'react';
import { Story, Character } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Users, UserPlus, Trash2, Edit3, Save, X, MessageSquare, Target, Zap, ShieldAlert, Sparkles, Link as LinkIcon, Plus, Upload, Loader2 } from 'lucide-react';
import { Relationship } from '../types';
import { extractCharacters } from '../services/geminiService';
import { useAuth } from '../contexts/AuthContext';

interface CharacterDashboardProps {
  story: Story;
  updateStory: (updates: Partial<Story>) => void;
}

const CharacterDashboard: React.FC<CharacterDashboardProps> = ({ story, updateStory }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editChar, setEditChar] = useState<Character | null>(null);

  const [showRelModal, setShowRelModal] = useState(false);
  const [newRel, setNewRel] = useState<Partial<Relationship>>({ sourceId: '', targetId: '', type: '', description: '' });
  const [isExtracting, setIsExtracting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateId = () => Math.random().toString(36).substring(2, 11);

  const { settings } = useAuth();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsExtracting(true);
    try {
      const text = await file.text();
      const extractedChars = await extractCharacters(text, settings?.geminiApiKey);
      if (extractedChars.length > 0) {
        const currentChars = story.pillars.characters || [];
        updateStory({
          pillars: {
            ...story.pillars,
            characters: [...currentChars, ...extractedChars]
          }
        });
        alert(`Đã trích xuất thành công ${extractedChars.length} nhân vật!`);
      } else {
        alert("Không tìm thấy thông tin nhân vật nào trong file.");
      }
    } catch (error) {
      console.error("Lỗi đọc file:", error);
      alert("Lỗi khi đọc file hoặc xử lý dữ liệu.");
    } finally {
      setIsExtracting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const addRelationship = () => {
    if (!newRel.sourceId || !newRel.targetId || !newRel.type) return;
    const rel: Relationship = {
      id: generateId(),
      sourceId: newRel.sourceId,
      targetId: newRel.targetId,
      type: newRel.type,
      description: newRel.description || ''
    };
    const currentRels = story.pillars.relationships || [];
    updateStory({
      pillars: {
        ...story.pillars,
        relationships: [...currentRels, rel]
      }
    });
    setNewRel({ sourceId: '', targetId: '', type: '', description: '' });
    setShowRelModal(false);
  };

  const deleteRelationship = (id: string) => {
    if (!window.confirm('Xóa mối quan hệ này?')) return;
    const currentRels = story.pillars.relationships || [];
    updateStory({
      pillars: {
        ...story.pillars,
        relationships: currentRels.filter(r => r.id !== id)
      }
    });
  };

  const addCharacter = () => {
    const newChar: Character = {
      id: generateId(),
      name: 'Nhân vật mới',
      role: 'Chính',
      age: '',
      gender: '',
      appearance: '',
      description: '',
      traits: [],
      history: '',
      notes: '',
    };
    const currentChars = story.pillars.characters || [];
    updateStory({
      pillars: {
        ...story.pillars,
        characters: [...currentChars, newChar]
      }
    });
    startEditing(newChar);
  };

  const startEditing = (char: Character) => {
    setEditingId(char.id);
    setEditChar({ ...char });
  };

  const saveEdit = () => {
    if (!editChar) return;
    const currentChars = story.pillars.characters || [];
    updateStory({
      pillars: {
        ...story.pillars,
        characters: currentChars.map(c => c.id === editChar.id ? editChar : c)
      }
    });
    setEditingId(null);
    setEditChar(null);
  };

  const deleteCharacter = (id: string) => {
    if (!window.confirm('Xóa nhân vật này?')) return;
    const currentChars = story.pillars.characters || [];
    const currentRels = story.pillars.relationships || [];
    
    updateStory({
      pillars: {
        ...story.pillars,
        characters: currentChars.filter(c => c.id !== id),
        relationships: currentRels.filter(r => r.sourceId !== id && r.targetId !== id)
      }
    });
  };

  const updateTraits = (val: string) => {
    if (!editChar) return;
    setEditChar({ ...editChar, traits: val.split(',').map(t => t.trim()).filter(t => t) });
  };

  const chars = story.pillars.characters || [];
  const mainChars = chars.filter(c => c.role.toLowerCase().includes('chính'));
  const sideChars = chars.filter(c => !c.role.toLowerCase().includes('chính'));

  return (
    <div className="h-full flex flex-col bg-zinc-950 text-zinc-100 p-8 overflow-y-auto">
      <div className="max-w-6xl mx-auto w-full space-y-8">
        <header className="flex items-center justify-between border-b border-zinc-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tighter flex items-center gap-3">
              <Users className="text-blue-500 w-8 h-8" />
              Thiết Kế Nhân Vật
            </h1>
            <p className="text-zinc-500 text-sm mt-1">Quản lý dàn diễn viên cho bộ truyện của bạn</p>
          </div>
          <div className="flex items-center gap-3">
            <input 
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".txt,.md,.doc,.docx"
              className="hidden"
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={isExtracting}
              className="flex items-center gap-2 px-6 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded-full font-bold transition active:scale-95 disabled:opacity-50"
            >
              {isExtracting ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
              {isExtracting ? 'Đang trích xuất...' : 'Tải lên sơ yếu'}
            </button>
            <button 
              onClick={addCharacter}
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-bold transition shadow-lg shadow-blue-900/20 active:scale-95"
            >
              <UserPlus size={18} />
              Thêm Nhân Vật
            </button>
          </div>
        </header>

        {/* Section: Main Characters */}
        <section className="space-y-4">
          <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-[0.2em] flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full" />
            Nhân Vật Nam - Nữ Chính
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {mainChars.map(char => (
                <CharacterCard 
                  key={char.id} 
                  char={char} 
                  onEdit={() => startEditing(char)} 
                  onDelete={() => deleteCharacter(char.id)} 
                />
              ))}
            </AnimatePresence>
            {mainChars.length === 0 && (
              <div className="col-span-full border-2 border-dashed border-zinc-900 rounded-2xl p-12 text-center text-zinc-600">
                Chưa có nhân vật chính nào.
              </div>
            )}
          </div>
        </section>

        {/* Section: Side Characters */}
        <section className="space-y-4 pt-4">
          <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-[0.2em] flex items-center gap-2">
            <div className="w-2 h-2 bg-zinc-600 rounded-full" />
            Dàn Nhân Vật Phụ & Phản Diện
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {sideChars.map(char => (
                <CharacterCard 
                  key={char.id} 
                  char={char} 
                  onEdit={() => startEditing(char)} 
                  onDelete={() => deleteCharacter(char.id)} 
                />
              ))}
            </AnimatePresence>
            {sideChars.length === 0 && (
              <div className="col-span-full border-2 border-dashed border-zinc-900 rounded-2xl p-12 text-center text-zinc-600">
                Chưa có nhân vật phụ nào.
              </div>
            )}
          </div>
        </section>

        {/* Section: Relationships */}
        <section className="space-y-4 pt-8">
          <header className="flex items-center justify-between border-b border-zinc-800 pb-4">
            <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <LinkIcon size={16} className="text-blue-500" />
              Quan Hệ Nhân Vật
            </h2>
            <button 
              onClick={() => setShowRelModal(true)}
              className="flex items-center gap-2 px-4 py-1.5 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 rounded-full text-xs font-bold transition border border-blue-600/20"
            >
              <Plus size={14} />
              Thêm quan hệ
            </button>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-20">
            {story.pillars.relationships && story.pillars.relationships.length > 0 ? (
              story.pillars.relationships.map(rel => (
                <RelationshipCard 
                  key={rel.id} 
                  rel={rel} 
                  characters={chars} 
                  onDelete={() => deleteRelationship(rel.id)} 
                />
              ))
            ) : (
              <div className="col-span-full border border-dashed border-zinc-900 rounded-2xl py-16 flex flex-col items-center justify-center text-zinc-600 bg-zinc-900/10">
                <LinkIcon size={48} className="mb-4 opacity-20" />
                <h3 className="text-lg font-bold text-zinc-400">Chưa có quan hệ</h3>
                <p className="text-sm text-zinc-500">Bấm "Thêm quan hệ" để tạo mối liên kết giữa các nhân vật</p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Relationship Modal */}
      <AnimatePresence>
        {showRelModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <LinkIcon size={20} className="text-blue-400" />
                  Thêm Quan Hệ Mới
                </h3>
                <button onClick={() => setShowRelModal(false)} className="text-zinc-500 hover:text-zinc-100 transition">
                  <X size={24} />
                </button>
              </div>

              <div className="p-8 space-y-6">
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-zinc-500">Nhân Vật 1</label>
                    <select 
                      value={newRel.sourceId}
                      onChange={e => setNewRel({...newRel, sourceId: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition text-zinc-100"
                    >
                      <option value="">Chọn nhân vật...</option>
                      {chars.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-zinc-500">Mối Quan Hệ</label>
                    <input 
                      value={newRel.type}
                      onChange={e => setNewRel({...newRel, type: e.target.value})}
                      placeholder="VD: Bạn thân, Kẻ thù, Người yêu..."
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-zinc-500">Nhân Vật 2</label>
                    <select 
                      value={newRel.targetId}
                      onChange={e => setNewRel({...newRel, targetId: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition text-zinc-100"
                    >
                      <option value="">Chọn nhân vật...</option>
                      {chars.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-zinc-500">Mô tả thêm</label>
                    <textarea 
                      value={newRel.description}
                      onChange={e => setNewRel({...newRel, description: e.target.value})}
                      rows={2}
                      placeholder="Chi tiết về mối quan hệ này..."
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition resize-none text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-zinc-800 bg-zinc-900/80 flex justify-end gap-3">
                <button 
                  onClick={() => setShowRelModal(false)}
                  className="px-6 py-2 text-zinc-400 hover:text-zinc-100 transition font-bold"
                >
                  Hủy
                </button>
                <button 
                  onClick={addRelationship}
                  disabled={!newRel.sourceId || !newRel.targetId || !newRel.type}
                  className="px-10 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-full font-bold transition flex items-center gap-2 shadow-xl shadow-blue-900/30"
                >
                  <Plus size={18} />
                  Tạo Quan Hệ
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {editingId && editChar && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Edit3 size={20} className="text-blue-400" />
                  Chỉnh Sửa Nhân Vật
                </h3>
                <button onClick={() => setEditingId(null)} className="text-zinc-500 hover:text-zinc-100 transition">
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-zinc-500">Tên Nhân Vật</label>
                    <input 
                      value={editChar.name} 
                      onChange={e => setEditChar({...editChar, name: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-zinc-500">Vai Trò</label>
                    <input 
                      value={editChar.role} 
                      onChange={e => setEditChar({...editChar, role: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition"
                      placeholder="Chính, Phụ, Phản diện..."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-zinc-500">Tuổi tác</label>
                    <input 
                      value={editChar.age || ''} 
                      onChange={e => setEditChar({...editChar, age: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition"
                      placeholder="Số tuổi hoặc giai đoạn..."
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-zinc-500">Giới tính</label>
                    <input 
                      value={editChar.gender || ''} 
                      onChange={e => setEditChar({...editChar, gender: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-zinc-500">Ngoại hình</label>
                    <input 
                      value={editChar.appearance || ''} 
                      onChange={e => setEditChar({...editChar, appearance: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition"
                      placeholder="Cao, tóc đen, mắt xanh..."
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-zinc-500">Vai trò cụ thể trong truyện</label>
                  <textarea 
                    value={editChar.description}
                    onChange={e => setEditChar({...editChar, description: e.target.value})}
                    rows={2}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-zinc-500">Tính cách / Đặc điểm (CÁCH NHAU BẰNG PHẨY)</label>
                  <input 
                    value={(editChar.traits || []).join(', ')}
                    onChange={e => updateTraits(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-zinc-500 flex items-center gap-2">
                    <Sparkles size={12} /> Lịch sử / Hoàn cảnh (Live Canon)
                  </label>
                  <textarea 
                    value={editChar.history}
                    onChange={e => setEditChar({...editChar, history: e.target.value})}
                    rows={4}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-zinc-500 flex items-center gap-2">
                    <ShieldAlert size={12} className="text-red-400" /> Ghi chú đặc biệt / Điều cấm (Taboos)
                  </label>
                  <textarea 
                    value={editChar.notes || ''}
                    onChange={e => setEditChar({...editChar, notes: e.target.value})}
                    rows={3}
                    placeholder="VD: Không được xưng hô là con gái, tuyệt đối không lộ diện thật..."
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-red-500 transition resize-none"
                  />
                </div>
              </div>

              <div className="p-6 border-t border-zinc-800 bg-zinc-900/80 flex justify-end gap-3">
                <button 
                  onClick={() => setEditingId(null)}
                  className="px-6 py-2 text-zinc-400 hover:text-zinc-100 transition font-bold"
                >
                  Hủy
                </button>
                <button 
                  onClick={saveEdit}
                  className="px-10 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-bold transition flex items-center gap-2 shadow-xl shadow-blue-900/30"
                >
                  <Save size={18} />
                  Lưu Nhân Vật
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const CharacterCard: React.FC<{ char: Character; onEdit: () => void; onDelete: () => void }> = ({ char, onEdit, onDelete }) => {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-zinc-900/40 border border-zinc-800/60 rounded-[2rem] p-6 hover:border-blue-500/30 transition-all group relative flex flex-col h-full overflow-hidden"
    >
      <div className="absolute top-4 right-4 flex gap-2 z-20">
        <button 
          onClick={(e) => { e.stopPropagation(); onEdit(); }}
          type="button"
          className="p-2 bg-zinc-800/80 backdrop-blur-md hover:bg-blue-600 rounded-full text-zinc-400 hover:text-white transition shadow-lg border border-zinc-700"
          title="Sửa"
        >
          <Edit3 size={14} />
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          type="button"
          className="p-2 bg-zinc-800/80 backdrop-blur-md hover:bg-red-600 rounded-full text-zinc-400 hover:text-white transition shadow-lg border border-zinc-700"
          title="Xóa"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <header className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-900/20">
          <Users size={24} className="text-white" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-zinc-100 leading-tight">{char.name}</h3>
          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{char.role}</p>
        </div>
      </header>

      <div className="space-y-4 flex-1">
        <div className="text-xs text-zinc-400 leading-relaxed grid grid-cols-2 gap-x-2 gap-y-1">
          <div><span className="text-blue-300/80 font-medium">Vai trò:</span> {char.role}</div>
          <div><span className="text-blue-300/80 font-medium">Tuổi:</span> {char.age || '???'}</div>
          <div className="col-span-2"><span className="text-blue-300/80 font-medium">Ngoại hình:</span> {char.appearance || 'Chưa thiết lập...'}</div>
        </div>

        <div className="text-xs text-zinc-400 leading-relaxed italic border-t border-zinc-800/50 pt-2">
          {char.description || 'Chưa có mô tả chi tiết...'}
        </div>

        <div className="flex flex-wrap gap-1.5 mt-2">
          {(char.traits || []).map(t => (
            <span key={t} className="text-[10px] font-medium text-zinc-500 bg-zinc-800/50 px-2 py-0.5 rounded-full border border-zinc-700/30">
              #{t}
            </span>
          ))}
          {(!char.traits || char.traits.length === 0) && <span className="text-[10px] text-zinc-700 italic">Chưa thêm từ khóa...</span>}
        </div>

        <div className="space-y-2 pt-2 border-t border-zinc-800/50">
          <div className="text-[11px] text-zinc-500 line-clamp-4">
            <span className="text-amber-500/80 font-bold uppercase tracking-tighter mr-1 flex items-center gap-1">
              <Sparkles size={10} /> Live Canon:
            </span>
            {char.history || 'Chưa có thông tin hoàn cảnh...'}
          </div>
        </div>

        {char.notes && (
          <div className="space-y-2 pt-2">
            <div className="text-[11px] text-red-400/90 line-clamp-3 bg-red-500/5 p-2 rounded-xl border border-red-500/10">
              <span className="text-red-400 font-bold uppercase tracking-tighter mr-1 flex items-center gap-1">
                <ShieldAlert size={10} /> Chú ý/Điều cấm:
              </span>
              {char.notes}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

const RelationshipCard: React.FC<{ rel: Relationship; characters: Character[]; onDelete: () => void }> = ({ rel, characters, onDelete }) => {
  const source = characters.find(c => c.id === rel.sourceId);
  const target = characters.find(c => c.id === rel.targetId);

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4 hover:border-zinc-700 transition-colors group relative"
    >
      <button 
        onClick={(e) => { e.stopPropagation(); onDelete(); }}
        type="button"
        className="absolute top-2 right-2 p-1.5 text-zinc-600 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition z-10"
        title="Xóa"
      >
        <Trash2 size={14} />
      </button>

      <div className="flex items-center gap-3">
        <div className="flex-1 text-center">
          <p className="text-xs font-bold text-zinc-100 truncate">{source?.name || '???'}</p>
        </div>
        
        <div className="flex flex-col items-center gap-1 px-3">
          <div className="px-2 py-0.5 bg-blue-600/10 border border-blue-600/20 rounded text-[10px] font-bold text-blue-400 whitespace-nowrap">
            {rel.type}
          </div>
          <div className="w-8 h-px bg-zinc-800 mt-1 relative">
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-zinc-800 rounded-full" />
          </div>
        </div>

        <div className="flex-1 text-center">
          <p className="text-xs font-bold text-zinc-100 truncate">{target?.name || '???'}</p>
        </div>
      </div>

      {rel.description && (
        <p className="mt-3 text-[10px] text-zinc-500 bg-black/20 p-2 rounded-lg italic">
          {rel.description}
        </p>
      )}
    </motion.div>
  );
};

export default CharacterDashboard;
