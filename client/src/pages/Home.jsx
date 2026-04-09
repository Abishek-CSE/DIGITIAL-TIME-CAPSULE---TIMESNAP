import { Link } from "react-router-dom";
import { Clock, Lock, Share2, ShieldCheck, ArrowRight, Sun, Moon } from "lucide-react";
import { useTheme } from "../context/ThemeContext";


export default function Home() {
  const { theme, toggleTheme } = useTheme();
  return (
    <div className="min-h-screen bg-[var(--bg-main)] overflow-hidden relative font-sans text-[var(--text-primary)] transition-colors duration-300">
      
      {/* Nav */}
      <nav className="fixed w-full top-0 z-50 bg-[var(--bg-surface)] border-b border-[var(--border-color)] transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-[var(--text-primary)]">TimeSnap</span>
          </div>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={toggleTheme}
              className="p-2 text-[var(--text-secondary)] hover:text-blue-600 transition-colors rounded-lg hover:bg-[var(--bg-main)]"
            >
              {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
            <Link to="/auth" className="px-6 py-2.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-sm transition-colors ring-1 ring-blue-600/20">
              Sign In
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <main className="relative z-10 pt-40 pb-20 px-6 flex flex-col items-center justify-center text-center min-h-[90vh] max-w-5xl mx-auto">
        <div className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-green-200 bg-green-50 text-green-700 text-sm font-bold shadow-sm">
          <ShieldCheck className="w-4 h-4" /> Military-Grade Encryption Standard
        </div>

        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black mb-8 tracking-tighter text-[var(--text-primary)] leading-[1.05]">
          Archive data for <br />
          <span className="text-blue-600">the distant future.</span>
        </h1>
        
        <p className="text-lg md:text-xl text-[var(--text-secondary)] max-w-2xl mb-12 leading-relaxed font-medium">
          Securely vault your most critical digital assets, records, and communications. Set an automated release date, and our platform ensures it remains strictly locked until scheduled.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
          <Link to="/auth" className="px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center justify-center gap-2 transition-colors shadow-sm">
            Deploy Vault <ArrowRight className="w-5 h-5" />
          </Link>
          <a href="#features" className="px-8 py-4 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-main)] border border-[var(--border-color)] text-[var(--text-secondary)] font-bold transition-colors flex items-center justify-center shadow-sm">
            Read Documentation
          </a>
        </div>

        {/* Feature Grid */}
        <div id="features" className="mt-40 grid md:grid-cols-3 gap-8 w-full text-left">
          {[
            { icon: Lock, title: "Absolute Security", desc: "Data is encrypted client-side using robust AES-256 protocols before leaving your network." },
            { icon: Clock, title: "Time-Locked Release", desc: "Select a precision release schedule. Architectures ensure immutability of the lock state." },
            { icon: Share2, title: "Secure Distribution", desc: "Share strictly with authorized personal identities through direct email integration." }
          ].map((feat, i) => (
              <div 
                key={i}
                className="enterprise-card p-8"
              >
                <div className="w-14 h-14 rounded-lg bg-blue-500/5 border border-blue-500/10 flex items-center justify-center mb-6">
                  <feat.icon className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-[var(--text-primary)]">{feat.title}</h3>
                <p className="text-[var(--text-secondary)] leading-relaxed text-sm font-medium">{feat.desc}</p>
              </div>
          ))}
        </div>
      </main>
      
      {/* Footer */}
      <footer className="w-full text-center py-8 text-[var(--text-secondary)] text-sm font-medium border-t border-[var(--border-color)]">
         <p>&copy; 2026 TimeSnap Systems. All rights reserved.</p>
      </footer>
    </div>
  );
}
