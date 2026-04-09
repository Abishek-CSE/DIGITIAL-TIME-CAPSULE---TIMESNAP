import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { Mail, Lock, User, ArrowRight, Clock, ShieldCheck, Sun, Moon } from "lucide-react";
import { useTheme } from "../context/ThemeContext";


export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ 
    name: "", 
    username: "", 
    email: "", 
    password: "", 
    isPrivate: false 
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    
    try {
      const url = `${import.meta.env.VITE_API_BASE_URL}/auth/${isLogin ? 'login' : 'register'}`;
      const res = await axios.post(url, formData);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data));
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex items-center justify-center p-6 relative transition-colors duration-300">
      
      <div className="max-w-5xl w-full grid grid-cols-1 md:grid-cols-2 bg-[var(--bg-surface)] rounded-2xl overflow-hidden shadow-2xl border border-[var(--border-color)]">
        
        {/* Left Side - Visuals & Branding */}
        <div className="hidden md:flex flex-col justify-between p-12 bg-blue-600 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-32 bg-blue-500 rounded-full opacity-50 -translate-y-1/2 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 p-32 bg-blue-700 rounded-full opacity-50 translate-y-1/3 -translate-x-1/3" />
          
          <div className="relative z-10 flex items-center">
            <Link to="/" className="flex items-center gap-4 w-fit hover:opacity-90 transition-opacity">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg transform -rotate-6 group-hover:rotate-0 transition-transform">
                <Clock className="text-blue-600 w-7 h-7" />
              </div>
              <span className="text-3xl font-black tracking-tighter text-white uppercase italic">
                TimeSnap
              </span>
            </Link>
          </div>

          <div className="relative z-10 my-16">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-4xl lg:text-5xl font-bold leading-tight mb-6 text-white"
            >
              Enterprise-Grade <br/>
              <span className="text-blue-200">Social Nexus</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-blue-100 text-lg max-w-sm leading-relaxed"
            >
              Beyond time capsules - share moments, follow connections, and communicate in real-time with enterprise-grade privacy controls.
            </motion.p>
          </div>

          <div className="relative z-10 flex items-center gap-3 text-sm text-blue-100 bg-white/10 w-fit px-4 py-2 rounded-full border border-white/20">
            <ShieldCheck className="w-5 h-5 text-green-300" />
            <span>End-to-end encryption active</span>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="p-8 md:p-12 lg:p-16 flex flex-col justify-center bg-[var(--bg-surface)] relative">
          <div className="absolute top-6 right-6">
            <button 
              onClick={toggleTheme}
              className="p-2 text-[var(--text-secondary)] hover:text-blue-600 transition-colors rounded-lg hover:bg-[var(--bg-main)]"
            >
              {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
          </div>
          
          <div className="max-w-sm w-full mx-auto">
            {/* Mobile Header (Visible only on small screens) */}
            <div className="md:hidden mb-12 flex items-center justify-center">
              <Link to="/" className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/20">
                  <Clock className="text-white w-7 h-7" />
                </div>
                <h2 className="text-3xl font-black text-[var(--text-primary)] uppercase tracking-tighter italic">TimeSnap</h2>
              </Link>
            </div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
            >
              <h2 className="text-3xl font-bold mb-2 text-[var(--text-primary)]">
                {isLogin ? "Welcome back" : "Create an account"}
              </h2>
              <p className="text-[var(--text-secondary)] mb-8 font-medium">
                {isLogin 
                  ? "Enter your details to access your vault." 
                  : "Sign up to start sharing and connecting securely."}
              </p>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-md flex items-start gap-3"
                >
                  <div className="text-red-700 text-sm font-medium">{error}</div>
                </motion.div>
              )}

              <form onSubmit={handleAuth} className="space-y-5">
                <AnimatePresence mode="popLayout">
                  {!isLogin && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, y: -10 }}
                      animate={{ opacity: 1, height: "auto", y: 0 }}
                      exit={{ opacity: 0, height: 0, y: -10 }}
                      className="space-y-4 overflow-hidden"
                    >
                      <div className="space-y-1.5">
                        <label className="text-sm font-bold text-[var(--text-secondary)] ml-0.5 uppercase tracking-widest text-[10px]">Full Name</label>
                        <div className="relative group">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <User className="h-5 w-5 text-[var(--text-secondary)] opacity-40 group-focus-within:text-blue-600 transition-colors" />
                          </div>
                          <input
                            type="text"
                            required={!isLogin}
                            placeholder="John Doe"
                            name="name"
                            className="enterprise-input pl-11"
                            value={formData.name}
                            onChange={handleChange}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-sm font-bold text-[var(--text-secondary)] ml-0.5 uppercase tracking-widest text-[10px]">Username</label>
                        <div className="relative group">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <span className="text-[var(--text-secondary)] font-bold group-focus-within:text-blue-600 opacity-40">@</span>
                          </div>
                          <input
                            type="text"
                            required={!isLogin}
                            placeholder="johndoe"
                            name="username"
                            className="enterprise-input pl-11"
                            value={formData.username}
                            onChange={handleChange}
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-[var(--text-secondary)] ml-0.5 uppercase tracking-widest text-[10px]">Email Address</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-[var(--text-secondary)] opacity-40 group-focus-within:text-blue-600 transition-colors" />
                    </div>
                    <input
                      type="email"
                      required
                      placeholder="you@company.com"
                      name="email"
                      className="enterprise-input pl-11"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between ml-0.5">
                    <label className="text-sm font-bold text-[var(--text-secondary)] uppercase tracking-widest text-[10px]">Password</label>
                    {isLogin && (
                      <a href="#" className="text-[10px] font-bold text-blue-600 hover:text-blue-700 transition-colors uppercase tracking-widest">
                        Forgot?
                      </a>
                    )}
                  </div>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-[var(--text-secondary)] opacity-40 group-focus-within:text-blue-600 transition-colors" />
                    </div>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      name="password"
                      className="enterprise-input pl-11"
                      value={formData.password}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {!isLogin && (
                  <div className="flex items-center justify-between p-3 bg-[var(--bg-main)] border border-[var(--border-color)] rounded-lg">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-[var(--text-primary)]">Private Account</span>
                      <span className="text-[10px] text-[var(--text-secondary)] font-bold uppercase tracking-widest">Followers only</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={formData.isPrivate}
                        onChange={(e) => setFormData({ ...formData, isPrivate: e.target.checked })}
                      />
                      <div className="w-11 h-6 bg-[var(--border-color)] peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg py-3 mt-4 transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-sm"
                >
                  {loading ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  ) : (
                    <>
                      {isLogin ? "Sign In" : "Create Account"}
                    </>
                  )}
                </button>
              </form>

              <div className="mt-8 text-center pt-6 border-t border-[var(--border-color)]">
                <p className="text-[var(--text-secondary)] font-medium">
                  {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
                  <button
                    onClick={() => {
                      setIsLogin(!isLogin);
                      setError("");
                    }}
                    className="text-blue-600 hover:text-blue-700 font-bold transition-colors focus:outline-none uppercase text-xs tracking-widest"
                  >
                    {isLogin ? "Register now" : "Sign in instead"}
                  </button>
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}