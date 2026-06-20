import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { io } from 'socket.io-client';
import { useAuth, API_URL } from '../context/AuthContext';
import { 
  ArrowLeft, MessageSquare, FileText, Phone, CheckSquare, Settings as SettingsIcon, 
  Send, Upload, Plus, Trash2, Copy, Check, Shield, UserMinus, User, Calendar, ExternalLink 
} from 'lucide-react';

const GroupDetailsPage = () => {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Group Details State
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('chat'); // chat, files, contacts, tasks, settings

  // Copied indicator state
  const [copied, setCopied] = useState(false);

  // Chat/Discussion State
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const chatBottomRef = useRef(null);

  // Files Tab State
  const [files, setFiles] = useState([]);
  const [fileCategory, setFileCategory] = useState('All');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadCategory, setUploadCategory] = useState('Other');
  const [uploadLoading, setUploadLoading] = useState(false);
  const [showFileUploadModal, setShowFileUploadModal] = useState(false);

  // Contacts Tab State
  const [contacts, setContacts] = useState([]);
  const [showContactModal, setShowContactModal] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', phone: '', email: '', description: '' });

  // Tasks Tab State
  const [tasks, setTasks] = useState([]);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', deadline: '', assignedTo: '' });

  // Fetch group data and active items on load
  useEffect(() => {
    fetchGroupDetails();
  }, [groupId]);

  useEffect(() => {
    if (group) {
      if (activeTab === 'chat') {
        fetchChatHistory();
      } else if (activeTab === 'files') {
        fetchFiles();
      } else if (activeTab === 'contacts') {
        fetchContacts();
      } else if (activeTab === 'tasks') {
        fetchTasks();
      }
    }
  }, [activeTab, group]);

  // Connect to Socket.io for chat
  useEffect(() => {
    const socketUrl = import.meta.env.VITE_SOCKET_URL || API_URL.replace(/\/api$/, '');
    const newSocket = io(socketUrl);
    setSocket(newSocket);
    newSocket.emit('join_group', groupId);

    newSocket.on('receive_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      newSocket.emit('leave_group', groupId);
      newSocket.disconnect();
    };
  }, [groupId]);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchGroupDetails = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/groups/${groupId}`);
      setGroup(data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Access Denied: Group not found or you are not a member');
    } finally {
      setLoading(false);
    }
  };

  const fetchChatHistory = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/groups/${groupId}/messages`);
      setMessages(data);
    } catch (err) {
      console.error('Error fetching chat:', err);
    }
  };

  const fetchFiles = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/groups/${groupId}/files`);
      setFiles(data);
    } catch (err) {
      console.error('Error fetching files:', err);
    }
  };

  const fetchContacts = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/groups/${groupId}/contacts`);
      setContacts(data);
    } catch (err) {
      console.error('Error fetching contacts:', err);
    }
  };

  const fetchTasks = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/groups/${groupId}/tasks`);
      setTasks(data);
    } catch (err) {
      console.error('Error fetching tasks:', err);
    }
  };

  const handleCopyInviteCode = () => {
    if (!group) return;
    navigator.clipboard.writeText(group.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Chat Actions
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket) return;

    socket.emit('send_message', {
      groupId,
      senderId: user._id,
      content: newMessage,
    });
    setNewMessage('');
  };

  // File Upload Actions
  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploadLoading(true);
    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('category', uploadCategory);

    try {
      const { data } = await axios.post(`${API_URL}/groups/${groupId}/files`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFiles([data, ...files]);
      setSelectedFile(null);
      setShowFileUploadModal(false);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploadLoading(false);
    }
  };

  const handleFileDownload = (fileId, fileName) => {
    // Open standard file stream from server in new tab, verifying user membership automatically via auth headers
    const downloadUrl = `${API_URL}/groups/${groupId}/files/download/${fileId}`;
    
    // We fetch as blob to pass Authorization headers, then trigger download
    axios.get(downloadUrl, { responseType: 'blob' })
      .then((response) => {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
      })
      .catch((err) => {
        console.error('Download error:', err);
        alert('Failed to secure download the file.');
      });
  };

  const handleFileDelete = async (fileId) => {
    if (!window.confirm('Are you sure you want to delete this file?')) return;
    try {
      await axios.delete(`${API_URL}/groups/${groupId}/files/${fileId}`);
      setFiles(files.filter(f => f._id !== fileId));
    } catch (err) {
      console.error(err);
    }
  };

  // Contact Actions
  const handleAddContact = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post(`${API_URL}/groups/${groupId}/contacts`, contactForm);
      setContacts([...contacts, data]);
      setContactForm({ name: '', phone: '', email: '', description: '' });
      setShowContactModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteContact = async (contactId) => {
    if (!window.confirm('Delete this contact?')) return;
    try {
      await axios.delete(`${API_URL}/groups/${groupId}/contacts/${contactId}`);
      setContacts(contacts.filter(c => c._id !== contactId));
    } catch (err) {
      console.error(err);
    }
  };

  // Task Actions
  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post(`${API_URL}/groups/${groupId}/tasks`, taskForm);
      setTasks([data, ...tasks]);
      setTaskForm({ title: '', description: '', deadline: '', assignedTo: '' });
      setShowTaskModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    try {
      const { data } = await axios.put(`${API_URL}/groups/${groupId}/tasks/${taskId}`, { status: newStatus });
      setTasks(tasks.map(t => t._id === taskId ? data : t));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await axios.delete(`${API_URL}/groups/${groupId}/tasks/${taskId}`);
      setTasks(tasks.filter(t => t._id !== taskId));
    } catch (err) {
      console.error(err);
    }
  };

  // Leave Group / Admin Settings
  const handleLeaveGroup = async () => {
    const confirmMessage = group?.admin?._id === user._id 
      ? 'Warning: You are the Admin of this group. If you leave, and there are other members, you must first assign a new admin. If you are the last member, leaving will delete the group. Continue?'
      : 'Are you sure you want to leave this group?';
      
    if (!window.confirm(confirmMessage)) return;

    try {
      await axios.post(`${API_URL}/groups/${groupId}/leave`);
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to leave group');
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!window.confirm('Remove this member from the group?')) return;
    try {
      await axios.delete(`${API_URL}/groups/${groupId}/members/${memberId}`);
      setGroup({
        ...group,
        members: group.members.filter(m => m._id !== memberId)
      });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to remove member');
    }
  };

  // Render Loader
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#070a13]">
        <div className="w-12 h-12 rounded-full border-4 border-brand-800 border-t-brand-500 animate-spin"></div>
      </div>
    );
  }

  // Render Error
  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#070a13] px-6 text-center">
        <div className="glass-panel max-w-md p-8 rounded-2xl border border-white/5">
          <h2 className="text-xl font-bold text-red-400 mb-4">Access Restricted</h2>
          <p className="text-gray-400 text-sm mb-6 leading-relaxed">{error}</p>
          <Link to="/dashboard" className="px-5 py-2.5 rounded-xl font-semibold bg-brand-600 hover:bg-brand-500 text-white transition-colors text-sm flex items-center justify-center space-x-2 mx-auto w-fit">
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </Link>
        </div>
      </div>
    );
  }

  const isAdmin = group?.admin?._id === user._id;

  return (
    <div className="min-h-screen bg-[#070a13] text-gray-100 flex flex-col">
      {/* Top Header */}
      <header className="bg-[#0a0e1c]/80 border-b border-white/5 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <Link to="/dashboard" className="p-2 text-gray-400 hover:text-white rounded-lg bg-white/5 border border-white/5 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-extrabold text-white">{group?.groupName}</h1>
            <p className="text-xs text-gray-400 font-light truncate max-w-sm">{group?.description || 'Collaborative Hub'}</p>
          </div>
        </div>

        {/* Copy Invite Code bar */}
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="flex items-center bg-white/5 px-3 py-2 rounded-xl border border-white/5 text-xs text-gray-300 w-full md:w-auto justify-between">
            <span className="text-gray-500 font-bold uppercase tracking-wider mr-2">Invite Code:</span>
            <span className="font-bold tracking-widest text-brand-400 mr-4 select-all">{group?.inviteCode}</span>
            <button 
              onClick={handleCopyInviteCode}
              className="text-gray-400 hover:text-white p-1 hover:bg-white/5 rounded transition-colors"
              title="Copy Invite Code"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Tabs list navigation */}
      <div className="bg-[#090d18] border-b border-white/5 flex overflow-x-auto">
        {[
          { id: 'chat', label: 'Discussion', icon: MessageSquare },
          { id: 'files', label: 'Files & Vault', icon: FileText },
          { id: 'contacts', label: 'Contacts', icon: Phone },
          { id: 'tasks', label: 'Task Board', icon: CheckSquare },
          { id: 'settings', label: 'Members & Settings', icon: SettingsIcon },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center space-x-2 px-6 py-4 border-b-2 font-medium text-sm transition-all whitespace-nowrap ${
              activeTab === tab.id 
                ? 'border-brand-500 bg-brand-500/5 text-brand-400' 
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <main className="flex-grow p-6 max-w-7xl w-full mx-auto flex flex-col overflow-hidden">
        
        {/* DISCUSSION PANEL */}
        {activeTab === 'chat' && (
          <div className="flex-grow flex flex-col glass-panel rounded-2xl border border-white/5 overflow-hidden h-[calc(100vh-270px)]">
            {/* Messages container */}
            <div className="flex-grow overflow-y-auto p-6 space-y-4">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto">
                  <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-4">
                    <MessageSquare className="w-6 h-6 text-brand-500" />
                  </div>
                  <h4 className="font-bold text-white mb-1">Start the Conversation</h4>
                  <p className="text-gray-500 text-xs font-light">
                    Send a message to update this private board. All members of the group can view discussions in real-time.
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isOwn = msg.sender?._id === user._id;
                  return (
                    <div key={msg._id} className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
                      <div className="flex items-center space-x-1.5 mb-1">
                        <span className="text-[10px] text-gray-500 font-semibold uppercase">{msg.sender?.name}</span>
                        {group?.admin?._id === msg.sender?._id && (
                          <Shield className="w-3 h-3 text-brand-400" title="Admin" />
                        )}
                      </div>
                      <div className={`px-4 py-2.5 rounded-2xl max-w-md text-sm leading-relaxed shadow-sm ${
                        isOwn 
                          ? 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white rounded-tr-none' 
                          : 'bg-[#1b2538] text-gray-200 rounded-tl-none border border-white/5'
                      }`}>
                        {msg.content}
                      </div>
                      <span className="text-[9px] text-gray-600 mt-1 font-light">
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="border-t border-white/5 p-4 bg-[#0a0e1c]/40 flex items-center space-x-3">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-grow glass-input px-4 py-3 rounded-xl text-sm"
              />
              <button
                type="submit"
                className="p-3 bg-brand-600 hover:bg-brand-500 rounded-xl text-white shadow shadow-brand-600/20 transition-all hover:scale-105"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* FILES PANEL */}
        {activeTab === 'files' && (
          <div className="flex-grow flex flex-col space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              {/* Category filters */}
              <div className="flex bg-white/5 p-1 rounded-xl border border-white/5">
                {['All', 'Document', 'Image', 'Receipt', 'Other'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setFileCategory(cat)}
                    className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                      fileCategory === cat 
                        ? 'bg-brand-600 text-white shadow' 
                        : 'text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Upload Button */}
              <button
                onClick={() => setShowFileUploadModal(true)}
                className="px-4 py-2 bg-brand-600 hover:bg-brand-500 rounded-xl text-white font-semibold text-xs shadow flex items-center space-x-2 transition-colors w-full sm:w-auto justify-center"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Resource</span>
              </button>
            </div>

            {/* Files grid */}
            {files.filter(f => fileCategory === 'All' || f.category === fileCategory).length === 0 ? (
              <div className="glass-panel p-16 rounded-2xl border border-white/5 text-center max-w-md mx-auto w-full my-8">
                <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-6 h-6 text-brand-500" />
                </div>
                <h4 className="font-bold text-white mb-1">No Files Found</h4>
                <p className="text-gray-500 text-xs font-light">
                  {fileCategory === 'All' 
                    ? 'No resources have been uploaded to this vault.' 
                    : `No files found matching the category "${fileCategory}".`}
                </p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {files
                  .filter(f => fileCategory === 'All' || f.category === fileCategory)
                  .map((file) => (
                    <div key={file._id} className="glass-panel p-5 rounded-2xl border border-white/5 flex flex-col justify-between h-40">
                      <div>
                        <div className="flex items-start justify-between">
                          <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                            file.category === 'Document' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/15' :
                            file.category === 'Image' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15' :
                            file.category === 'Receipt' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/15' :
                            'bg-gray-500/10 text-gray-400 border border-gray-500/15'
                          }`}>
                            {file.category}
                          </span>
                          <button
                            onClick={() => handleFileDelete(file._id)}
                            className="text-gray-500 hover:text-red-400 p-1 hover:bg-white/5 rounded transition-colors"
                            title="Delete File"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <h4 className="text-sm font-bold text-white mt-3 truncate" title={file.fileName}>
                          {file.fileName}
                        </h4>
                        <p className="text-[10px] text-gray-500 mt-1">
                          Uploaded by: {file.uploadedBy?.name}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-3">
                        <span className="text-[9px] text-gray-600 font-light">
                          {new Date(file.createdAt).toLocaleDateString()}
                        </span>
                        <button
                          onClick={() => handleFileDownload(file._id, file.fileName)}
                          className="flex items-center space-x-1.5 text-xs text-brand-400 hover:text-brand-300 font-semibold"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Retrieve File</span>
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* CONTACTS PANEL */}
        {activeTab === 'contacts' && (
          <div className="flex-grow flex flex-col space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Emergency & Shared Contacts</h3>
              <button
                onClick={() => setShowContactModal(true)}
                className="px-4 py-2 bg-brand-600 hover:bg-brand-500 rounded-xl text-white font-semibold text-xs shadow flex items-center space-x-2 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Contact</span>
              </button>
            </div>

            {contacts.length === 0 ? (
              <div className="glass-panel p-16 rounded-2xl border border-white/5 text-center max-w-md mx-auto w-full my-8">
                <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mx-auto mb-4">
                  <Phone className="w-6 h-6 text-brand-500" />
                </div>
                <h4 className="font-bold text-white mb-1">No Contacts Stored</h4>
                <p className="text-gray-500 text-xs font-light">
                  Save household contacts, project leads, or trip coordinators here.
                </p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {contacts.map((contact) => (
                  <div key={contact._id} className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="text-base font-bold text-white truncate mr-2" title={contact.name}>
                          {contact.name}
                        </h4>
                        <button
                          onClick={() => handleDeleteContact(contact._id)}
                          className="text-gray-500 hover:text-red-400 p-1 hover:bg-white/5 rounded transition-colors shrink-0"
                          title="Delete Contact"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-gray-400 font-light mb-4 line-clamp-2 leading-relaxed">
                        {contact.description || 'No description provided.'}
                      </p>
                    </div>

                    <div className="space-y-1.5 pt-4 border-t border-white/5 text-xs text-gray-400">
                      {contact.phone && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-500 font-medium">Phone:</span>
                          <a href={`tel:${contact.phone}`} className="font-semibold text-brand-400 hover:underline">{contact.phone}</a>
                        </div>
                      )}
                      {contact.email && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-500 font-medium">Email:</span>
                          <a href={`mailto:${contact.email}`} className="font-semibold text-gray-300 hover:underline truncate max-w-[150px]">{contact.email}</a>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TASKS PANEL (KANBAN) */}
        {activeTab === 'tasks' && (
          <div className="flex-grow flex flex-col space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Group Tasks Board</h3>
              <button
                onClick={() => setShowTaskModal(true)}
                className="px-4 py-2 bg-brand-600 hover:bg-brand-500 rounded-xl text-white font-semibold text-xs shadow flex items-center space-x-2 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Create Task</span>
              </button>
            </div>

            {/* Kanban Columns */}
            <div className="grid md:grid-cols-3 gap-6 flex-grow items-start">
              {['Pending', 'In Progress', 'Completed'].map((status) => {
                const columnTasks = tasks.filter(t => t.status === status);
                return (
                  <div key={status} className="kanban-column p-4 rounded-2xl flex flex-col h-[calc(100vh-270px)] overflow-hidden">
                    {/* Column Header */}
                    <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/5">
                      <span className="font-bold text-sm text-gray-300 uppercase tracking-wider">{status}</span>
                      <span className="text-xs bg-white/5 border border-white/5 px-2.5 py-0.5 rounded-full font-bold text-gray-400">
                        {columnTasks.length}
                      </span>
                    </div>

                    {/* Column body */}
                    <div className="flex-grow overflow-y-auto space-y-3.5 pr-1">
                      {columnTasks.map((task) => (
                        <div key={task._id} className="glass-panel p-4 rounded-xl border border-white/5 shadow-sm relative group/card">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="text-sm font-bold text-white leading-snug">{task.title}</h4>
                            <button
                              onClick={() => handleDeleteTask(task._id)}
                              className="text-gray-600 hover:text-red-400 p-0.5 hover:bg-white/5 rounded transition-colors shrink-0"
                              title="Delete Task"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          
                          {task.description && (
                            <p className="text-[11px] text-gray-400 font-light mb-3 leading-relaxed">
                              {task.description}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-1.5 mb-3">
                            {task.deadline && (
                              <div className="flex items-center text-[10px] text-gray-500 bg-white/5 px-2 py-0.5 rounded border border-white/5">
                                <Calendar className="w-3 h-3 text-brand-400 mr-1" />
                                <span>{new Date(task.deadline).toLocaleDateString()}</span>
                              </div>
                            )}
                            {task.assignedTo && (
                              <div className="flex items-center text-[10px] text-brand-300 bg-brand-900/20 px-2 py-0.5 rounded border border-brand-500/10">
                                <User className="w-3 h-3 text-brand-400 mr-1" />
                                <span>{task.assignedTo.name}</span>
                              </div>
                            )}
                          </div>

                          {/* Quick change status dropdown */}
                          <div className="flex items-center justify-between border-t border-white/5 pt-2 mt-2">
                            <span className="text-[9px] text-gray-500 uppercase tracking-wider font-semibold">Move To:</span>
                            <select
                              value={task.status}
                              onChange={(e) => handleUpdateTaskStatus(task._id, e.target.value)}
                              className="bg-[#0b101c] border border-white/10 text-gray-400 text-[10px] font-semibold rounded px-1.5 py-0.5 focus:outline-none focus:border-brand-500"
                            >
                              <option value="Pending">Pending</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Completed">Completed</option>
                            </select>
                          </div>
                        </div>
                      ))}

                      {columnTasks.length === 0 && (
                        <div className="text-center py-12 text-xs text-gray-600 italic">No tasks here</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SETTINGS PANEL */}
        {activeTab === 'settings' && (
          <div className="flex-grow max-w-3xl mx-auto w-full space-y-8">
            {/* Members Section */}
            <div className="glass-panel p-6 rounded-2xl border border-white/5">
              <h3 className="text-base font-bold text-white mb-6 flex items-center space-x-2">
                <span>Group Enrollment</span>
                <span className="text-xs bg-white/5 px-2 py-0.5 rounded-full font-bold text-gray-400">
                  {group?.members?.length}
                </span>
              </h3>

              <div className="divide-y divide-white/5">
                {group?.members?.map((member) => {
                  const isMemberAdmin = group?.admin?._id === member._id;
                  return (
                    <div key={member._id} className="py-3.5 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 rounded-lg bg-white/5 flex items-center justify-center font-bold text-gray-300 text-xs">
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-200">{member.name}</div>
                          <div className="text-xs text-gray-500 font-light">{member.email}</div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        {isMemberAdmin ? (
                          <span className="text-[10px] bg-brand-900/35 border border-brand-500/15 text-brand-400 font-bold px-2.5 py-0.5 rounded-full flex items-center space-x-1">
                            <Shield className="w-3 h-3 mr-0.5" />
                            <span>Group Admin</span>
                          </span>
                        ) : (
                          <span className="text-[10px] bg-white/5 border border-white/5 text-gray-400 font-semibold px-2.5 py-0.5 rounded-full">
                            Member
                          </span>
                        )}

                        {isAdmin && !isMemberAdmin && (
                          <button
                            onClick={() => handleRemoveMember(member._id)}
                            className="p-1 text-gray-500 hover:text-red-400 hover:bg-white/5 rounded transition-colors"
                            title="Remove Member"
                          >
                            <UserMinus className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* General Actions Section */}
            <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-6">
              <h3 className="text-base font-bold text-white">Membership Controls</h3>
              
              <div>
                <button
                  onClick={handleLeaveGroup}
                  className="px-5 py-3 rounded-xl text-sm font-semibold text-red-200 hover:text-white bg-red-500/10 border border-red-500/20 hover:bg-red-500/25 transition-colors flex items-center space-x-2"
                >
                  <Trash2 className="w-4 h-4 shrink-0" />
                  <span>Leave Group Space</span>
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* File Upload Modal */}
      {showFileUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md glass-panel p-8 rounded-2xl border border-white/10 shadow-2xl relative">
            <h3 className="text-xl font-bold text-white mb-6">Upload File to Vault</h3>

            <form onSubmit={handleFileUpload} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400">SELECT FILE *</label>
                <input
                  type="file"
                  required
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                  className="w-full text-xs text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-600 file:text-white hover:file:bg-brand-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400">CATEGORY</label>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value)}
                  className="w-full bg-[#0b101c] border border-white/10 text-gray-200 px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-brand-500"
                >
                  <option value="Document">Document</option>
                  <option value="Image">Image</option>
                  <option value="Receipt">Receipt</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="flex items-center space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowFileUploadModal(false); setSelectedFile(null); }}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-gray-400 bg-white/5 border border-white/5 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadLoading}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-brand-600 hover:bg-brand-500 transition-colors disabled:opacity-50"
                >
                  {uploadLoading ? 'Uploading...' : 'Upload File'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Contact Modal */}
      {showContactModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md glass-panel p-8 rounded-2xl border border-white/10 shadow-2xl relative">
            <h3 className="text-xl font-bold text-white mb-6">Add Shared Contact</h3>

            <form onSubmit={handleAddContact} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400">CONTACT NAME *</label>
                <input
                  type="text"
                  required
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  placeholder="e.g. John Doe, Super Electricians"
                  className="w-full glass-input px-4 py-3 rounded-xl text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400">PHONE NUMBER</label>
                <input
                  type="text"
                  value={contactForm.phone}
                  onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                  placeholder="e.g. +1 555-0199"
                  className="w-full glass-input px-4 py-3 rounded-xl text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400">EMAIL ADDRESS</label>
                <input
                  type="email"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  placeholder="e.g. john@company.com"
                  className="w-full glass-input px-4 py-3 rounded-xl text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400">DESCRIPTION / NOTES</label>
                <textarea
                  value={contactForm.description}
                  onChange={(e) => setContactForm({ ...contactForm, description: e.target.value })}
                  placeholder="e.g. Plumber for kitchen repairs, Project lead"
                  rows="2"
                  className="w-full glass-input px-4 py-3 rounded-xl text-sm resize-none"
                ></textarea>
              </div>

              <div className="flex items-center space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowContactModal(false)}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-gray-400 bg-white/5 border border-white/5 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-brand-600 hover:bg-brand-500 transition-colors"
                >
                  Save Contact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md glass-panel p-8 rounded-2xl border border-white/10 shadow-2xl relative">
            <h3 className="text-xl font-bold text-white mb-6">Create New Task</h3>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400">TASK TITLE *</label>
                <input
                  type="text"
                  required
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  placeholder="e.g. Pay Internet Bill, Complete slide deck"
                  className="w-full glass-input px-4 py-3 rounded-xl text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400">DESCRIPTION (OPTIONAL)</label>
                <textarea
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  placeholder="Add details about what needs to be done..."
                  rows="3"
                  className="w-full glass-input px-4 py-3 rounded-xl text-sm resize-none"
                ></textarea>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400">DEADLINE (OPTIONAL)</label>
                <input
                  type="date"
                  value={taskForm.deadline}
                  onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
                  className="w-full bg-[#0b101c] border border-white/10 text-gray-200 px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400">ASSIGN TO (OPTIONAL)</label>
                <select
                  value={taskForm.assignedTo}
                  onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
                  className="w-full bg-[#0b101c] border border-white/10 text-gray-200 px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-brand-500"
                >
                  <option value="">Unassigned</option>
                  {group?.members?.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.name} ({member.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-gray-400 bg-white/5 border border-white/5 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-brand-600 hover:bg-brand-500 transition-colors"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupDetailsPage;
