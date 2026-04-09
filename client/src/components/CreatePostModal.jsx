import { useState } from "react";
import { X, Image as ImageIcon, Send, Loader2, Camera } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import CameraCapture from "./CameraCapture";

export default function CreatePostModal({ isOpen, onClose, fetchFeed }) {
  const [caption, setCaption] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [mediaType, setMediaType] = useState("image");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/posts`,
        { caption, imageUrl, videoUrl, mediaType },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchFeed();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create post");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden transition-colors duration-300"
      >
        <div className="px-6 py-4 border-b border-[var(--border-color)] flex items-center justify-between">
          <h3 className="text-xl font-bold text-[var(--text-primary)]">New Post</h3>
          <button onClick={onClose} className="p-2 hover:bg-[var(--bg-main)] rounded-full transition-colors text-[var(--text-secondary)]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleCreatePost} className="p-6 space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm font-bold rounded-lg">
              {error}
            </div>
          )}

          <div className="space-y-4">
            {/* Media Type Selector */}
            <div className="flex gap-2 p-1 bg-[var(--bg-main)] rounded-lg border border-[var(--border-color)]">
              {["image", "video", "text"].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setMediaType(type)}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-md uppercase tracking-wider transition-all ${
                    mediaType === type
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            {mediaType === "image" && (
              <div className="space-y-2">
                <label className="text-sm font-bold text-[var(--text-secondary)]">Image URL</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[var(--text-secondary)] group-focus-within:text-blue-600 transition-colors">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <input
                    type="text"
                    placeholder="https://images.unsplash.com/..."
                    className="enterprise-input pl-11 pr-12"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                  />
                  <button 
                    type="button"
                    onClick={() => setIsCameraOpen(true)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-[var(--text-secondary)] hover:text-blue-600 transition-colors"
                    title="Open Camera"
                  >
                    <Camera className="w-5 h-5" />
                  </button>
                </div>
                {imageUrl && (
                  <div className="mt-2 rounded-xl overflow-hidden border border-[var(--border-color)] max-h-42 shadow-inner bg-black/5 relative group">
                    <img src={imageUrl} alt="preview" className="w-full h-full object-contain mx-auto" />
                    <button 
                      type="button"
                      onClick={() => setImageUrl("")}
                      className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-black/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {mediaType === "video" && (
              <div className="space-y-2">
                <label className="text-sm font-bold text-[var(--text-secondary)]">Video URL</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[var(--text-secondary)] group-focus-within:text-blue-600 transition-colors">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <input
                    type="text"
                    placeholder="Direct MP4/WebM URL..."
                    className="enterprise-input pl-11"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                  />
                </div>
                {videoUrl && (
                  <div className="mt-2 rounded-xl overflow-hidden border border-[var(--border-color)] max-h-48 bg-black/5">
                    <video src={videoUrl} className="w-full h-full object-contain" />
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-bold text-[var(--text-secondary)]">Caption</label>
              <textarea
                placeholder="Write a caption..."
                className="enterprise-input min-h-[120px] resize-none py-3"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-3 flex items-center justify-center gap-2 group"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                Share Post
              </>
            )}
          </button>
        </form>
      </motion.div>

      <AnimatePresence>
        {isCameraOpen && (
          <CameraCapture 
            onClose={() => setIsCameraOpen(false)}
            onCapture={(dataUrl) => {
              setImageUrl(dataUrl);
              setMediaType("image");
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
