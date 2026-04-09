import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, X, FileText, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const colors = ["#ffffff", "#f8fafc", "#f1f5f9", "#e2e8f0", "#eff6ff"];

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newNote, setNewNote] = useState({ content: '', color: colors[0] });
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchNotes = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${currentUser.token}` } };
      const { data } = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/notes`, config);
      setNotes(data);
    } catch (error) {
      console.error('Error fetching notes:', error);
    }
  };

  useEffect(() => {
    if (currentUser) fetchNotes();
  }, []);

  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (!newNote.content.trim()) return;

    try {
      const config = { headers: { Authorization: `Bearer ${currentUser.token}` } };
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/notes`, newNote, config);
      setIsModalOpen(false);
      setNewNote({ content: '', color: colors[0] });
      fetchNotes();
    } catch (error) {
      console.error('Error creating note:', error);
    }
  };

  const handleDeleteNote = async (id) => {
    try {
      const config = { headers: { Authorization: `Bearer ${currentUser.token}` } };
      await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/notes/${id}`, config);
      fetchNotes();
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">

      {/* Nav */}
      <nav className="fixed top-0 w-full z-40 bg-white border-b border-slate-200 py-3 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-3">
             <Link to="/dashboard" className="p-2 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200">
                <ArrowLeft className="w-5 h-5 text-slate-600 hover:text-slate-900" />
             </Link>
             <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                Durable Memos
             </h1>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg transition-colors font-bold text-sm shadow-sm"
          >
            <Plus className="w-4 h-4" /> Initialize
          </button>
        </div>
      </nav>

      <main className="pt-28 pb-12 max-w-6xl mx-auto px-6 relative z-10">
        <div className="mb-8">
           <p className="text-slate-500 font-medium text-sm max-w-2xl leading-relaxed">
              Jot down quick thoughts, secrets, or temporary passphrases. Notes are firmly encrypted within the secure bounds of the domain.
           </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {notes.map((note) => (
            <div 
              key={note._id} 
              className="border border-slate-200 p-6 relative group transition-shadow hover:shadow-md overflow-hidden flex flex-col justify-between min-h-[220px] rounded-xl"
              style={{ backgroundColor: note.color }}
            >
              {/* Note Content */}
              <div className="relative z-10">
                 <p className="text-slate-800 whitespace-pre-wrap font-medium leading-relaxed">{note.content}</p>
              </div>

              {/* Actions & Meta */}
              <div className="flex items-end justify-between mt-6 pt-4 border-t border-slate-200/50 relative z-10">
                 <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                    {new Date(note.createdAt).toLocaleDateString()}
                 </p>
                 <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                   <button onClick={() => handleDeleteNote(note._id)} className="text-slate-400 hover:text-red-600 p-1.5 rounded-md hover:bg-white border border-transparent hover:border-slate-200 transition-colors bg-slate-50/50">
                     <Trash2 className="w-4 h-4" />
                   </button>
                 </div>
              </div>
            </div>
          ))}

          {notes.length === 0 && (
            <div className="col-span-full border border-dashed border-slate-300 rounded-xl py-20 flex flex-col items-center justify-center bg-white">
              <div className="w-16 h-16 bg-slate-50 border border-slate-200 rounded-full flex flex-col items-center justify-center mb-4">
                 <FileText className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-800 font-bold text-base">No active memos found</p>
              <p className="text-slate-500 text-sm mt-1 font-medium text-center">Click Initialize to generate your first document.</p>
            </div>
          )}
        </div>
      </main>

      {/* Create Note Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md shadow-xl relative overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" /> New Secured Memo
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors hover:bg-slate-200 p-1.5 rounded-md">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleCreateNote} className="p-6">
              <textarea
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-4 text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 min-h-[160px] resize-none mb-6 placeholder-slate-400 font-medium text-sm transition-all shadow-inner"
                placeholder="Declare information segment here..."
                value={newNote.content}
                onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                required
              />

              <div className="mb-6">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Priority Marker</label>
                <div className="flex space-x-3">
                  {colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewNote({ ...newNote, color })}
                      className={`w-8 h-8 rounded-full border-2 transition-transform shadow-sm ${newNote.color === color ? 'border-blue-600 scale-110' : 'border-slate-200 hover:border-slate-300'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-lg font-bold text-slate-600 bg-white hover:bg-slate-50 border border-slate-300 transition-colors text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newNote.content.trim()}
                  className="flex-1 py-2.5 rounded-lg font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  Commit Memo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notes;
