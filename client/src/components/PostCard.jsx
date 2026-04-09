import { useState } from "react";
import { Heart, MessageCircle, Share2, MoreHorizontal, MessageSquare, Send, Play, Pause, Volume2, VolumeX } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { Link } from "react-router-dom";

export default function PostCard({ post, fetchFeed }) {
  const [isLiked, setIsLiked] = useState(post.likes.includes(JSON.parse(localStorage.getItem("user"))._id));
  const [likesCount, setLikesCount] = useState(post.likes.length);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const { theme } = useTheme();

  const handleLike = async () => {
    try {
      const token = localStorage.getItem("token");
      setIsLiked(!isLiked);
      setLikesCount(prev => (isLiked ? prev - 1 : prev + 1));
      await axios.put(`${import.meta.env.VITE_API_BASE_URL}/posts/${post._id}/like`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/posts/${post._id}/comment`, 
        { text: commentText },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCommentText("");
      fetchFeed(); // Refresh feed to show new comment
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRepost = async () => {
    try {
      const token = localStorage.getItem("token");
      setLoading(true);
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/posts/${post._id}/repost`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchFeed(); // Refresh feed to see the repost
      alert("Post shared successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to share post.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-sm transition-colors duration-300"
    >
      {/* Header */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-[var(--border-color)]">
        <Link to={`/profile/${post.user.username}`} className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-600 border border-blue-200">
            {post.user.name.charAt(0)}
          </div>
          <div>
            <h4 className="text-sm font-bold text-[var(--text-primary)] leading-tight">@{post.user.username}</h4>
            <p className="text-[10px] font-bold text-[var(--text-secondary)] flex items-center gap-1 uppercase tracking-wider">
               Post System &bull; Active
            </p>
          </div>
        </Link>
        <button className="p-2 hover:bg-[var(--bg-main)] rounded-lg transition-colors text-[var(--text-secondary)]">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Media Content */}
      <div className="aspect-square bg-[var(--bg-main)] overflow-hidden border-b border-[var(--border-color)] relative group">
        {post.mediaType === "video" || post.videoUrl ? (
          <div className="w-full h-full relative cursor-pointer" onClick={() => setIsPlaying(!isPlaying)}>
            <video 
              src={post.videoUrl} 
              className="w-full h-full object-cover" 
              autoPlay={isPlaying}
              loop 
              muted={isMuted}
              playsInline
            />
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
              {isPlaying ? <Pause className="w-12 h-12 text-white" /> : <Play className="w-12 h-12 text-white" />}
            </div>
            <button 
              onClick={(e) => { e.stopPropagation(); setIsMuted(!isMuted); }}
              className="absolute bottom-4 right-4 p-2 bg-black/50 rounded-full text-white backdrop-blur-sm"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        ) : post.imageUrl ? (
          <img 
            src={post.imageUrl} 
            alt="post" 
            className="w-full h-full object-cover select-none" 
            onDoubleClick={handleLike}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center p-8 text-center bg-gradient-to-br from-blue-500/5 to-purple-500/5">
             <p className="text-lg font-medium text-[var(--text-primary)] italic">"{post.caption}"</p>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-4">
            <button 
              onClick={handleLike}
              className={`transition-all hover:scale-110 ${isLiked ? "text-red-500 fill-red-500" : "text-slate-600 hover:text-red-500"}`}
            >
              <Heart className={`w-6 h-6 ${isLiked ? "fill-current" : ""}`} />
            </button>
            <button 
              onClick={() => setShowComments(!showComments)}
              className="text-[var(--text-secondary)] hover:text-blue-600 transition-all hover:scale-110"
            >
              <MessageCircle className="w-6 h-6" />
            </button>
            <button 
              onClick={handleRepost}
              disabled={loading}
              className="text-[var(--text-secondary)] hover:text-blue-600 transition-all hover:scale-110 disabled:opacity-50"
              title="Repost to your feed"
            >
              <Share2 className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Likes & Caption */}
        <div className="space-y-1.5">
          <p className="text-sm font-black text-[var(--text-primary)]">{likesCount.toLocaleString()} likes</p>
          <p className="text-sm text-[var(--text-secondary)] font-medium leading-relaxed">
             <span className="font-bold mr-2 text-[var(--text-primary)]">@{post.user.username}</span>
             {post.caption}
          </p>
          
          {post.comments.length > 0 && (
            <button 
              onClick={() => setShowComments(!showComments)}
              className="text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-blue-600 transition-colors"
            >
              View all {post.comments.length} comments
            </button>
          )}

          <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest pt-1">
            {new Date(post.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Comments Section */}
      <AnimatePresence>
        {showComments && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-[var(--bg-main)] border-t border-[var(--border-color)]"
          >
            <div className="p-4 space-y-4 max-h-60 overflow-y-auto">
              {post.comments.map((comment, i) => (
                <div key={i} className="flex gap-3 items-start group">
                  <div className="w-6 h-6 rounded-full bg-[var(--border-color)] flex items-center justify-center text-[10px] font-bold text-[var(--text-secondary)]">
                    {comment.user.name.charAt(0)}
                  </div>
                  <div className="flex-grow">
                    <p className="text-sm text-[var(--text-secondary)] font-medium">
                       <span className="font-bold mr-2 text-[var(--text-primary)] text-xs">@{comment.user.username}</span>
                       {comment.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleComment} className="p-3 border-t border-[var(--border-color)] flex gap-2">
              <input 
                type="text" 
                placeholder="Add a comment..."
                className="flex-grow bg-transparent border-none focus:ring-0 text-sm font-medium text-[var(--text-primary)] placeholder-[var(--text-secondary)]/50"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />
              <button 
                type="submit" 
                disabled={loading}
                className="px-3 py-1.5 text-xs font-black text-blue-600 hover:text-blue-800 disabled:opacity-50"
              >
                {loading ? "..." : "POST"}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
