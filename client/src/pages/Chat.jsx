import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { Send, User, MessageSquare, Clock, UserPlus, Check, X, ShieldAlert, Plus, Users, ArrowLeft, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Chat = () => {
  const [activeTab, setActiveTab] = useState('chats'); // 'chats' or 'discover'
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const [socketConnected, setSocketConnected] = useState(false);
  
  const [discoverUsers, setDiscoverUsers] = useState([]);
  const [me, setMe] = useState(null);
  
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const messagesEndRef = useRef(null);

  const fetchChats = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${currentUser.token}` } };
      const { data } = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/chat`, config);
      setChats(data);
    } catch (error) {
      console.error('Error fetching chats:', error);
    }
  };

  const fetchNetwork = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${currentUser.token}` } };
      const { data } = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/network`, config);
      setMe(data.me);
      setDiscoverUsers(data.allUsers);
    } catch (error) {
      console.error('Error fetching network:', error);
    }
  };

  useEffect(() => {
    let socketUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
    socketUrl = socketUrl.replace('/api', '');

    const newSocket = io(socketUrl);
    setSocket(newSocket);
    newSocket.emit('setup', currentUser);
    newSocket.on('connected', () => setSocketConnected(true));

    return () => newSocket.close();
  }, []);

  useEffect(() => {
    fetchChats();
    fetchNetwork();
  }, []);

  useEffect(() => {
    if (selectedChat) {
      const fetchMessages = async () => {
        try {
          const config = { headers: { Authorization: `Bearer ${currentUser.token}` } };
          const { data } = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/chat/messages/${selectedChat._id}`, config);
          setMessages(data);
          socket.emit('joinChat', selectedChat._id);
        } catch (error) {
          console.error('Error fetching messages:', error);
        }
      };
      fetchMessages();
    }
  }, [selectedChat, socket]);

  useEffect(() => {
    if (!socket) return;
    socket.on('messageReceived', (newMessageReceived) => {
      if (!selectedChat || selectedChat._id !== newMessageReceived.conversationId._id) {
        // Handle notification logic here later if needed
        fetchChats();
      } else {
        setMessages([...messages, newMessageReceived]);
      }
    });
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (newMessage.trim() === '' || !selectedChat || !socket) return;

    try {
      const config = { headers: { Authorization: `Bearer ${currentUser.token}` } };
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/chat/messages`,
        { content: newMessage, chatId: selectedChat._id },
        config
      );

      setNewMessage('');
      socket.emit('newMessage', data);
      setMessages([...messages, data]);
      fetchChats(); // Refresh sidebar for latest message
    } catch (err) {
      console.error(err);
    }
  };

  const accessChat = async (userId) => {
    try {
      const config = { headers: { Authorization: `Bearer ${currentUser.token}` } };
      const { data } = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/chat`, { userId }, config);
      if (!chats.find((c) => c._id === data._id)) setChats([data, ...chats]);
      setSelectedChat(data);
      setActiveTab('chats');
    } catch (error) {
       console.error(error);
    }
  };

  const handleCreateGroup = async () => {
    if (!groupName || selectedUsers.length < 2) return;
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${currentUser.token}` } };
      const { data } = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/chat/group`, {
        name: groupName,
        users: JSON.stringify(selectedUsers.map(u => u._id))
      }, config);
      setChats([data, ...chats]);
      setSelectedChat(data);
      setShowGroupModal(false);
      setGroupName('');
      setSelectedUsers([]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getChatName = (chat) => {
    if (chat.isGroupChat) return chat.groupName;
    const otherUser = chat.participants.find(p => p._id !== currentUser._id);
    return otherUser ? otherUser.name : "Encrypted User";
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      {/* Header */}
      <nav className="fixed top-0 w-full z-40 bg-white border-b border-slate-200 py-3 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 flex justify-between items-center">
          <Link to="/dashboard" className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            <span className="text-lg font-black tracking-tight text-slate-900 uppercase">Secure Link</span>
          </Link>
          <div className="flex items-center gap-4">
             <span className={`w-2 h-2 rounded-full ${socketConnected ? 'bg-green-500' : 'bg-red-500'}`}></span>
             <Link to="/dashboard" className="text-xs font-black text-slate-400 hover:text-blue-600 uppercase tracking-widest transition-colors">
               Exit
             </Link>
          </div>
        </div>
      </nav>

      {/* Main Interface */}
      <main className="pt-20 flex-grow max-w-6xl mx-auto w-full flex overflow-hidden">
        
        {/* Sidebar */}
        <div className={`w-full md:w-80 flex-shrink-0 flex flex-col bg-white border-r border-slate-200 transition-all ${selectedChat ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 flex gap-2">
             <button 
               onClick={() => setActiveTab('chats')}
               className={`flex-1 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'chats' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
             >
               Chats
             </button>
             <button 
               onClick={() => setActiveTab('discover')}
               className={`flex-1 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'discover' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
             >
               Nexus
             </button>
          </div>

          <div className="flex-1 overflow-y-auto px-2 space-y-1">
            {activeTab === 'chats' ? (
              <>
                 <button 
                   onClick={() => setShowGroupModal(true)}
                   className="w-full flex items-center justify-between p-4 mb-2 bg-blue-50 border border-blue-100 rounded-xl text-blue-700 hover:bg-blue-100 transition-colors group"
                 >
                    <div className="flex items-center gap-3">
                       <Users className="w-5 h-5" />
                       <span className="text-xs font-black tracking-widest uppercase">Create Group</span>
                    </div>
                    <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
                 </button>

                 {chats.map(chat => (
                   <button
                     key={chat._id}
                     onClick={() => setSelectedChat(chat)}
                     className={`w-full flex items-center gap-3 p-4 rounded-xl transition-all ${selectedChat?._id === chat._id ? 'bg-slate-900 text-white shadow-lg' : 'hover:bg-slate-50 border border-transparent hover:border-slate-100'}`}
                   >
                     <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black border ${selectedChat?._id === chat._id ? 'bg-blue-600 border-blue-500' : 'bg-slate-100 text-slate-400 border-slate-200'}`}>
                        {getChatName(chat).charAt(0)}
                     </div>
                     <div className="flex-1 text-left">
                        <p className="text-sm font-bold truncate leading-none mb-1">{getChatName(chat)}</p>
                        <p className={`text-[10px] font-medium truncate ${selectedChat?._id === chat._id ? 'text-slate-400' : 'text-slate-500'}`}>
                           {chat.latestMessage ? chat.latestMessage.content : "Secure channel idle"}
                        </p>
                     </div>
                   </button>
                 ))}
              </>
            ) : (
              discoverUsers.map(user => (
                <button
                  key={user._id}
                  onClick={() => accessChat(user._id)}
                  className="w-full flex items-center gap-3 p-4 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all"
                >
                   <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 border border-slate-200 flex items-center justify-center font-black">
                      {user.name.charAt(0)}
                   </div>
                   <div className="text-left">
                      <p className="text-sm font-bold text-slate-900 leading-none mb-1">@{user.username || user.name.split(' ')[0]}</p>
                      <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Connect Identity</p>
                   </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className={`flex-grow flex flex-col bg-slate-50 ${!selectedChat ? 'hidden md:flex' : 'flex'}`}>
          {selectedChat ? (
            <>
              {/* Header */}
              <div className="h-16 px-6 border-b border-slate-200 bg-white flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-4">
                  <button onClick={() => setSelectedChat(null)} className="md:hidden p-2 -ml-2 text-slate-500">
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-black">
                     {getChatName(selectedChat).charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900 leading-none">{getChatName(selectedChat)}</h3>
                    <p className="text-[10px] font-bold text-green-600 uppercase mt-1 tracking-widest">Linked</p>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                 {messages.map((msg, i) => {
                   const isMine = msg.sender?._id === currentUser._id || msg.sender === currentUser._id;
                   return (
                     <div key={i} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                       <div className="flex flex-col max-w-[80%]">
                         {!isMine && selectedChat.isGroupChat && (
                           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1">
                             {msg.sender?.name}
                           </span>
                         )}
                         <div className={`px-4 py-2.5 rounded-2xl text-sm font-medium ${isMine ? 'bg-blue-600 text-white rounded-tr-sm' : 'bg-white border border-slate-200 text-slate-900 rounded-tl-sm shadow-sm'}`}>
                            {msg.content}
                         </div>
                       </div>
                     </div>
                   );
                 })}
                 <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-4 bg-white border-t border-slate-200">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                   <input 
                     type="text" 
                     placeholder="Sync message..."
                     className="flex-1 enterprise-input"
                     value={newMessage}
                     onChange={(e) => setNewMessage(e.target.value)}
                   />
                   <button type="submit" disabled={!newMessage.trim()} className="btn-primary w-12 flex items-center justify-center">
                     <Send className="w-4 h-4" />
                   </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
               <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6 border border-slate-200 shadow-inner">
                  <MessageSquare className="w-8 h-8 text-slate-300" />
               </div>
               <h3 className="text-xl font-black text-slate-900 uppercase tracking-widest mb-1">Transmission Idle</h3>
               <p className="text-sm font-bold text-slate-400 uppercase tracking-widest max-w-xs">Select a verified connection to initialize encrypted communication channel.</p>
            </div>
          )}
        </div>
      </main>

      {/* Group Create Modal */}
      <AnimatePresence>
        {showGroupModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
             >
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                   <h3 className="text-sm font-black uppercase tracking-widest">New Group Transmission</h3>
                   <button onClick={() => setShowGroupModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
                </div>
                <div className="p-6 space-y-6">
                   <input 
                     type="text" 
                     placeholder="Group Name" 
                     className="enterprise-input"
                     value={groupName}
                     onChange={(e) => setGroupName(e.target.value)}
                   />
                   <div className="space-y-2">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest uppercase">Participant List ({selectedUsers.length})</p>
                      <div className="max-h-48 overflow-y-auto border border-slate-100 rounded-xl divide-y divide-slate-50">
                         {discoverUsers.map(user => {
                           const isSelected = selectedUsers.find(u => u._id === user._id);
                           return (
                             <button 
                               key={user._id}
                               onClick={() => isSelected ? setSelectedUsers(selectedUsers.filter(u => u._id !== user._id)) : setSelectedUsers([...selectedUsers, user])}
                               className={`w-full p-3 flex items-center gap-3 transition-colors ${isSelected ? 'bg-blue-50' : 'hover:bg-slate-50'}`}
                             >
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                                   {user.name.charAt(0)}
                                </div>
                                <span className="text-sm font-bold text-slate-700 flex-grow text-left">@{user.username || user.name.split(' ')[0]}</span>
                                {isSelected && <Check className="w-4 h-4 text-blue-600" />}
                             </button>
                           );
                         })}
                      </div>
                   </div>

                   <button 
                      onClick={handleCreateGroup}
                      disabled={loading || selectedUsers.length < 2 || !groupName}
                      className="w-full btn-primary py-3 flex items-center justify-center gap-2"
                   >
                     {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Deploy Group Link"}
                   </button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Chat;
