import { useState } from "react";
import { X, User, AtSign, Globe, MapPin, Shield, Loader2, Check, Sun, Moon } from "lucide-react";
import { motion } from "framer-motion";
import axios from "axios";
import { useTheme } from "../context/ThemeContext";

export default function EditProfileModal({ isOpen, onClose, profile, onUpdate }) {
  const [formData, setFormData] = useState({
    name: profile.name || "",
    username: profile.username || "",
    bio: profile.bio || "",
    location: profile.location || "",
    website: profile.website || "",
    isPrivate: profile.isPrivate || false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/auth/profile`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      // Update local storage user if it's the current user
      const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
      if (currentUser._id === data._id) {
        localStorage.setItem("user", JSON.stringify({ ...currentUser, ...data }));
      }

      setSuccess(true);
      if (onUpdate) onUpdate(data);
      setTimeout(() => {
        onClose();
        setSuccess(false);
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-colors duration-300">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-[var(--bg-surface)] rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col border border-[var(--border-color)]"
      >
        <div className="px-6 py-4 border-b border-[var(--border-color)] flex items-center justify-between bg-[var(--bg-surface)] sticky top-0 z-10">
          <h3 className="text-xl font-black text-[var(--text-primary)] uppercase tracking-tight">Edit Identity</h3>
          <div className="flex items-center gap-2">
             <button 
                type="button"
                onClick={toggleTheme}
                className="p-2 text-[var(--text-secondary)] hover:text-blue-600 transition-colors rounded-lg hover:bg-[var(--bg-main)]"
             >
                {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
             </button>
             <button onClick={onClose} className="p-2 hover:bg-[var(--bg-main)] rounded-full transition-colors text-[var(--text-secondary)]">
               <X className="w-5 h-5" />
             </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto bg-[var(--bg-surface)]">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-black uppercase tracking-widest rounded-lg">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 bg-green-500/10 border border-green-500/20 text-green-500 text-[10px] font-black uppercase tracking-widest rounded-lg flex items-center gap-2">
              <Check className="w-4 h-4" /> Nexus Synchronized
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">User Name</label>
              <div className="relative group">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)] opacity-40 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="text"
                  name="name"
                  className="enterprise-input pl-10"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">Handle Tag</label>
              <div className="relative group">
                <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)] opacity-40 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="text"
                  name="username"
                  className="enterprise-input pl-10"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">Bio Description</label>
              <textarea
                name="bio"
                className="enterprise-input min-h-[100px] resize-none py-3"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Log your identity data..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">Geographic Origin</label>
              <div className="relative group">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)] opacity-40 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="text"
                  name="location"
                  className="enterprise-input pl-10"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Earth Node 01"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">Digital Portal</label>
              <div className="relative group">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)] opacity-40 group-focus-within:text-blue-600 transition-colors" />
                <input
                  type="url"
                  name="website"
                  className="enterprise-input pl-10"
                  value={formData.website}
                  onChange={handleChange}
                  placeholder="https://nexus.com"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-color)]">
            <label className="flex items-center justify-between p-4 bg-[var(--bg-main)] rounded-xl cursor-pointer hover:opacity-80 transition-all border border-[var(--border-color)]">
              <div className="flex items-center gap-3">
                <Shield className={`w-5 h-5 ${formData.isPrivate ? "text-blue-600" : "text-[var(--text-secondary)] opacity-40"}`} />
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)] leading-none uppercase tracking-tighter">Private Identity</p>
                  <p className="text-[9px] font-black text-[var(--text-secondary)] uppercase tracking-[0.1em] mt-1">Requires follow approval</p>
                </div>
              </div>
              <input
                type="checkbox"
                name="isPrivate"
                className="w-5 h-5 rounded border-[var(--border-color)] text-blue-600 focus:ring-blue-600 bg-[var(--bg-surface)]"
                checked={formData.isPrivate}
                onChange={handleChange}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading || success}
            className="w-full btn-primary py-4 flex items-center justify-center gap-2 group mt-4 h-14"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : success ? (
              <Check className="w-5 h-5" />
            ) : (
              "Save Parameters"
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
