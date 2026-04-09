import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Aperture, Plus, X, ArrowLeft, Image as ImageIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

const Stories = () => {
  const [stories, setStories] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newStoryDesc, setNewStoryDesc] = useState('');
  const [newStoryMedia, setNewStoryMedia] = useState(null);
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchStories = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${currentUser.token}` } };
      const { data } = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/stories`, config);
      setStories(data);
    } catch (error) {
      console.error('Error fetching stories:', error);
    }
  };

  useEffect(() => {
    if (currentUser) fetchStories();
  }, []);

  const handleMediaUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewStoryMedia(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateStory = async (e) => {
    e.preventDefault();
    if (!newStoryDesc && !newStoryMedia) return;

    try {
      const config = { headers: { Authorization: `Bearer ${currentUser.token}` } };
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/stories`, {
        content: newStoryDesc,
        mediaUrl: newStoryMedia,
      }, config);
      setIsModalOpen(false);
      setNewStoryDesc('');
      setNewStoryMedia(null);
      fetchStories();
    } catch (error) {
      console.error('Error creating story:', error);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] font-sans text-[var(--text-primary)] transition-colors duration-300">

      {/* Nav */}
      <nav className="fixed top-0 w-full z-40 bg-[var(--bg-surface)] border-b border-[var(--border-color)] py-3 shadow-sm transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-3">
             <Link to="/dashboard" className="p-2 bg-[var(--bg-main)] hover:bg-[var(--bg-surface)] rounded-lg transition-colors border border-[var(--border-color)]">
                <ArrowLeft className="w-5 h-5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]" />
             </Link>
             <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
                <Aperture className="w-5 h-5 text-blue-600" />
                Transient Bulletins
             </h1>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-28 pb-12 max-w-6xl mx-auto px-6 relative z-10">
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="text-3xl font-black text-[var(--text-primary)] mb-2 tracking-tight">Active Status</h2>
            <p className="text-[var(--text-secondary)] font-medium text-sm max-w-xl">Broadcast operational status updates to your network. Bulletins are automatically purged after 24 hours.</p>
          </div>
        </div>

        {/* Stories Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          
          {/* Create Story Button */}
          <div 
            onClick={() => setIsModalOpen(true)}
            className="aspect-[3/4] rounded-xl border border-dashed border-[var(--border-color)] bg-[var(--bg-surface)] hover:bg-[var(--bg-main)] flex flex-col items-center justify-center cursor-pointer transition-colors group shadow-sm"
          >
             <div className="w-12 h-12 bg-[var(--bg-main)] border border-[var(--border-color)] group-hover:bg-blue-50 group-hover:border-blue-200 rounded-full flex items-center justify-center mb-3 transition-colors">
               <Plus className="w-5 h-5 text-[var(--text-secondary)] group-hover:text-blue-600 transition-colors" />
             </div>
             <p className="text-[var(--text-secondary)] group-hover:text-blue-700 font-bold text-sm">Issue Update</p>
          </div>

          {/* Existing Stories */}
          {stories.map(story => (
            <div key={story._id} className="aspect-[3/4] rounded-xl overflow-hidden relative group border border-[var(--border-color)] shadow-sm bg-[var(--bg-surface)]">
               {story.mediaUrl ? (
                 <img src={story.mediaUrl} alt="story" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
               ) : (
                 <div className="w-full h-full bg-[var(--bg-main)] p-5 flex items-center justify-center relative border-t-4 border-blue-600">
                   <p className="text-[var(--text-primary)] text-center font-bold text-sm leading-relaxed z-10">{story.content}</p>
                 </div>
               )}
               
               {/* Overlay for Image Stories to keep text readable */}
               {story.mediaUrl && (
                 <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-surface)]/80 via-transparent to-transparent opacity-90" />
               )}
               
               {/* User Info */}
               <div className="absolute bottom-4 left-4 right-4 z-20">
                  <div className={`flex items-center gap-2 mb-1 ${story.mediaUrl ? 'text-white' : 'text-[var(--text-primary)]'}`}>
                     <div className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold shadow-sm ${story.mediaUrl ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700 border border-blue-200'}`}>
                       {story.user.name.charAt(0)}
                     </div>
                     <span className="font-bold text-xs truncate">{story.user.name}</span>
                  </div>
                  {story.mediaUrl && story.content && (
                    <p className="text-[10px] text-slate-200 truncate font-medium">{story.content}</p>
                  )}
               </div>
            </div>
          ))}
        </div>
      </main>

      {/* Create Story Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-xl w-full max-w-md shadow-xl relative overflow-hidden flex flex-col transition-colors duration-300">
            <div className="flex justify-between items-center p-5 border-b border-[var(--border-color)] bg-[var(--bg-main)]">
              <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Aperture className="w-4 h-4 text-blue-600" /> Issue Global Bulletin
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-[var(--text-secondary)] hover:text-red-500 transition-colors hover:bg-[var(--border-color)] p-1.5 rounded-md">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleCreateStory} className="p-6">
               <textarea
                className="w-full bg-[var(--bg-main)] border border-[var(--border-color)] rounded-lg p-4 text-[var(--text-primary)] focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 min-h-[100px] resize-none mb-6 placeholder-[var(--text-secondary)]/50 font-medium text-sm transition-all shadow-inner"
                placeholder="Declare current operational status..."
                value={newStoryDesc}
                onChange={(e) => setNewStoryDesc(e.target.value)}
              />

              <div className="mb-6">
                 <label className="block text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mb-3">Attach Cryptographic Media (Optional)</label>
                 <div className="relative group">
                   <input 
                     type="file"
                     accept="image/*"
                     onChange={handleMediaUpload}
                     className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                   />
                   <div className="w-full py-4 border border-dashed border-[var(--border-color)] hover:border-blue-400 rounded-lg bg-[var(--bg-main)] group-hover:bg-blue-500/5 flex flex-col items-center justify-center transition-colors">
                      <ImageIcon className="w-5 h-5 text-[var(--text-secondary)] group-hover:text-blue-500 mb-2 transition-colors" />
                      <span className="text-xs font-bold text-[var(--text-secondary)] group-hover:text-blue-600">Select Document/Image</span>
                   </div>
                 </div>

                 {newStoryMedia && (
                   <div className="mt-4 rounded-lg overflow-hidden aspect-video border border-[var(--border-color)] relative shadow-sm">
                     <img src={newStoryMedia} alt="preview" className="w-full h-full object-cover" />
                     <button 
                       type="button" 
                       onClick={() => setNewStoryMedia(null)}
                       className="absolute top-2 right-2 p-1 bg-black/50 hover:bg-black/80 border border-white/10 rounded-md text-white transition-colors shadow-sm"
                     >
                       <X className="w-4 h-4" />
                     </button>
                   </div>
                 )}
              </div>

               <div className="flex space-x-3 pt-2 border-t border-[var(--border-color)]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-lg font-bold text-[var(--text-secondary)] bg-[var(--bg-main)] hover:bg-[var(--bg-surface)] border border-[var(--border-color)] transition-colors text-sm mt-4 uppercase tracking-widest"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newStoryDesc.trim() && !newStoryMedia}
                  className="flex-1 py-2.5 rounded-lg font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed text-sm mt-4 uppercase tracking-widest"
                >
                  Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Stories;
