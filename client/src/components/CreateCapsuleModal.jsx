import { useState, useEffect } from "react";
import axios from "axios";
import { X, Calendar, UploadCloud, Lock, Users, Globe, Clock, Shield, Sun, Moon, Check, Mic, Music } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export default function CreateCapsuleModal({ isOpen, onClose, fetchCapsules }) {
  const [formData, setFormData] = useState({ 
    title: "", 
    message: "", 
    unlockDate: "",
    voiceNoteUrl: "",
    musicUrl: "",
    isAnonymous: false,
    isStory: false,
    prediction: ""
  });
  const [loading, setLoading] = useState(false);
  const [privacy, setPrivacy] = useState("private"); // Renamed visibility to privacy
  const [availableUsers, setAvailableUsers] = useState([]);
  const [selectedEmails, setSelectedEmails] = useState([]);
  const { theme, toggleTheme } = useTheme();
  
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    if (isOpen && privacy === "shared") {
      fetchUsers();
    }
  }, [isOpen, privacy]);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/auth/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAvailableUsers(data.filter(u => u.email !== currentUser.email));
    } catch (err) {
      console.error("Error fetching users", err);
    }
  };

  const toggleUserSelection = (email) => {
    if (selectedEmails.includes(email)) {
      setSelectedEmails(selectedEmails.filter(e => e !== email));
    } else {
      setSelectedEmails([...selectedEmails, email]);
    }
  };

  const timePresets = [
    { label: "1 Hour", hours: 1, icon: Clock },
    { label: "1 Day", hours: 24, icon: Clock },
    { label: "1 Week", hours: 168, icon: Calendar },
    { label: "1 Month", hours: 720, icon: Calendar },
    { label: "1 Year", hours: 8760, icon: Shield },
    { label: "5 Years", hours: 43800, icon: Lock }
  ];

  const applyPreset = (hours) => {
    const d = new Date();
    d.setHours(d.getHours() + hours);
    const tzOffset = d.getTimezoneOffset() * 60000;
    const localISO = new Date(d.getTime() - tzOffset).toISOString().slice(0, 16);
    setFormData({ ...formData, unlockDate: localISO });
  };

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    let recipients = [];
    if (privacy === 'shared') {
      recipients = selectedEmails;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/capsules`, {
        ...formData,
        privacy,
        recipients
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchCapsules();
      onClose();
    } catch (err) {
      console.error(err);
      alert("Error creating capsule.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-colors duration-300">
      <div className="relative w-full max-w-2xl bg-[var(--bg-surface)] rounded-xl shadow-2xl border border-[var(--border-color)] overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-8 py-6 border-b border-[var(--border-color)] bg-[var(--bg-surface)] relative shrink-0">
          <div className="absolute top-6 right-6 flex items-center gap-2">
            <button 
              type="button"
              onClick={toggleTheme}
              className="p-2 text-[var(--text-secondary)] hover:text-blue-600 transition-colors rounded-lg hover:bg-[var(--bg-main)]"
            >
              {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
            <button onClick={onClose} className="p-2 text-[var(--text-secondary)] hover:text-blue-400 hover:bg-[var(--bg-main)] rounded-md transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-blue-100/10 border border-blue-600/20 flex items-center justify-center">
              <UploadCloud className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-black text-[var(--text-primary)] uppercase tracking-tight">
                Deep Space Archive
              </h2>
              <p className="text-[var(--text-secondary)] text-[10px] uppercase font-bold tracking-widest opacity-60">Initialize chronological data capture.</p>
            </div>
          </div>
        </div>

        {/* Scrollable Form Area */}
        <div className="overflow-y-auto p-8 flex-1 bg-[var(--bg-surface)]">
          <form id="create-capsule-form" onSubmit={handleSubmit} className="space-y-6">
            
            {/* Title */}
            <div>
              <label className="block text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-2">Capsule Header</label>
              <input 
                required
                className="enterprise-input"
                placeholder="e.g. Letter to 2030"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            {/* Message */}
            <div className="relative">
              <label className="block text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-2 flex justify-between items-center">
                <span>Message Payload</span>
                <button 
                  type="button"
                  onClick={() => setFormData({ ...formData, message: "In the year 2030, I hope the world is greener, the technology more human, and my coffee still tastes this good. Remember the sunsets at the beach..." })} // Simulated AI call
                  className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 transition-colors group"
                >
                  <Sparkles className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
                  <span className="text-[9px] font-black">AI Suggest</span>
                </button>
              </label>
              <textarea 
                required
                rows={4}
                className="enterprise-input min-h-[120px] py-3 resize-none"
                placeholder="Write your legacy here..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              />
            </div>

            {/* Predictions (New) */}
            <div>
              <label className="block text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-2">Future Resonance (Prediction)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Sparkles className="h-4 w-4 text-amber-500 opacity-40" />
                </div>
                <input 
                  className="enterprise-input pl-11 !border-amber-500/20 focus:!border-amber-500"
                  placeholder="What will have changed when this opens?..."
                  value={formData.prediction}
                  onChange={(e) => setFormData({ ...formData, prediction: e.target.value })}
                />
              </div>
            </div>

            {/* Voice & Music */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-2">Voice Frequency</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mic className="h-4 w-4 text-blue-600 opacity-40" />
                  </div>
                  <input 
                    className="enterprise-input pl-11"
                    placeholder="Voice URL..."
                    value={formData.voiceNoteUrl}
                    onChange={(e) => setFormData({ ...formData, voiceNoteUrl: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-2">Resonance (Music)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Music className="h-4 w-4 text-purple-600 opacity-40" />
                  </div>
                  <input 
                    className="enterprise-input pl-11 !border-purple-600/20 focus:!border-purple-600"
                    placeholder="Spotify/Music URL..."
                    value={formData.musicUrl}
                    onChange={(e) => setFormData({ ...formData, musicUrl: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Advanced Social Toggles */}
            <div className="p-4 rounded-xl bg-blue-600/5 border border-blue-600/10 space-y-4">
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${formData.isAnonymous ? 'bg-black text-white' : 'bg-[var(--bg-main)] text-[var(--text-secondary)]'}`}>
                       <Shield className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-primary)]">Ghost Identity</p>
                      <p className="text-[8px] font-bold uppercase tracking-widest text-[var(--text-secondary)] opacity-60">Post anonymously until unlock.</p>
                    </div>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setFormData({ ...formData, isAnonymous: !formData.isAnonymous })}
                    className={`w-12 h-6 rounded-full transition-all relative ${formData.isAnonymous ? 'bg-blue-600' : 'bg-slate-300'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${formData.isAnonymous ? 'right-1' : 'left-1'}`} />
                  </button>
               </div>

               <div className="flex items-center justify-between pt-4 border-t border-blue-600/10">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${formData.isStory ? 'bg-orange-500 text-white' : 'bg-[var(--bg-main)] text-[var(--text-secondary)]'}`}>
                       <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-primary)]">Story Mode (24H)</p>
                      <p className="text-[8px] font-bold uppercase tracking-widest text-[var(--text-secondary)] opacity-60">Temporary capsule. Auto-deletes.</p>
                    </div>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setFormData({ ...formData, isStory: !formData.isStory })}
                    className={`w-12 h-6 rounded-full transition-all relative ${formData.isStory ? 'bg-orange-500' : 'bg-slate-300'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${formData.isStory ? 'right-1' : 'left-1'}`} />
                  </button>
               </div>
            </div>

            {/* Unlock Date */}
            <div>
              <label className="block text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-2">Event Horizon (Unlock Date)</label>
              <div className="relative mb-4">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Calendar className="h-5 w-5 text-blue-600 opacity-40" />
                </div>
                <input 
                  required
                  type="datetime-local"
                  className="enterprise-input pl-12"
                  value={formData.unlockDate}
                  onChange={(e) => setFormData({ ...formData, unlockDate: e.target.value })}
                />
              </div>
              
              {/* Time Presets */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {timePresets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyPreset(preset.hours)}
                    className="flex flex-col items-center justify-center gap-1.5 py-2.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-main)] hover:bg-blue-600/10 hover:border-blue-600/30 transition-all group"
                  >
                    <preset.icon className="w-4 h-4 text-[var(--text-secondary)] opacity-40 group-hover:text-blue-600 group-hover:opacity-100 transition-all" />
                    <span className="text-[10px] uppercase font-black tracking-tighter text-[var(--text-secondary)] group-hover:text-blue-600 transition-colors">
                      {preset.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Privacy Settings */}
            <div className="pt-6 border-t border-[var(--border-color)]">
              <label className="block text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-3">Transmission Privacy</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'private', icon: Lock, label: 'Private' },
                  { value: 'public', icon: Globe, label: 'Public' },
                  { value: 'shared', icon: Users, label: 'Shared' }
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setPrivacy(option.value)}
                    className={`flex flex-col items-center gap-2 py-3 rounded-lg border transition-all ${
                      privacy === option.value 
                        ? `bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/20` 
                        : 'bg-[var(--bg-main)] border-[var(--border-color)] text-[var(--text-secondary)] hover:opacity-80'
                    }`}
                  >
                    <option.icon className={`w-5 h-5 ${privacy === option.value ? 'text-white' : 'text-[var(--text-secondary)] opacity-40'}`} />
                    <span className="text-[10px] font-black uppercase tracking-widest">
                      {option.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Shared Users Selection */}
            {privacy === 'shared' && (
              <div className="bg-[var(--bg-main)] border border-[var(--border-color)] rounded-lg p-4 mt-4">
                <p className="text-[10px] text-[var(--text-primary)] uppercase font-black tracking-widest mb-3 flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-600" /> Authorized Recipients
                </p>
                <div className="max-h-40 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                  {availableUsers.map((u) => (
                    <div 
                      key={u.email}
                      onClick={() => toggleUserSelection(u.email)}
                      className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all border ${
                        selectedEmails.includes(u.email) 
                          ? 'bg-blue-600 border-blue-600 text-white' 
                          : 'bg-[var(--bg-surface)] border-[var(--border-color)] hover:border-blue-600/30'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs ${
                        selectedEmails.includes(u.email) ? 'bg-white text-blue-600' : 'bg-blue-600/10 text-blue-600'
                      }`}>
                        {u.name?.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <p className={`text-xs font-black uppercase tracking-tighter ${selectedEmails.includes(u.email) ? 'text-white' : 'text-[var(--text-primary)]'}`}>{u.name}</p>
                        <p className={`text-[10px] font-bold ${selectedEmails.includes(u.email) ? 'text-white/70' : 'text-[var(--text-secondary)] opacity-60'}`}>{u.email}</p>
                      </div>
                      {selectedEmails.includes(u.email) && (
                        <Check className="w-4 h-4 text-white" />
                      )}
                    </div>
                  ))}
                  {availableUsers.length === 0 && (
                    <div className="text-center py-6">
                      <p className="text-slate-500 text-sm font-bold">Querying galactic directory...</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Footer actions */}
        <div className="p-6 border-t border-[var(--border-color)] bg-[var(--bg-surface)] shrink-0">
          <button 
            type="submit"
            form="create-capsule-form"
            disabled={loading}
            className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-blue-600/20"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Launching...</span>
              </>
            ) : (
              <>
                <Shield className="w-4 h-4" />
                <span>Secure and Deploy Capsule</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}