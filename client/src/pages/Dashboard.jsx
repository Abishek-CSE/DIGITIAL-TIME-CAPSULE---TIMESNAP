import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { LogOut, Plus, Shield, MessageSquare, Aperture, FileText, Clock, User as UserIcon, MapPin, Globe, Edit3, Sun, Moon, Lock } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import CapsuleCard from "../components/CapsuleCard";
import CreateCapsuleModal from "../components/CreateCapsuleModal";
import EditProfileModal from "../components/EditProfileModal";
import NotificationDropdown from "../components/NotificationDropdown";
import { Bell } from "lucide-react";

export default function Dashboard() {
  const [feed, setFeed] = useState([]);
  const [stories, setStories] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCapsuleModalOpen, setIsCapsuleModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [viewMode, setViewMode] = useState("feed");
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user") || "{}"));
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const fetchFeed = async () => {
    try {
      const token = localStorage.getItem("token");
      let endpoint = "/capsules/feed";
      if (viewMode === "explore") endpoint = "/capsules/feed?mode=explore";
      else if (viewMode === "trending") endpoint = "/capsules/feed?mode=trending";
      else if (viewMode === "archives") endpoint = "/capsules";
      
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFeed(res.data);
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
      console.error(err);
    }
  };

  const fetchStories = async () => {
    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/stories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStories(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/notifications`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUnreadNotifications(data.filter(n => !n.isRead).length);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchFeed();
    fetchStories();
    fetchUnreadCount();
    const interval = setInterval(() => { 
      fetchFeed(); 
      fetchUnreadCount(); 
    }, 60000);
    
    // Check if username is missing for profile completion
    if (!user.username) {
      setIsEditModalOpen(true);
    }

    return () => clearInterval(interval);
  }, [viewMode, user.username]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/auth");
  };

  const handleProfileUpdate = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] relative font-sans overflow-x-hidden transition-colors duration-300">

      {/* Top Navbar */}
      <nav className="fixed top-0 w-full z-40 bg-[var(--bg-surface)] border-b border-[var(--border-color)] py-3 shadow-sm transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-4 md:px-6 flex justify-between items-center">
          <Link to="/dashboard" className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            <span className="text-xl font-bold tracking-tight text-[var(--text-primary)]">TimeSnap</span>
          </Link>

          {/* Navigation Icons */}
          <div className="flex items-center gap-5">
            <Link to="/stories" className="text-[var(--text-secondary)] hover:text-blue-600 transition-colors p-2 rounded-lg hover:bg-[var(--bg-main)]">
               <Aperture className="w-5 h-5" />
            </Link>
            <Link to="/notes" className="text-[var(--text-secondary)] hover:text-blue-600 transition-colors p-2 rounded-lg hover:bg-[var(--bg-main)]">
               <FileText className="w-5 h-5" />
            </Link>
            <Link to="/chat" className="text-[var(--text-secondary)] hover:text-blue-600 transition-colors p-2 rounded-lg hover:bg-[var(--bg-main)] relative">
               <MessageSquare className="w-5 h-5" />
               <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-[var(--bg-surface)]"></span>
            </Link>
            <Link to={user.username ? `/profile/${user.username}` : "/dashboard"} className="text-[var(--text-secondary)] hover:text-blue-600 transition-colors p-2 rounded-lg hover:bg-[var(--bg-main)]">
               <UserIcon className="w-5 h-5" />
            </Link>

            <div className="relative">
              <button 
                onClick={() => setIsNotificationOpen(!isNotificationOpen)} 
                className="text-[var(--text-secondary)] hover:text-blue-600 transition-colors p-2 rounded-lg hover:bg-[var(--bg-main)]"
              >
                 <Bell className="w-5 h-5" />
                 {unreadNotifications > 0 && (
                   <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-blue-600 text-[10px] text-white flex items-center justify-center rounded-full font-black ring-2 ring-[var(--bg-surface)]">
                     {unreadNotifications}
                   </span>
                 )}
              </button>
              <NotificationDropdown 
                isOpen={isNotificationOpen} 
                onClose={() => setIsNotificationOpen(false)} 
              />
            </div>
            
            <div className="w-px h-5 bg-[var(--border-color)] mx-1"></div>
            
            <button 
              onClick={toggleTheme}
              className="text-[var(--text-secondary)] hover:text-blue-600 transition-colors p-2 rounded-lg hover:bg-[var(--bg-main)]"
              title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            >
              {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>

            <button onClick={handleLogout} className="text-[var(--text-secondary)] hover:text-red-600 transition-colors p-2 rounded-lg hover:bg-[var(--bg-main)]">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-24 pb-20 px-4 max-w-6xl mx-auto w-full flex flex-col md:flex-row gap-8">
        
        {/* Left/Main Column - Feed */}
        <div className="flex-grow md:w-2/3">
          
          {/* Tabs Navigation (New) */}
          <div className="flex items-center gap-8 mb-8 border-b border-[var(--border-color)] overflow-x-auto no-scrollbar">
            <button 
              onClick={() => setViewMode("feed")}
              className={`pb-4 px-2 text-xs font-black uppercase tracking-[0.2em] transition-all relative ${viewMode === 'feed' ? 'text-blue-600' : 'text-[var(--text-secondary)] opacity-40 hover:opacity-100'}`}
            >
              Chronicle
              {viewMode === 'feed' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 shadow-[0_-2px_10px_rgba(37,99,235,0.5)]" />}
            </button>
            <button 
              onClick={() => setViewMode("explore")}
              className={`pb-4 px-2 text-xs font-black uppercase tracking-[0.2em] transition-all relative ${viewMode === 'explore' ? 'text-amber-500' : 'text-[var(--text-secondary)] opacity-40 hover:opacity-100'}`}
            >
              Explore
              {viewMode === 'explore' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500 shadow-[0_-2px_10px_rgba(245,158,11,0.5)]" />}
            </button>
            <button 
              onClick={() => setViewMode("trending")}
              className={`pb-4 px-2 text-xs font-black uppercase tracking-[0.2em] transition-all relative ${viewMode === 'trending' ? 'text-purple-500' : 'text-[var(--text-secondary)] opacity-40 hover:opacity-100'}`}
            >
              Resonance
              {viewMode === 'trending' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500 shadow-[0_-2px_10px_rgba(168,85,247,0.5)]" />}
            </button>
          </div>
          
          {/* Stories Bar */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-xl p-4 mb-6 flex gap-4 overflow-x-auto scrollbar-hide shadow-sm transition-colors duration-300">
             {/* Add Story */}
             <Link to="/stories" className="flex flex-col items-center gap-2 flex-shrink-0 cursor-pointer group w-16">
               <div className="w-14 h-14 rounded-full border border-dashed border-[var(--border-color)] flex items-center justify-center bg-[var(--bg-main)] group-hover:border-blue-600 transition-all">
                 <Plus className="w-5 h-5 text-[var(--text-secondary)] group-hover:text-blue-600" />
               </div>
               <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.1em]">Create</span>
             </Link>

             {/* Active Stories */}
             {stories.map(story => (
               <Link to="/stories" key={story._id} className="flex flex-col items-center gap-2 flex-shrink-0 cursor-pointer group w-16">
                 <div className="w-14 h-14 rounded-full p-[2px] bg-gradient-to-tr from-yellow-400 to-purple-600 group-hover:scale-105 transition-transform flex items-center justify-center">
                    <div className="w-full h-full rounded-full bg-[var(--bg-surface)] flex items-center justify-center overflow-hidden border border-[var(--bg-surface)]">
                       {story.mediaUrl ? (
                         <img src={story.mediaUrl} alt="story" className="w-full h-full object-cover rounded-full" />
                       ) : (
                         <div className="w-full h-full bg-[var(--bg-main)] rounded-full flex items-center justify-center text-[10px] font-bold text-[var(--text-secondary)] text-center uppercase p-1">
                            {story.content.substring(0,4)}
                         </div>
                       )}
                    </div>
                 </div>
                 <span className="text-[10px] font-bold text-[var(--text-secondary)] truncate w-full text-center uppercase tracking-tighter">{story.user.username || story.user.name.split(' ')[0]}</span>
               </Link>
             ))}
          </div>

          {/* Feed Switch */}
          <div className="flex items-center justify-between mb-6">
             <div className="flex gap-1 bg-[var(--bg-surface)] p-1 rounded-lg border border-[var(--border-color)] hidden sm:flex">
                <button 
                  onClick={() => setViewMode("feed")}
                  className={`px-4 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === "feed" ? "bg-blue-600 text-white shadow-sm" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`}
                >
                  Nexus
                </button>
                <button 
                  onClick={() => setViewMode("explore")}
                  className={`px-4 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === "explore" ? "bg-blue-600 text-white shadow-sm" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`}
                >
                  Discover
                </button>
                <button 
                  onClick={() => setViewMode("archives")}
                  className={`px-4 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === "archives" ? "bg-blue-600 text-white shadow-sm" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`}
                >
                  Archives
                </button>
             </div>
             
             {/* Mobile feed switch fallback */}
              <select 
                className="col-span-full sm:hidden border border-[var(--border-color)] bg-[var(--bg-surface)] py-1.5 px-3 rounded-md text-[10px] font-black text-[var(--text-primary)] focus:outline-none uppercase tracking-widest"
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
              >
                <option value="feed">Nexus Home</option>
                <option value="explore">Discover All</option>
                <option value="archives">Capsule Archive</option>
              </select>

              <div className="flex gap-2">
                <button 
                onClick={() => setIsCapsuleModalOpen(true)}
                className="px-6 py-2.5 text-[10px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-[0.2em] transition-all shadow-lg shadow-blue-600/30 flex items-center gap-2 group"
                >
                  <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" /> Create New Capsule
                </button>
              </div>
          </div>

          {/* Feed Container */}
          <div className="space-y-6">
            {feed.length === 0 ? (
              <div className="enterprise-card py-20 text-center flex flex-col items-center">
                 <div className="w-16 h-16 bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-full flex items-center justify-center mb-4 text-[var(--text-secondary)] opacity-20">
                   <Clock className="w-8 h-8" />
                 </div>
                 <p className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">
                   {viewMode === "feed" ? "No activity detected in your network." : viewMode === "explore" ? "No global records found." : "Archive empty. No record found."}
                 </p>
              </div>
            ) : (
              feed.map((item) => (
                <CapsuleCard key={item._id} capsule={item} fetchFeed={fetchFeed} />
              ))
            )}
          </div>
        </div>

        {/* Right Sidebar - Profile Summary */}
        <div className="hidden md:block md:w-1/3">
           <div className="sticky top-24 enterprise-card p-6">
               <div className="flex items-center gap-4 mb-6 pb-6 border-b border-[var(--border-color)]">
                  <Link to={`/profile/${user.username}`} className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-xl font-black text-blue-700 border border-blue-200 hover:scale-105 transition-transform">
                      {user.name?.charAt(0)}
                  </Link>
                  <div className="flex-1 overflow-hidden">
                    <h3 className="font-bold text-lg text-[var(--text-primary)] leading-tight truncate">{user.name}</h3>
                    <p className="text-[var(--text-secondary)] text-[10px] font-black uppercase tracking-widest truncate">@{user.username || "unset"}</p>
                  </div>
                  <button onClick={() => setIsEditModalOpen(true)} className="p-2 text-[var(--text-secondary)] hover:text-blue-600 transition-colors">
                     <Edit3 className="w-4 h-4" />
                  </button>
               </div>

               <div className="space-y-4 mb-6">
                  {user.location && (
                     <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)] uppercase font-bold tracking-wider">
                        <MapPin className="w-4 h-4 opacity-40" />
                        <span>{user.location}</span>
                     </div>
                  )}
                  {user.website && (
                     <div className="flex items-center gap-3 text-xs text-blue-600 uppercase font-bold tracking-wider">
                        <Globe className="w-4 h-4 opacity-40" />
                        <a href={user.website} target="_blank" rel="noreferrer" className="hover:underline truncate">
                           {user.website.replace(/(^\w+:|^)\/\//, '')}
                        </a>
                     </div>
                  )}
                  <div className="flex justify-between items-center text-[9px] p-3 bg-[var(--bg-main)] rounded-lg border border-[var(--border-color)]">
                    <span className="text-[var(--text-secondary)] font-black uppercase tracking-[0.15em]">Nexus ID Status</span>
                    <span className="text-green-600 font-black flex items-center gap-1 uppercase tracking-widest"><Shield className="w-3 h-3"/> Synchronized</span>
                  </div>
               </div>

              <div className="pt-4 text-[10px] font-black text-slate-400 space-y-2 uppercase tracking-widest">
                 <p>TimeSnap SaaS Ecosystem</p>
                 <div className="flex gap-4 mt-2">
                   <span className="hover:text-blue-600 cursor-pointer transition-colors">Support</span>
                   <span className="hover:text-blue-600 cursor-pointer transition-colors">Privacy</span>
                   <span className="hover:text-blue-600 cursor-pointer transition-colors">Terms</span>
                 </div>
              </div>
           </div>
        </div>
      </main>

      <AnimatePresence>
        {isEditModalOpen && (
          <EditProfileModal 
            isOpen={isEditModalOpen} 
            onClose={() => setIsEditModalOpen(false)} 
            profile={user}
            onUpdate={(updatedData) => setUser(updatedData)}
          />
        )}
        {isCapsuleModalOpen && (
          <CreateCapsuleModal 
            isOpen={isCapsuleModalOpen}
            onClose={() => setIsCapsuleModalOpen(false)}
            fetchCapsules={fetchFeed}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
