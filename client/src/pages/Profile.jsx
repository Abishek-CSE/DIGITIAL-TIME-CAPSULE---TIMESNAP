import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { Lock, Grid, BookOpen, UserPlus, UserCheck, MessageSquare, Clock, MapPin, Calendar, Edit3, Globe, ExternalLink, Sun, Moon, Play, Flame, Zap, Sparkles, Smile } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import EditProfileModal from "../components/EditProfileModal";

export default function Profile() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [capsules, setCapsules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isFollowing, setIsFollowing] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const [hasRequested, setHasRequested] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/auth/profile/${username}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(data);
      
      const isFav = data.followers.some(f => f._id === currentUser._id);
      const isReq = data.followRequests.some(r => r._id === currentUser._id);
      setIsFollowing(isFav);
      setHasRequested(isReq);

      // Fetch capsules (archived records)
      const capsulesRes = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/capsules/user/${username}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCapsules(capsulesRes.data);
    } catch (err) {
      setError(err.response?.data?.message || "User not found");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (username && username !== "undefined") {
      fetchProfile();
    } else {
      setError("Identity synchronization interrupted: Username missing from system parameters.");
      setLoading(false);
    }
  }, [username]);

  const handleFollow = async () => {
    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/network/request/${profile._id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (data.message.includes("request")) {
        setHasRequested(true);
      } else {
        setIsFollowing(true);
        setProfile(prev => ({ ...prev, followers: [...prev.followers, currentUser] }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUnfollow = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/network/decline/${profile._id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsFollowing(false);
      setHasRequested(false);
      setProfile(prev => ({ 
        ...prev, 
        followers: prev.followers.filter(f => f._id !== currentUser._id) 
      }));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-main)]">
      <div className="w-10 h-10 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin"></div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-main)] p-6 text-center">
      <h2 className="text-2xl font-black text-[var(--text-primary)] mb-2 uppercase tracking-tighter">Identity Not Synced</h2>
      <p className="text-[var(--text-secondary)] font-black uppercase tracking-widest text-[10px] bg-[var(--bg-surface)] border border-[var(--border-color)] px-4 py-1.5 rounded-full">{error}</p>
      <Link to="/dashboard" className="mt-8 btn-primary px-8 py-3">Return to Nexus</Link>
    </div>
  );

  const isMe = currentUser.username === username;
  const canSeePosts = !profile.isPrivate || isFollowing || isMe;

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] pb-20 overflow-x-hidden transition-colors duration-300">
      {/* Header Nav */}
      <nav className="sticky top-0 z-30 bg-[var(--bg-surface)] backdrop-blur-md border-b border-[var(--border-color)] py-4 px-6 mb-8 transition-colors duration-300">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            <span className="text-lg font-black tracking-tighter uppercase text-[var(--text-primary)]">TimeSnap</span>
          </Link>
          <div className="flex items-center gap-4">
             <button 
                onClick={toggleTheme}
                className="p-2 text-[var(--text-secondary)] hover:text-blue-600 transition-colors rounded-lg hover:bg-[var(--bg-main)]"
             >
                {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
             </button>
             <Link to="/chat" className="p-2 hover:bg-[var(--bg-main)] rounded-lg transition-colors">
               <MessageSquare className="w-5 h-5 text-[var(--text-secondary)]" />
             </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6">
        {/* Profile Info */}
        <div className="flex flex-col md:flex-row gap-8 md:gap-16 mb-12 items-center md:items-start text-center md:text-left">
          <div className="relative">
            <div className="w-24 md:w-40 h-24 md:h-40 rounded-full bg-[var(--bg-surface)] flex items-center justify-center font-black text-[var(--text-secondary)] border border-[var(--border-color)] shadow-inner overflow-hidden">
               <span className="text-5xl md:text-7xl">{profile?.name?.charAt(0) || "@"}</span>
            </div>
          </div>

          <div className="flex-grow space-y-6 w-full">
            <div className="flex flex-col md:flex-row md:items-center gap-4 justify-center md:justify-start">
              <h2 className="text-2xl font-black text-[var(--text-primary)] leading-none">@{profile.username}</h2>
              <div className="flex gap-2 justify-center md:justify-start">
                {isMe ? (
                  <button onClick={() => setIsEditModalOpen(true)} className="px-6 py-2 rounded-lg bg-[var(--text-primary)] text-[var(--bg-surface)] hover:opacity-90 font-bold text-xs transition-opacity flex items-center gap-2 uppercase tracking-widest">
                    <Edit3 className="w-4 h-4" /> Edit Profile
                  </button>
                ) : isFollowing ? (
                  <button 
                    onClick={handleUnfollow}
                    className="px-6 py-2 rounded-lg bg-[var(--bg-surface)] hover:bg-red-500/10 text-[var(--text-primary)] hover:text-red-500 font-bold text-xs transition-colors flex items-center gap-2 border border-[var(--border-color)] uppercase tracking-widest"
                  >
                    <UserCheck className="w-4 h-4" /> Following
                  </button>
                ) : hasRequested ? (
                  <button 
                    onClick={handleUnfollow}
                    className="px-6 py-2 rounded-lg bg-[var(--bg-surface)] text-[var(--text-secondary)] font-bold text-xs uppercase tracking-widest border border-[var(--border-color)]"
                  >
                    Requested
                  </button>
                ) : (
                  <button 
                    onClick={handleFollow}
                    className="px-8 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors shadow-sm flex items-center gap-2 uppercase tracking-widest"
                  >
                    <UserPlus className="w-4 h-4" /> Follow
                  </button>
                )}
              </div>
            </div>

            <div className="flex justify-center md:justify-start gap-8 border-y md:border-none border-[var(--border-color)] py-4 md:py-0">
              <div className="flex flex-col items-center">
                <span className="font-black text-[var(--text-primary)] text-lg">{capsules.length}</span>
                <span className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Archived</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-1">
                   <Flame className={`w-4 h-4 ${profile.streaks?.current > 0 ? 'text-orange-500 fill-orange-500' : 'text-slate-400'}`} />
                   <span className="font-black text-[var(--text-primary)] text-lg">{profile.streaks?.current || 0}</span>
                </div>
                <span className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Streak</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-1 text-blue-600 font-black">
                   <Zap className="w-4 h-4 fill-current" />
                   <span className="text-lg">{profile.xp || 0}</span>
                </div>
                <span className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">XP Hub</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="font-black text-[var(--text-primary)] text-lg">{profile.followers?.length || 0}</span>
                <span className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Network</span>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="font-black text-[var(--text-primary)]">{profile.name}</p>
                <p className="text-sm text-[var(--text-secondary)] font-medium leading-relaxed max-w-md mx-auto md:mx-0 mt-1">
                  {profile.bio || "No bio available in system database."}
                </p>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 justify-center md:justify-start">
                 {profile.location && (
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                       <MapPin className="w-3.5 h-3.5" /> {profile.location}
                    </div>
                 )}
                 {profile.website && (
                    <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600 uppercase tracking-wider">
                       <Globe className="w-3.5 h-3.5" /> 
                       <a href={profile.website} target="_blank" rel="noreferrer" className="hover:underline flex items-center gap-1">
                          {profile.website.replace(/(^\w+:|^)\/\//, '')} <ExternalLink className="w-2.5 h-2.5" />
                       </a>
                    </div>
                 )}
                 <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-secondary)] opacity-60 uppercase tracking-wider">
                    <Calendar className="w-3.5 h-3.5" /> Joined {new Date(profile.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                 </div>
              </div>
            </div>
          </div>
        </div>

        {/* Badges Section */}
        {profile.badges && profile.badges.length > 0 && (
          <div className="flex flex-wrap gap-3 mb-12 justify-center md:justify-start">
            {profile.badges.map((badge, idx) => (
              <div key={idx} className="flex items-center gap-2 px-4 py-2 bg-blue-600/5 border border-blue-600/10 rounded-xl">
                 <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                 <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{badge}</span>
              </div>
            ))}
          </div>
        )}

        {/* Content Section */}
        <div className="border-t border-[var(--border-color)] pt-8">
           <div className="flex justify-center gap-12 mb-8">
              <button className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-blue-600 border-t-2 border-blue-600 -mt-[33px] pt-4">
                <Grid className="w-4 h-4" /> Records
              </button>
           </div>

           {!canSeePosts ? (
             <div className="py-20 flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-full flex items-center justify-center mb-4 text-[var(--text-secondary)] opacity-20">
                   <Lock className="w-8 h-8" />
                </div>
                <h3 className="font-black text-[var(--text-primary)] mb-1 uppercase tracking-widest">Private Identity</h3>
                <p className="text-sm text-[var(--text-secondary)] font-bold uppercase tracking-widest">Follow to view user data records</p>
             </div>
           ) : (
             <div className="grid grid-cols-3 gap-1 md:gap-8">
                {capsules.length === 0 ? (
                   <div className="col-span-3 py-20 text-center flex flex-col items-center">
                      <BookOpen className="w-12 h-12 text-slate-200 mb-4" />
                      <p className="text-sm font-black text-slate-300 uppercase tracking-widest">No records synchronized.</p>
                   </div>
                ) : (
                   capsules.map(post => (
                    <motion.div 
                      key={post._id}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => navigate(`/capsule/${post._id}`)}
                      className="aspect-square bg-[var(--bg-surface)] rounded-xl overflow-hidden cursor-pointer relative group border border-[var(--border-color)]"
                    >
                      {post.status === "locked" ? (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--bg-main)]">
                           <Lock className="w-8 h-8 text-[var(--text-secondary)] opacity-20" />
                           <span className="text-[8px] font-black text-[var(--text-secondary)] uppercase mt-2 opacity-40">Locked</span>
                        </div>
                      ) : (
                        <>
                          {post.mediaUrl && post.mediaUrl.match(/\.(mp4|webm|ogg)$/) ? (
                            <div className="w-full h-full relative">
                               <video 
                                  src={post.mediaUrl} 
                                  className="w-full h-full object-cover grayscale-[0.2] transition-transform group-hover:scale-105"
                               />
                               <div className="absolute top-2 right-2 p-1 bg-black/50 backdrop-blur-md rounded-lg text-white">
                                  <Play className="w-4 h-4 fill-current" />
                               </div>
                            </div>
                          ) : (
                            <img 
                              src={post.mediaUrl || "https://images.unsplash.com/photo-1614850523296-d8c1af93d400?auto=format&fit=crop&q=80&w=500"} 
                              alt="record" 
                              className="w-full h-full object-cover transition-transform group-hover:scale-110" 
                            />
                          )}
                        </>
                      )}
                      
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-6">
                        <div className="flex items-center gap-2 font-black">
                          <Grid className="w-5 h-5 fill-current" /> {post.likes?.length || 0}
                        </div>
                        {post.reactions && post.reactions.length > 0 && (
                          <div className="flex items-center gap-2 font-black">
                            <Smile className="w-5 h-5 fill-current" /> {post.reactions.length}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))
                )}
             </div>
           )}
        </div>
      </main>

      <AnimatePresence>
        {isEditModalOpen && (
          <EditProfileModal 
            isOpen={isEditModalOpen} 
            onClose={() => setIsEditModalOpen(false)} 
            profile={profile}
            onUpdate={(updated) => {
              setProfile(updated);
              // Also update the local user if it's me
              if (currentUser._id === updated._id) {
                localStorage.setItem("user", JSON.stringify({ ...currentUser, ...updated }));
              }
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
