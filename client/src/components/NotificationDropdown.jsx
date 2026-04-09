import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Lock, Unlock, Zap, Shield, Sparkles, MessageSquare, Clock, Globe } from "lucide-react";
import axios from "axios";

export default function NotificationDropdown({ isOpen, onClose }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/notifications`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications(res.data);
    } catch (err) {
      console.error("Error fetching notifications", err);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.patch(`${import.meta.env.VITE_API_BASE_URL}/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error("Error marking notification as read", err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="absolute top-16 right-0 w-80 md:w-96 bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-2xl shadow-2xl z-50 overflow-hidden backdrop-blur-xl">
      <div className="p-4 border-b border-[var(--border-color)] flex justify-between items-center bg-[var(--bg-main)]">
        <h3 className="text-xs font-black uppercase tracking-widest text-[var(--text-primary)] flex items-center gap-2">
          <Bell className="w-3.5 h-3.5 text-blue-600" /> System Alerts
        </h3>
        <button onClick={onClose} className="text-[10px] font-black uppercase text-[var(--text-secondary)] opacity-40 hover:opacity-100 transition-opacity">Clear View</button>
      </div>

      <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
        {loading && notifications.length === 0 ? (
          <div className="p-10 text-center space-y-4">
             <div className="w-10 h-10 border-2 border-blue-600/30 border-t-blue-600 rounded-full animate-spin mx-auto" />
             <p className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Synchronizing feeds...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-10 text-center opacity-40">
             <Clock className="w-12 h-12 mx-auto mb-4 text-[var(--text-secondary)]" />
             <p className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">No active transmissions.</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-color)]">
            {notifications.map((n) => (
              <div 
                key={n._id} 
                onClick={() => markAsRead(n._id)}
                className={`p-4 hover:bg-[var(--bg-main)] transition-colors cursor-pointer group relative ${!n.isRead ? 'bg-blue-600/5' : ''}`}
              >
                {!n.isRead && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.5)]" />}
                <div className="flex gap-4">
                   <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-lg ${
                     n.type === 'unlock' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 
                     n.type === 'reminder' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                     n.type === 'system' ? 'bg-purple-500/10 text-purple-500 border border-purple-500/20' :
                     'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                   }`}>
                     {n.type === 'unlock' ? <Unlock className="w-5 h-5" /> : 
                      n.type === 'reminder' ? <Clock className="w-5 h-5" /> :
                      n.type === 'system' ? <Sparkles className="w-5 h-5" /> :
                      <Bell className="w-5 h-5" />}
                   </div>
                   <div className="flex-1 space-y-1">
                      <div className="flex justify-between items-start">
                         <h4 className={`text-xs font-black uppercase tracking-tight group-hover:text-blue-600 transition-colors ${!n.isRead ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>
                           {n.title}
                         </h4>
                         <span className="text-[8px] font-black text-[var(--text-secondary)] opacity-60 uppercase">{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="text-[10px] font-medium text-[var(--text-secondary)] leading-relaxed">
                        {n.message}
                      </p>
                   </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-3 bg-[var(--bg-main)] text-center border-t border-[var(--border-color)]">
         <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[var(--text-secondary)] opacity-40">Timeline Sync Protocol v2.4</p>
      </div>
    </div>
  );
}
