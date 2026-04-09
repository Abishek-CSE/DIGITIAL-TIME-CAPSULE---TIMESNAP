// ShareButton.jsx - Holographic Share Button
import React, { useState } from 'react';
// Lucide does not ship Facebook/Twitter brand icons; use generic stand-ins.
import { Share2, Bird, Globe, MessageCircle, Copy, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ShareButton = ({ title, text, url }) => {
  const [showOptions, setShowOptions] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch (err) {
        if (err.name !== 'AbortError') {
          setShowOptions(!showOptions);
        }
      }
    } else {
      setShowOptions(!showOptions);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const shareOptions = [
    { name: 'X / Twitter', icon: Bird, color: 'bg-[#1DA1F2]', shareUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}` },
    { name: 'Facebook', icon: Globe, color: 'bg-[#4267B2]', shareUrl: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
    { name: 'WhatsApp', icon: MessageCircle, color: 'bg-[#25D366]', shareUrl: `https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}` },
  ];

  return (
    <div className="relative">
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleNativeShare}
        className="group relative px-4 py-2 rounded-xl bg-gradient-to-r from-[#00f3ff]/20 to-[#ff00e4]/20 border border-white/20 hover:border-white/40 transition-all"
      >
        <div className="flex items-center gap-2">
          <Share2 className="w-5 h-5 text-white group-hover:rotate-12 transition-transform" />
          <span className="text-sm font-medium text-white">Share</span>
        </div>
      </motion.button>

      <AnimatePresence>
        {showOptions && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -10 }}
            className="absolute bottom-full mb-3 right-0 z-50"
          >
            <div className="relative">
              {/* Arrow */}
              <div className="absolute -bottom-2 right-4 w-4 h-4 bg-gray-900 rotate-45 border-r border-b border-white/10" />
              
              <div className="relative bg-gradient-to-br from-gray-900 to-black rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
                <div className="p-3 space-y-2 min-w-[200px]">
                  <p className="text-xs font-mono text-gray-500 px-3 pt-2">Share via</p>
                  
                  {shareOptions.map((option) => (
                    <motion.a
                      key={option.name}
                      whileHover={{ x: 5 }}
                      href={option.shareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setShowOptions(false)}
                      className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 transition-all group"
                    >
                      <div className={`w-8 h-8 rounded-full ${option.color} flex items-center justify-center`}>
                        <option.icon className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-white text-sm font-medium">{option.name}</span>
                    </motion.a>
                  ))}
                  
                  <div className="border-t border-white/10 my-2" />
                  
                  <motion.button
                    whileHover={{ x: 5 }}
                    onClick={copyToClipboard}
                    className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 transition-all w-full"
                  >
                    <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center">
                      {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-white" />}
                    </div>
                    <span className="text-white text-sm font-medium">
                      {copied ? 'Copied!' : 'Copy Link'}
                    </span>
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ShareButton;