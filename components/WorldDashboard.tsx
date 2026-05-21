
import React, { useState } from 'react';
import { Story, WorldInfo, Location, StoryEvent, StoryItem } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, Plus, Trash2, Edit3, Save, X, Info, MapPin, Sparkles, Target, List, ChevronDown, ChevronUp, Search, PlusCircle, Wand2, Calendar, Package } from 'lucide-react';

interface WorldDashboardProps {
  story: Story;
  updateStory: (updates: Partial<Story>) => void;
}

const WorldDashboard: React.FC<WorldDashboardProps> = ({ story, updateStory }) => {
  const [isEditingGeneral, setIsEditingGeneral] = useState(false);
  const [editWorld, setEditWorld] = useState<WorldInfo | null>(null);
  const [editingLocationId, setEditingLocationId] = useState<string | null>(null);
  const [editLocation, setEditLocation] = useState<Location | null>(null);
  const [activeTab, setActiveTab] = useState<'locations' | 'events' | 'items'>('locations');
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [editEvent, setEditEvent] = useState<StoryEvent | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editItem, setEditItem] = useState<StoryItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const worldInfo = story.pillars.world || { name: '', type: '', scale: '', era: '', rules: [], description: '', locations: [], events: [], items: [] };

  const startEditingGeneral = () => {
    setEditWorld({ ...worldInfo });
    setIsEditingGeneral(true);
  };

  const saveGeneral = () => {
    if (!editWorld) return;
    updateStory({
      pillars: {
        ...story.pillars,
        world: editWorld
      }
    });
    setIsEditingGeneral(false);
  };

  const addLocation = () => {
    const newLoc: Location = {
      id: Math.random().toString(36).substring(2, 11),
      name: 'Địa điểm mới',
      description: '',
      details: ''
    };
    const currentLocs = worldInfo.locations || [];
    updateStory({
      pillars: {
        ...story.pillars,
        world: {
          ...worldInfo,
          locations: [...currentLocs, newLoc]
        }
      }
    });
    startEditingLocation(newLoc);
  };

  const startEditingLocation = (loc: Location) => {
    setEditingLocationId(loc.id);
    setEditLocation({ ...loc });
  };

  const saveLocationEdit = () => {
    if (!editLocation) return;
    const currentLocs = worldInfo.locations || [];
    updateStory({
      pillars: {
        ...story.pillars,
        world: {
          ...worldInfo,
          locations: currentLocs.map(l => l.id === editLocation.id ? editLocation : l)
        }
      }
    });
    setEditingLocationId(null);
    setEditLocation(null);
  };

  const deleteLocation = (id: string) => {
    if (!window.confirm('Xóa địa điểm này?')) return;
    const currentLocs = worldInfo.locations || [];
    updateStory({
      pillars: {
        ...story.pillars,
        world: {
          ...worldInfo,
          locations: currentLocs.filter(l => l.id !== id)
        }
      }
    });
  };

  const addEvent = () => {
    const newEvent: StoryEvent = {
      id: Math.random().toString(36).substring(2, 11),
      name: 'Sự kiện mới',
      description: '',
      impact: '',
      time: ''
    };
    const currentEvents = worldInfo.events || [];
    updateStory({
      pillars: {
        ...story.pillars,
        world: {
          ...worldInfo,
          events: [...currentEvents, newEvent]
        }
      }
    });
    startEditingEvent(newEvent);
  };

  const startEditingEvent = (event: StoryEvent) => {
    setEditingEventId(event.id);
    setEditEvent({ ...event });
  };

  const saveEventEdit = () => {
    if (!editEvent) return;
    const currentEvents = worldInfo.events || [];
    updateStory({
      pillars: {
        ...story.pillars,
        world: {
          ...worldInfo,
          events: currentEvents.map(e => e.id === editEvent.id ? editEvent : e)
        }
      }
    });
    setEditingEventId(null);
    setEditEvent(null);
  };

  const deleteEvent = (id: string) => {
    if (!window.confirm('Xóa sự kiện này?')) return;
    const currentEvents = worldInfo.events || [];
    updateStory({
      pillars: {
        ...story.pillars,
        world: {
          ...worldInfo,
          events: currentEvents.filter(e => e.id !== id)
        }
      }
    });
  };

  const addItem = () => {
    const newItem: StoryItem = {
      id: Math.random().toString(36).substring(2, 11),
      name: 'Vật phẩm mới',
      description: '',
      effect: '',
      rarity: 'Thường',
      type: 'Hữu hình'
    };
    const currentItems = worldInfo.items || [];
    updateStory({
      pillars: {
        ...story.pillars,
        world: {
          ...worldInfo,
          items: [...currentItems, newItem]
        }
      }
    });
    startEditingItem(newItem);
  };

  const startEditingItem = (item: StoryItem) => {
    setEditingItemId(item.id);
    setEditItem({ ...item });
  };

  const saveItemEdit = () => {
    if (!editItem) return;
    const currentItems = worldInfo.items || [];
    updateStory({
      pillars: {
        ...story.pillars,
        world: {
          ...worldInfo,
          items: currentItems.map(i => i.id === editItem.id ? editItem : i)
        }
      }
    });
    setEditingItemId(null);
    setEditItem(null);
  };

  const deleteItem = (id: string) => {
    if (!window.confirm('Xóa vật phẩm này?')) return;
    const currentItems = worldInfo.items || [];
    updateStory({
      pillars: {
        ...story.pillars,
        world: {
          ...worldInfo,
          items: currentItems.filter(i => i.id !== id)
        }
      }
    });
  };

  const filteredLocations = (worldInfo.locations || []).filter(l => 
    l.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    l.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredEvents = (worldInfo.events || []).filter(e => 
    e.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    e.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (e.time?.toLowerCase() || '').includes(searchQuery.toLowerCase())
  );

  const filteredItems = (worldInfo.items || []).filter(i => 
    i.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    i.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (i.effect?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
    (i.rarity?.toLowerCase() || '').includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col bg-zinc-950 text-zinc-100 p-8 overflow-y-auto">
      <div className="max-w-6xl mx-auto w-full space-y-8 pb-20">
        <header className="flex items-center justify-between border-b border-zinc-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tighter flex items-center gap-3">
              <Globe className="text-indigo-500 w-8 h-8" />
              Thế giới & Lore
            </h1>
            <p className="text-zinc-500 text-sm mt-1">Xây dựng nền tảng, quy tắc và địa lý cho bộ truyện</p>
          </div>
        </header>

        {/* Section: General World Overview */}
        <section className="bg-zinc-900/40 border border-zinc-800 rounded-[2rem] overflow-hidden">
          <div className="p-6 border-b border-zinc-800 bg-zinc-900/50 flex items-center justify-between">
            <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <Sparkles size={14} className="text-indigo-400" />
              Thế giới tổng quan
            </h2>
            {!isEditingGeneral && (
              <button 
                onClick={startEditingGeneral}
                className="flex items-center gap-2 px-4 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-full text-xs font-bold transition active:scale-95 border border-zinc-700"
              >
                <Edit3 size={14} />
                Sửa
              </button>
            )}
          </div>

          <div className="p-8">
            <AnimatePresence mode="wait">
              {isEditingGeneral ? (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Tên Thế Giới</label>
                      <input 
                        value={editWorld?.name} 
                        onChange={e => setEditWorld({...editWorld!, name: e.target.value})}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition"
                        placeholder="Hành tinh Leo, Đại lục Thiên Vân..."
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Loại Thế Giới</label>
                      <input 
                        value={editWorld?.type} 
                        onChange={e => setEditWorld({...editWorld!, type: e.target.value})}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition"
                        placeholder="Hiện đại, Tiên hiệp, Ma pháp..."
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Quy mô</label>
                      <input 
                        value={editWorld?.scale} 
                        onChange={e => setEditWorld({...editWorld!, scale: e.target.value})}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition"
                        placeholder="Quốc gia, Hành tinh, Đa vũ trụ..."
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Thời đại</label>
                      <input 
                        value={editWorld?.era} 
                        onChange={e => setEditWorld({...editWorld!, era: e.target.value})}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition"
                        placeholder="Hiện đại, Cổ đại, Tương lai..."
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Quy tắc cốt lõi (Mỗi dòng 1 quy tắc)</label>
                    <textarea 
                      value={(editWorld?.rules || []).join('\n')}
                      onChange={e => setEditWorld({...editWorld!, rules: e.target.value.split('\n').filter(r => r.trim())})}
                      rows={4}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition resize-none font-mono text-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Mô tả tổng quan</label>
                    <textarea 
                      value={editWorld?.description}
                      onChange={e => setEditWorld({...editWorld!, description: e.target.value})}
                      rows={3}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition resize-none"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button 
                      onClick={() => setIsEditingGeneral(false)}
                      className="px-6 py-2 text-zinc-400 hover:text-zinc-100 transition font-bold text-sm"
                    >
                      Hủy
                    </button>
                    <button 
                      onClick={saveGeneral}
                      className="px-8 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition flex items-center gap-2 shadow-xl shadow-indigo-900/30 text-sm"
                    >
                      <Save size={16} />
                      Lưu
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-8"
                >
                  <div className="flex flex-col gap-2">
                    <h3 className="text-2xl font-bold text-zinc-100">{worldInfo?.name || 'Chưa đặt tên thế giới'}</h3>
                    <div className="flex flex-wrap gap-2">
                      {worldInfo?.type && <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-lg text-xs font-bold">{worldInfo.type}</span>}
                      {worldInfo?.scale && <span className="px-3 py-1 bg-zinc-800 text-zinc-400 rounded-lg text-xs font-bold">{worldInfo.scale}</span>}
                      {worldInfo?.era && <span className="px-3 py-1 bg-zinc-800 text-zinc-400 rounded-lg text-xs font-bold">{worldInfo.era}</span>}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {(worldInfo?.rules || []).length > 0 && (
                      <ul className="space-y-2">
                        {(worldInfo?.rules || []).map((rule, idx) => (
                          <li key={idx} className="flex items-start gap-4 text-zinc-400 text-sm">
                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 flex-shrink-0 mt-1.5" />
                            {rule}
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="text-zinc-500 text-sm leading-relaxed whitespace-pre-wrap">
                      {worldInfo?.description || 'Chưa có mô tả tổng quan về thế giới.'}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Section: Locations & Events Lore */}
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <Target size={18} className="text-zinc-500" />
                Dữ liệu & Lore
              </h2>
              
              <div className="flex bg-zinc-900 border border-zinc-800 p-1 rounded-2xl">
                <button 
                  onClick={() => setActiveTab('locations')}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${activeTab === 'locations' ? 'bg-indigo-600 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                  Địa điểm ({(worldInfo.locations || []).length})
                </button>
                <button 
                  onClick={() => setActiveTab('events')}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${activeTab === 'events' ? 'bg-indigo-600 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                  Sự kiện ({(worldInfo.events || []).length})
                </button>
                <button 
                  onClick={() => setActiveTab('items')}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${activeTab === 'items' ? 'bg-indigo-600 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                  Vật phẩm ({(worldInfo.items || []).length})
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={16} />
                <input 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={activeTab === 'locations' ? "Tìm địa điểm..." : activeTab === 'events' ? "Tìm sự kiện..." : "Tìm vật phẩm..."}
                  className="bg-zinc-900 border border-zinc-800 rounded-full pl-10 pr-4 py-2 text-sm text-zinc-300 w-48 focus:w-64 transition-all outline-none focus:border-indigo-500"
                />
              </div>
              <button 
                onClick={activeTab === 'locations' ? addLocation : activeTab === 'events' ? addEvent : addItem}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-xl text-sm font-bold transition shadow-lg shadow-indigo-900/20 active:scale-95"
              >
                <PlusCircle size={18} />
                Thêm {activeTab === 'locations' ? 'địa điểm' : activeTab === 'events' ? 'sự kiện' : 'vật phẩm'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <AnimatePresence mode="popLayout">
              {activeTab === 'locations' ? (
                filteredLocations.map(loc => (
                  <LocationItem 
                    key={loc.id} 
                    loc={loc} 
                    onEdit={() => startEditingLocation(loc)} 
                    onDelete={() => deleteLocation(loc.id)} 
                  />
                ))
              ) : activeTab === 'events' ? (
                filteredEvents.map(event => (
                  <EventItem 
                    key={event.id} 
                    event={event} 
                    onEdit={() => startEditingEvent(event)} 
                    onDelete={() => deleteEvent(event.id)} 
                  />
                ))
              ) : (
                filteredItems.map(item => (
                  <ItemItem 
                    key={item.id} 
                    item={item} 
                    onEdit={() => startEditingItem(item)} 
                    onDelete={() => deleteItem(item.id)} 
                  />
                ))
              )}
            </AnimatePresence>
            {activeTab === 'locations' && filteredLocations.length === 0 && (
              <div className="border border-dashed border-zinc-900 rounded-3xl p-16 text-center text-zinc-700 italic">
                {searchQuery ? 'Không tìm thấy địa điểm nào phù hợp.' : 'Chưa có địa điểm nào được lưu trữ.'}
              </div>
            )}
            {activeTab === 'events' && filteredEvents.length === 0 && (
              <div className="border border-dashed border-zinc-900 rounded-3xl p-16 text-center text-zinc-700 italic">
                {searchQuery ? 'Không tìm thấy sự kiện nào phù hợp.' : 'Chưa có sự kiện nào được lưu trữ.'}
              </div>
            )}
            {activeTab === 'items' && filteredItems.length === 0 && (
              <div className="border border-dashed border-zinc-900 rounded-3xl p-16 text-center text-zinc-700 italic">
                {searchQuery ? 'Không tìm thấy vật phẩm nào phù hợp.' : 'Chưa có vật phẩm nào được lưu trữ.'}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Location Editor Modal */}
      <AnimatePresence>
        {editingLocationId && editLocation && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
                <h3 className="font-bold text-lg flex items-center gap-2">Sửa Địa điểm</h3>
                <button onClick={() => setEditingLocationId(null)} className="text-zinc-500 hover:text-zinc-100 transition"><X size={24} /></button>
              </div>

              <div className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Tên địa điểm *</label>
                  <input 
                    value={editLocation.name} 
                    onChange={e => setEditLocation({...editLocation, name: e.target.value})}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Mô tả ngắn</label>
                  <textarea 
                    value={editLocation.description}
                    onChange={e => setEditLocation({...editLocation, description: e.target.value})}
                    rows={3}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition resize-none text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Chi tiết bổ sung</label>
                  <textarea 
                    value={editLocation.details}
                    onChange={e => setEditLocation({...editLocation, details: e.target.value})}
                    rows={3}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition resize-none text-sm"
                  />
                </div>
              </div>

              <div className="p-6 border-t border-zinc-800 bg-zinc-900/50 flex justify-end gap-3">
                <button 
                  onClick={() => setEditingLocationId(null)}
                  className="px-6 py-2 text-zinc-400 hover:text-zinc-100 transition font-bold"
                >
                  Hủy
                </button>
                <button 
                  onClick={saveLocationEdit}
                  className="px-10 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full font-bold transition flex items-center gap-2 shadow-xl shadow-indigo-900/30"
                >
                  Lưu
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Event Editor Modal */}
      <AnimatePresence>
        {editingEventId && editEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
                <h3 className="font-bold text-lg flex items-center gap-2">Sửa Sự kiện</h3>
                <button onClick={() => setEditingEventId(null)} className="text-zinc-500 hover:text-zinc-100 transition"><X size={24} /></button>
              </div>

              <div className="p-8 space-y-6 bg-zinc-900/50">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Tên sự kiện *</label>
                    <input 
                      value={editEvent.name} 
                      onChange={e => setEditEvent({...editEvent, name: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition"
                      placeholder="Trận chiến Thiên Hà..."
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Thời điểm</label>
                    <input 
                      value={editEvent.time} 
                      onChange={e => setEditEvent({...editEvent, time: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition"
                      placeholder="Năm 2045, Kỷ nguyên thứ 3..."
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Mô tả sự kiện</label>
                  <textarea 
                    value={editEvent.description}
                    onChange={e => setEditEvent({...editEvent, description: e.target.value})}
                    rows={3}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition resize-none text-sm"
                    placeholder="Mô tả tóm tắt những gì đã diễn ra..."
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Tác động / Kết quả</label>
                  <textarea 
                    value={editEvent.impact}
                    onChange={e => setEditEvent({...editEvent, impact: e.target.value})}
                    rows={3}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition resize-none text-sm"
                    placeholder="Sự kiện này ảnh hưởng thế nào đến thế giới hoặc nhân vật?"
                  />
                </div>
              </div>

              <div className="p-6 border-t border-zinc-800 bg-zinc-900 flex justify-end gap-3">
                <button 
                  onClick={() => setEditingEventId(null)}
                  className="px-6 py-2 text-zinc-400 hover:text-zinc-100 transition font-bold"
                >
                  Hủy
                </button>
                <button 
                  onClick={saveEventEdit}
                  className="px-10 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full font-bold transition flex items-center gap-2 shadow-xl shadow-indigo-900/30"
                >
                  Lưu
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Item Editor Modal */}
      <AnimatePresence>
        {editingItemId && editItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
                <h3 className="font-bold text-lg flex items-center gap-2">Sửa Vật phẩm</h3>
                <button onClick={() => setEditingItemId(null)} className="text-zinc-500 hover:text-zinc-100 transition"><X size={24} /></button>
              </div>

              <div className="p-8 space-y-6 bg-zinc-900/50">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Tên vật phẩm *</label>
                    <input 
                      value={editItem.name} 
                      onChange={e => setEditItem({...editItem, name: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition"
                      placeholder="Thanh kiếm cổ..."
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Độ hiếm</label>
                    <input 
                      value={editItem.rarity} 
                      onChange={e => setEditItem({...editItem, rarity: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition"
                      placeholder="Thường, Hiếm, Thần thoại..."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-2">
                    <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Loại vật phẩm</label>
                    <select 
                      value={editItem.type} 
                      onChange={e => setEditItem({...editItem, type: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition text-sm"
                    >
                      <option value="Hữu hình">Hữu hình (Vật dụng, vũ khí...)</option>
                      <option value="Vô hình">Vô hình (Kỹ năng, lời nguyền...)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Mô tả vật phẩm</label>
                  <textarea 
                    value={editItem.description}
                    onChange={e => setEditItem({...editItem, description: e.target.value})}
                    rows={2}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition resize-none text-sm"
                    placeholder="Hình dáng, nguồn gốc..."
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Tác dụng / Công năng</label>
                  <textarea 
                    value={editItem.effect}
                    onChange={e => setEditItem({...editItem, effect: e.target.value})}
                    rows={3}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition resize-none text-sm"
                    placeholder="Vật phẩm này có khả năng gì đặc biệt?"
                  />
                </div>
              </div>

              <div className="p-6 border-t border-zinc-800 bg-zinc-900 flex justify-end gap-3">
                <button 
                  onClick={() => setEditingItemId(null)}
                  className="px-6 py-2 text-zinc-400 hover:text-zinc-100 transition font-bold"
                >
                  Hủy
                </button>
                <button 
                  onClick={saveItemEdit}
                  className="px-10 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full font-bold transition flex items-center gap-2 shadow-xl shadow-indigo-900/30"
                >
                  Lưu
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const LocationItem: React.FC<{ loc: Location; onEdit: () => void; onDelete: () => void }> = ({ loc, onEdit, onDelete }) => {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group bg-zinc-900/30 border border-zinc-800/60 rounded-2xl p-4 hover:border-indigo-500/30 transition-all flex items-center gap-5 cursor-default relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="w-10 h-10 rounded-xl bg-zinc-800/80 flex items-center justify-center flex-shrink-0 group-hover:bg-indigo-600/20 transition-colors z-10">
        <MapPin size={20} className="text-zinc-500 group-hover:text-indigo-400 transition-colors" />
      </div>

      <div className="flex-1 min-w-0 z-10">
        <h4 className="font-bold text-zinc-200 group-hover:text-indigo-300 transition-colors truncate">{loc.name}</h4>
        <p className="text-xs text-zinc-500 line-clamp-1">{loc.description || 'Chưa có mô tả...'}</p>
      </div>

      <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity translate-x-2 group-hover:translate-x-0 z-10">
        <button 
          onClick={(e) => { e.stopPropagation(); onEdit(); }}
          className="p-2 text-zinc-500 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition"
        >
          <Edit3 size={16} />
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </motion.div>
  );
};

const EventItem: React.FC<{ event: StoryEvent; onEdit: () => void; onDelete: () => void }> = ({ event, onEdit, onDelete }) => {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group bg-zinc-900/30 border border-zinc-800/60 rounded-2xl p-4 hover:border-indigo-500/30 transition-all flex items-center gap-5 cursor-default relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="w-10 h-10 rounded-xl bg-zinc-800/80 flex items-center justify-center flex-shrink-0 group-hover:bg-indigo-600/20 transition-colors z-10">
        <Calendar size={20} className="text-zinc-500 group-hover:text-indigo-400 transition-colors" />
      </div>

      <div className="flex-1 min-w-0 z-10">
        <div className="flex items-center gap-2">
          <h4 className="font-bold text-zinc-200 group-hover:text-indigo-300 transition-colors truncate">{event.name}</h4>
          {event.time && (
            <span className="px-2 py-0.5 bg-zinc-800 text-[10px] text-zinc-500 rounded uppercase font-bold tracking-wider">
              {event.time}
            </span>
          )}
        </div>
        <p className="text-xs text-zinc-500 line-clamp-1">{event.description || 'Chưa có mô tả...'}</p>
      </div>

      <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity translate-x-2 group-hover:translate-x-0 z-10">
        <button 
          onClick={(e) => { e.stopPropagation(); onEdit(); }}
          className="p-2 text-zinc-500 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition"
        >
          <Edit3 size={16} />
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </motion.div>
  );
};

const ItemItem: React.FC<{ item: StoryItem; onEdit: () => void; onDelete: () => void }> = ({ item, onEdit, onDelete }) => {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group bg-zinc-900/30 border border-zinc-800/60 rounded-2xl p-4 hover:border-indigo-500/30 transition-all flex items-center gap-5 cursor-default relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="w-10 h-10 rounded-xl bg-zinc-800/80 flex items-center justify-center flex-shrink-0 group-hover:bg-indigo-600/20 transition-colors z-10">
        <Package size={20} className="text-zinc-500 group-hover:text-indigo-400 transition-colors" />
      </div>

      <div className="flex-1 min-w-0 z-10">
        <div className="flex items-center gap-2">
          <h4 className="font-bold text-zinc-200 group-hover:text-indigo-300 transition-colors truncate">{item.name}</h4>
          {item.rarity && (
            <span className={`px-2 py-0.5 text-[10px] rounded uppercase font-bold tracking-wider ${
              item.rarity.toLowerCase().includes('hiếm') || item.rarity.toLowerCase().includes('thần thoại') 
                ? 'bg-amber-500/20 text-amber-500' 
                : 'bg-zinc-800 text-zinc-500'
            }`}>
              {item.rarity}
            </span>
          )}
        </div>
        <p className="text-xs text-zinc-500 line-clamp-1">
          <span className="text-indigo-400/70 mr-1">[{item.type}]</span>
          {item.effect || item.description || 'Chưa có thông tin...'}
        </p>
      </div>

      <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity translate-x-2 group-hover:translate-x-0 z-10">
        <button 
          onClick={(e) => { e.stopPropagation(); onEdit(); }}
          className="p-2 text-zinc-500 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition"
        >
          <Edit3 size={16} />
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </motion.div>
  );
};

export default WorldDashboard;
