import { Lock, Unlock, Heart, MessageCircle, Send, Sparkles, Shield, Eye, Sun, Moon, Share2, User, Mic, Globe, Users, Play, Pause, Smile, Zap, Flame, Heart as HeartIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useState, useEffect } from "react";
import { useTheme } from "../context/ThemeContext";
import { motion, AnimatePresence } from "framer-motion";
import ShareButton from "./ShareButton";

export default function CapsuleCard({ capsule, onOpen, isFeed = false }) {
  const isLocked = capsule.status === "locked" || new Date(capsule.unlockDate) > new Date();
  const [timeLeft, setTimeLeft] = useState("");
  const [likes, setLikes] = useState(capsule.likes || []);
  const [comments, setComments] = useState([]);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [reactions, setReactions] = useState(capsule.reactions || []);
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate(); // Added missing navigate if needed or just use Link
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  
  const isOwner = capsule.userId?._id === currentUser._id || capsule.userId === currentUser._id;
  const isRecipient = capsule.recipients?.includes(currentUser.email);
  const [isFollowing, setIsFollowing] = useState(currentUser.following?.includes(capsule.userId?._id || capsule.userId));

  const handleFollow = async (e) => {
    e.stopPropagation();
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/network/request/${capsule.userId?._id || capsule.userId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsFollowing(true);
      // Update local user storage to reflect new following status
      const updatedUser = { ...currentUser, following: [...(currentUser.following || []), capsule.userId?._id || capsule.userId] };
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (err) {
      console.error("Error following user", err);
    }
  };

  useEffect(() => {
    if (!isLocked) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const unlockTime = new Date(capsule.unlockDate).getTime();
      const distance = unlockTime - now;

      if (distance < 0) {
        clearInterval(interval);
        setTimeLeft("Unlocking Process Initiated...");
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
    }, 1000);

    return () => clearInterval(interval);
  }, [capsule.unlockDate, isLocked]);

  useEffect(() => {
    if (showComments) {
      fetchComments();
    }
  }, [showComments]);

  const fetchComments = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/capsules/${capsule._id}/comments`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setComments(res.data);
    } catch (err) {
      console.error("Error fetching comments", err);
    }
  };

  const handleLike = async () => {
    if (isLocked && capsule.userId?._id !== currentUser._id) return;
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/capsules/${capsule._id}/like`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLikes(res.data.likes);
    } catch (err) {
      console.error("Error liking capsule", err);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/capsules/${capsule._id}/comments`, { text: newComment }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setComments([...comments, res.data]);
      setNewComment("");
    } catch (err) {
      console.error("Error adding comment", err);
    }
  };

  const handleReact = async (emoji) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/capsules/${capsule._id}/react`, { emoji }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReactions(res.data);
      setShowReactionPicker(false);
    } catch (err) {
      console.error("Error reacting to capsule", err);
    }
  };

  const emojis = ["❤️", "🔥", "😲", "😭", "🙌", "🔒"];
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [loadingReply, setLoadingReply] = useState(false);

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setLoadingReply(true);
    try {
      const token = localStorage.getItem("token");
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/capsules/${capsule._id}/reply`, { 
        message: replyText 
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReplyText("");
      setShowReplyInput(false);
      // Trigger a localized notification or toast here if available
    } catch (err) {
      console.error("Error creating reply capsule", err);
    } finally {
      setLoadingReply(false);
    }
  };

  const handleForceUnlock = async (e) => {
    e.stopPropagation();
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/capsules/${capsule._id}/force-unlock`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Refresh user in localstorage and trigger page refresh or feed fetch
      const updatedUser = { ...currentUser, xp: res.data.xp };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      window.location.reload(); // Quickest way to sync state for now
    } catch (err) {
      alert(err.response?.data?.message || "Quantum Burst failed.");
    }
  };

  const hasLiked = likes.includes(currentUser._id);
  const totalDuration = new Date(capsule.unlockDate).getTime() - new Date(capsule.createdAt).getTime();
  const elapsed = new Date().getTime() - new Date(capsule.createdAt).getTime();
  const rawProgress = totalDuration > 0 ? (elapsed / totalDuration) * 100 : 100;
  const unlockProgress = Math.max(0, Math.min(100, rawProgress));

  // Determine privacy icon
  const PrivacyIcon = capsule.privacy === 'public' ? Globe : (capsule.privacy === 'shared' ? Users : Lock);

  return (
    <div className="enterprise-card overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-color)] transition-all duration-300 hover:shadow-xl group">
      <div className="relative">
        
        {/* Header */}
        <div className="px-6 py-4 flex justify-between items-center border-b border-[var(--border-color)] bg-[var(--bg-surface)]">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black border ${
              capsule.isAnonymous 
                ? 'bg-slate-900 text-slate-400 border-slate-700 shadow-[0_0_15px_rgba(0,0,0,0.5)]' 
                : 'bg-blue-100/10 text-blue-600 border-blue-600/30'
            }`}>
              {capsule.isAnonymous ? '?' : (capsule.userId?.name?.charAt(0) || "U")}
            </div>
            
            <div>
              <p className="font-black text-[var(--text-primary)] uppercase tracking-tighter flex items-center gap-2">
                {capsule.isAnonymous ? "Ghost Identity" : (capsule.userId?.name || "Anonymous")}
                {isRecipient && (
                  <span className="text-[9px] bg-blue-600/10 text-blue-600 px-2 py-0.5 rounded-full border border-blue-600/20 italic">
                    SHARED WITH YOU
                  </span>
                )}
                {!isOwner && !isFollowing && !capsule.isAnonymous && (
                  <button 
                    onClick={handleFollow}
                    className="text-[9px] font-black text-blue-600 hover:text-blue-700 uppercase tracking-widest bg-blue-600/5 px-2 py-0.5 rounded border border-blue-600/10 transition-colors"
                  >
                    + Follow
                  </button>
                )}
              </p>
              <div className="flex items-center gap-2">
                <p className="text-[10px] text-[var(--text-secondary)] font-black uppercase tracking-widest opacity-60">
                  Archived: {new Date(capsule.createdAt).toLocaleDateString()}
                </p>
                <div className="w-1 h-1 rounded-full bg-[var(--border-color)]" />
                <div className="flex items-center gap-1">
                  <PrivacyIcon className="w-3 h-3 text-blue-600 opacity-60" />
                  <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest opacity-60">{capsule.privacy || 'private'}</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Status Badge */}
          <div className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 border transition-all ${
            isLocked 
              ? 'bg-slate-100/50 border-slate-200 text-slate-700' 
              : 'bg-green-500/10 border-green-500/20 text-green-600 shadow-sm shadow-green-500/10'
          }`}>
            {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            <span className="uppercase tracking-tight">{isLocked ? "Securely Locked" : "Quantum Release"}</span>
          </div>
        </div>

        {/* Content Area */}
        <div 
          className={`relative ${isLocked ? "min-h-[300px] flex items-center justify-center bg-[var(--bg-main)]" : "p-6 bg-[var(--bg-surface)] cursor-pointer hover:bg-[var(--bg-main)]"} transition-all duration-500 overflow-hidden`}
          onClick={() => !isLocked && onOpen && onOpen(capsule)}
        >
          {isLocked ? (
            <div className="relative w-full h-full p-8 flex flex-col items-center justify-center space-y-6">
              {/* Blurred Mystery Background */}
              <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="w-full h-full bg-gradient-to-br from-blue-600/20 to-purple-600/20 backdrop-blur-3xl animate-pulse" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-500/10 rounded-full blur-[100px]" />
              </div>

              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="z-10 text-center w-full max-w-sm space-y-6"
              >
                <div className="relative group">
                  {currentUser.xp >= 200 && (
                     <motion.button 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      onClick={handleForceUnlock}
                      className="absolute -top-12 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500 text-white text-[9px] font-black uppercase tracking-[0.2em] shadow-lg shadow-amber-500/30 hover:scale-105 transition-transform group/burst z-50 whitespace-nowrap"
                     >
                       <Zap className="w-3 h-3 group-hover:animate-bounce" />
                       <span>Quantum Burst (200 XP)</span>
                     </motion.button>
                   )}
                  
                   <div className="w-20 h-20 mx-auto rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md flex flex-col items-center justify-center text-[var(--text-secondary)] shadow-2xl relative group-hover:scale-110 transition-transform duration-500">
                      <Shield className="w-8 h-8 text-blue-500" />
                      <div className="absolute -bottom-2 -right-2 bg-blue-600 rounded-xl p-2 border-2 border-[var(--bg-main)] shadow-lg">
                        <Lock className="w-4 h-4 text-white" />
                      </div>
                   </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm font-black text-blue-500 uppercase tracking-[0.3em] opacity-80">Mystery Capsule</h4>
                  <div className="text-4xl font-black tracking-tighter text-[var(--text-primary)] tabular-nums italic uppercase drop-shadow-md">
                    {timeLeft || "Synchronizing..."}
                  </div>
                  <p className="text-[var(--text-secondary)] font-bold text-[10px] uppercase tracking-widest opacity-40">Unlocking temporal payload</p>
                </div>

                {/* Progress Bar */}
                <div className="w-full px-4">
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${unlockProgress}%` }}
                      className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 rounded-full shadow-[0_0_15px_rgba(37,99,235,0.5)]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  {emojis.slice(0, 3).map(e => (
                    <button key={e} onClick={(ev) => { ev.stopPropagation(); handleReact(e); }} className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-lg">
                      {e}
                    </button>
                  ))}
                  <button 
                    onClick={(ev) => { ev.stopPropagation(); setShowReactionPicker(!showReactionPicker); }}
                    className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors"
                  >
                    <Smile className="w-5 h-5 text-blue-500" />
                  </button>
                </div>
              </motion.div>

              <AnimatePresence>
                {showReactionPicker && (
                  <motion.div 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 20, opacity: 0 }}
                    className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 bg-[var(--bg-surface)] border border-[var(--border-color)] p-2 rounded-2xl shadow-2xl flex gap-2"
                  >
                    {emojis.map(e => (
                      <button key={e} onClick={(ev) => { ev.stopPropagation(); handleReact(e); }} className="hover:scale-125 transition-transform p-1 text-2xl">
                        {e}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="space-y-6"
            >
              <div>
                <div className="flex items-center gap-2 mb-3">
                   <div className="px-2 py-0.5 bg-blue-600 text-[8px] text-white font-black uppercase rounded tracking-widest">Released</div>
                   <h3 className="text-2xl font-black text-[var(--text-primary)] uppercase tracking-tight italic group-hover:text-blue-600 transition-colors">
                    {capsule.title}
                  </h3>
                </div>
                <div className="text-[var(--text-primary)] text-sm leading-relaxed whitespace-pre-wrap font-medium opacity-80 border-l-4 border-blue-600/30 pl-4 py-1">
                  {capsule.message}
                </div>
              </div>

              {/* Prediction Section (New) */}
              {capsule.prediction && (
                <div className="bg-amber-600/5 border border-amber-600/20 rounded-2xl p-4 space-y-2 group/prediction">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-amber-500">Historical Prediction</span>
                  </div>
                  <p className="text-sm font-bold text-[var(--text-primary)] italic opacity-90 px-1">
                    "{capsule.prediction}"
                  </p>
                  <p className="text-[9px] font-black uppercase tracking-widest text-[var(--text-secondary)] opacity-40 text-right">- Recorded on {new Date(capsule.createdAt).toLocaleDateString()}</p>
                </div>
              )}

              {/* Music Integration UI */}
              {capsule.musicUrl && (
                <div className="bg-gradient-to-r from-blue-600/10 to-purple-600/10 border border-blue-600/20 rounded-2xl p-4 flex items-center gap-4 group/music">
                  <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/30 animate-pulse">
                    <Play className="w-6 h-6 text-white fill-white" />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Now Resonating</p>
                    <p className="text-sm font-bold text-[var(--text-primary)] truncate italic">Interstellar Theme (Chronos Mix)</p>
                  </div>
                  <div className="flex gap-1">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="w-1 bg-blue-600 rounded-full animate-wave" style={{ height: '12px', animationDelay: `${i * 0.1}s` }} />
                    ))}
                  </div>
                </div>
              )}

              {/* Voice Note Player (New) */}
              {capsule.voiceNoteUrl && (
                <div className="bg-[var(--bg-main)] border border-[var(--border-color)] rounded-xl p-4 flex items-center gap-4 group/audio">
                  <button className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20">
                    <Play className="w-5 h-5 ml-1" />
                  </button>
                  <div className="flex-1 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Voice Resonance Capture</span>
                      <span className="text-[10px] font-black text-[var(--text-secondary)] opacity-40 uppercase tracking-widest">0:00 / 2:45</span>
                    </div>
                    <div className="h-1.5 bg-[var(--border-color)] rounded-full overflow-hidden flex items-center gap-0.5 px-1">
                      {[...Array(20)].map((_, i) => (
                        <div key={i} className="h-1 flex-1 bg-blue-600/20 rounded-full animate-pulse" style={{ animationDelay: `${i * 0.1}s`, height: `${Math.random() * 80 + 20}%` }} />
                      ))}
                    </div>
                  </div>
                  <Mic className="w-5 h-5 text-blue-600 opacity-20 group-hover/audio:opacity-60 transition-opacity" />
                </div>
              )}
              
              <div className="flex items-center justify-between mt-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-md">
                  <Sparkles className="w-3.5 h-3.5 text-green-500" />
                  <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">Authenticity Verified</span>
                </div>
                {capsule.parentCapsule && (
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-md">
                    <Zap className="w-3 h-3 text-amber-500" />
                    <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Part of Chain</span>
                  </div>
                )}
                <p className="text-[10px] text-[var(--text-secondary)] font-black uppercase tracking-widest opacity-40">Released globally on {new Date(capsule.unlockDate).toLocaleDateString()}</p>
              </div>
            </motion.div>
          )}
        </div>

        {/* Action Bar */}
        <div className="px-6 py-4 border-t border-[var(--border-color)] bg-[var(--bg-main)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <button 
                onClick={handleLike} 
                className="group flex items-center gap-2 hover:opacity-80 transition-opacity"
              >
                <Heart className={`w-4 h-4 transition-colors ${hasLiked ? 'fill-blue-600 text-blue-600' : 'text-[var(--text-secondary)] opacity-40 group-hover:text-blue-600'}`} />
                <span className="text-[10px] font-black text-[var(--text-secondary)] opacity-60 group-hover:text-blue-600 transition-colors uppercase tracking-widest">{likes.length} + {reactions.length} Vibes</span>
              </button>
              
              <button 
                onClick={() => !isLocked && setShowComments(!showComments)} 
                disabled={isLocked}
                className={`group flex items-center gap-2 transition-opacity ${isLocked ? 'opacity-20 cursor-not-allowed' : 'hover:opacity-80'}`}
              >
                <MessageCircle className="w-4 h-4 text-[var(--text-secondary)] opacity-40 group-hover:text-blue-600 transition-colors" />
                <span className="text-[10px] font-black text-[var(--text-secondary)] opacity-60 group-hover:text-blue-600 transition-colors uppercase tracking-widest">{comments.length} Thoughts</span>
              </button>

              <button 
                onClick={() => setShowReplyInput(!showReplyInput)} 
                className={`group flex items-center gap-2 transition-opacity hover:opacity-80`}
              >
                <Zap className="w-4 h-4 text-[var(--text-secondary)] opacity-40 group-hover:text-amber-500 transition-colors" />
                <span className="text-[10px] font-black text-[var(--text-secondary)] opacity-60 group-hover:text-amber-500 transition-colors uppercase tracking-widest">Connect</span>
              </button>

              {/* Reactions Display */}
              <div className="flex -space-x-1.5 overflow-hidden">
                {reactions.slice(0, 5).map((r, i) => (
                  <span key={i} className="text-sm scale-110 drop-shadow-sm" style={{ zIndex: 10 - i }}>{r.emoji}</span>
                ))}
                {reactions.length > 5 && (
                  <span className="text-[9px] font-black pl-2 text-[var(--text-secondary)]">+{reactions.length - 5}</span>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-1.5 text-[10px] text-blue-600 font-black uppercase tracking-widest opacity-80 backdrop-blur-sm px-2 py-1 bg-blue-600/5 rounded-md border border-blue-600/10">
              <Shield className="w-3.5 h-3.5" />
              <span>Secure Vault Phase</span>
            </div>
          </div>
        </div>

        {/* Reply Section */}
        {showReplyInput && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="border-t border-[var(--border-color)] bg-[var(--bg-surface)] p-4"
          >
            <form onSubmit={handleReply} className="space-y-4">
              <div className="flex items-start gap-4">
                 <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20">
                   <Zap className="w-4 h-4" />
                 </div>
                 <div className="flex-1">
                    <p className="text-[9px] font-black uppercase tracking-widest text-amber-500 mb-1">Timeline Continuity Protocol</p>
                    <textarea 
                      rows={2}
                      className="w-full bg-[var(--bg-main)] border border-[var(--border-color)] rounded-xl p-3 text-xs focus:ring-1 focus:ring-amber-500 outline-none resize-none"
                      placeholder="Add a future follow-up to this capsule chain..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                    />
                 </div>
              </div>
              <div className="flex justify-end gap-3">
                 <button type="button" onClick={() => setShowReplyInput(false)} className="px-4 py-2 text-[9px] font-black uppercase text-[var(--text-secondary)]">Cancel</button>
                 <button 
                  type="submit" 
                  disabled={loadingReply || !replyText.trim()}
                  className="px-6 py-2 bg-amber-500 text-white rounded-lg text-[9px] font-black uppercase tracking-widest shadow-lg shadow-amber-500/20 disabled:opacity-50"
                 >
                   {loadingReply ? "Synchronizing..." : "Archive Reply"}
                 </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Comments Section */}
        {showComments && (
          <div className="border-t border-[var(--border-color)] bg-[var(--bg-surface)] overflow-hidden transition-colors duration-300">
            <div className="p-6 max-h-72 overflow-y-auto space-y-4 custom-scrollbar">
              {comments.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-[var(--text-secondary)] text-[10px] font-black uppercase tracking-widest opacity-40">No transmission records found. Initialize response below.</p>
                </div>
              ) : (
                comments.map((cmd) => (
                  <div key={cmd._id} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100/10 border border-blue-600/20 text-blue-600 flex items-center justify-center text-xs font-black shrink-0">
                      {cmd.user?.name?.charAt(0)}
                    </div>
                    <div className="bg-[var(--bg-main)] border border-[var(--border-color)] rounded-xl rounded-tl-none px-4 py-3 flex-1 shadow-sm">
                      <p className="text-[10px] font-black text-blue-600 uppercase tracking-tighter mb-0.5">{cmd.user?.name}</p>
                      <p className="text-[var(--text-primary)] text-sm font-medium opacity-80 leading-relaxed">{cmd.text}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
            
            <form onSubmit={handleAddComment} className="p-4 border-t border-[var(--border-color)] bg-[var(--bg-main)]">
              <div className="flex items-center gap-3">
                <input 
                  type="text" 
                  placeholder="Draft encrypted response..." 
                  className="flex-1 bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-lg px-4 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all placeholder-[var(--text-secondary)] opacity-80 font-black uppercase tracking-tighter"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                />
                <button 
                  type="submit" 
                  disabled={!newComment.trim()} 
                  className="p-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-600/20"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}