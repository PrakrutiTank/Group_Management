import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth, API_URL } from '../context/AuthContext';
import { Plus, Link2, Users, Folder, MessageSquare, LogOut, Search, Info, Settings, LayoutGrid } from 'lucide-react';

const DashboardPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  
  // Forms state
  const [createForm, setCreateForm] = useState({ groupName: '', description: '' });
  const [joinCode, setJoinCode] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/groups`);
      setGroups(data);
    } catch (err) {
      console.error(err);
      setError('Could not load groups. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    if (!createForm.groupName.trim()) {
      setFormError('Group name is required');
      setFormLoading(false);
      return;
    }

    try {
      const { data } = await axios.post(`${API_URL}/groups`, createForm);
      setGroups([data, ...groups]);
      setCreateForm({ groupName: '', description: '' });
      setShowCreateModal(false);
      navigate(`/group/${data._id}`);
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.message || 'Error creating group');
    } finally {
      setFormLoading(false);
    }
  };

  const handleJoinGroup = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    if (!joinCode.trim()) {
      setFormError('Invite code is required');
      setFormLoading(false);
      return;
    }

    try {
      const { data } = await axios.post(`${API_URL}/groups/join`, { inviteCode: joinCode });
      setGroups([data, ...groups]);
      setJoinCode('');
      setShowJoinModal(false);
      navigate(`/group/${data._id}`);
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.message || 'Invalid or expired invite code');
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070a13] flex text-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0a0e1c] border-r border-white/5 flex flex-col justify-between shrink-0 hidden md:flex">
        <div className="p-6">
          <div className="flex items-center space-x-2.5 mb-8">
            <div className="bg-gradient-to-tr from-brand-600 to-indigo-500 p-2 rounded-xl">
              <Users className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              GroupHub
            </span>
          </div>

          <nav className="space-y-1">
            <button className="w-full flex items-center space-x-3 bg-brand-600/10 border border-brand-500/20 text-brand-400 px-4 py-3 rounded-xl text-sm font-semibold transition-all">
              <LayoutGrid className="w-4 h-4" />
              <span>Dashboard</span>
            </button>
            <div className="pt-4 pb-2 px-4 text-xs font-bold text-gray-500 tracking-wider">
              MY GROUPS ({groups.length})
            </div>
            <div className="space-y-1 max-h-[300px] overflow-y-auto pr-1">
              {groups.map((group) => (
                <Link
                  key={group._id}
                  to={`/group/${group._id}`}
                  className="w-full flex items-center space-x-3 text-gray-400 hover:text-white px-4 py-2 rounded-lg text-sm transition-colors truncate"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-500"></div>
                  <span className="truncate">{group.groupName}</span>
                </Link>
              ))}
              {groups.length === 0 && !loading && (
                <div className="text-xs text-gray-600 px-4 py-2 italic">No groups yet</div>
              )}
            </div>
          </nav>
        </div>

        <div className="p-4 border-t border-white/5">
          <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 mb-3">
            <div className="min-w-0">
              <div className="text-xs text-gray-500 font-bold">LOGGED IN AS</div>
              <div className="text-sm font-semibold truncate text-gray-200">{user?.name}</div>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center justify-center space-x-2 text-gray-400 hover:text-white hover:bg-red-500/10 hover:border-red-500/20 border border-transparent px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-grow flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-16 border-b border-white/5 px-6 flex items-center justify-between bg-[#0a0e1c]/50 backdrop-blur-md relative z-10">
          <div className="flex items-center space-x-2 md:hidden">
            <Users className="w-6 h-6 text-brand-500" />
            <span className="text-lg font-bold text-white">GroupHub</span>
          </div>
          <div className="hidden md:block">
            <h2 className="text-lg font-semibold text-gray-200">Dashboard</h2>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={logout}
              className="md:hidden p-2 text-gray-400 hover:text-white rounded-lg bg-white/5"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
            <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center font-bold text-white text-sm shadow shadow-brand-500/35">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-grow p-6 md:p-8 max-w-7xl w-full mx-auto overflow-y-auto">
          {/* Welcome banner */}
          <div className="glass-panel p-8 rounded-3xl border border-white/5 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-brand-500/10 rounded-full blur-[80px] pointer-events-none"></div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white">Welcome back, {user?.name}!</h1>
              <p className="text-gray-400 text-sm mt-1 max-w-xl font-light">
                Form new private groups or enter your existing spaces. Invite users by sharing group codes to collaborate securely.
              </p>
            </div>
            <div className="flex items-center space-x-3 w-full md:w-auto">
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex-1 md:flex-none px-4 py-2.5 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow shadow-brand-600/20 transition-all hover:scale-[1.02] flex items-center justify-center space-x-2 text-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Create Group</span>
              </button>
              <button
                onClick={() => setShowJoinModal(true)}
                className="flex-1 md:flex-none px-4 py-2.5 rounded-xl font-semibold text-gray-300 hover:text-white bg-white/5 border border-white/10 transition-all hover:scale-[1.02] flex items-center justify-center space-x-2 text-sm"
              >
                <Link2 className="w-4 h-4" />
                <span>Join Group</span>
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-4 rounded-xl text-sm mb-6">
              {error}
            </div>
          )}

          {/* Groups list header */}
          <h3 className="text-lg font-bold text-white mb-6 flex items-center space-x-2">
            <span>Your Active Groups</span>
            <span className="text-xs bg-brand-900/40 text-brand-300 border border-brand-500/15 px-2.5 py-0.5 rounded-full font-medium">
              {groups.length}
            </span>
          </h3>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="glass-panel h-48 rounded-2xl border border-white/5 p-6 animate-pulse flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="h-6 w-3/4 bg-white/10 rounded-lg"></div>
                    <div className="h-4 w-1/2 bg-white/5 rounded-md"></div>
                  </div>
                  <div className="h-4 w-1/3 bg-white/5 rounded-md"></div>
                </div>
              ))}
            </div>
          ) : groups.length === 0 ? (
            <div className="glass-panel p-12 rounded-3xl border border-white/5 text-center max-w-xl mx-auto mt-8">
              <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center mx-auto mb-6">
                <Users className="w-8 h-8 text-brand-400" />
              </div>
              <h4 className="text-xl font-bold text-white mb-2">No Groups Found</h4>
              <p className="text-gray-400 font-light text-sm mb-8">
                You are not currently enrolled in any private groups. Get started by creating your own group or entering an invite code.
              </p>
              <div className="flex items-center justify-center space-x-4">
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="px-5 py-2.5 rounded-xl font-semibold text-white bg-brand-600 hover:bg-brand-500 transition-colors text-sm"
                >
                  Create a Group
                </button>
                <button
                  onClick={() => setShowJoinModal(true)}
                  className="px-5 py-2.5 rounded-xl font-semibold text-gray-300 hover:text-white bg-white/5 border border-white/10 transition-colors text-sm"
                >
                  Join via Code
                </button>
              </div>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {groups.map((group) => (
                <Link
                  key={group._id}
                  to={`/group/${group._id}`}
                  className="glass-panel glass-panel-hover p-6 rounded-2xl border border-white/5 flex flex-col justify-between h-48 relative overflow-hidden group cursor-pointer"
                >
                  <div>
                    <h4 className="text-lg font-bold text-white group-hover:text-brand-400 transition-colors truncate mb-2">
                      {group.groupName}
                    </h4>
                    <p className="text-gray-400 text-xs font-light line-clamp-2 leading-relaxed mb-4">
                      {group.description || 'No description provided.'}
                    </p>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/5 pt-4">
                    <div className="flex items-center space-x-2 text-xs text-gray-400">
                      <Users className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                      <span>{group.members.length} members</span>
                    </div>
                    <div className="text-xs text-gray-500 truncate max-w-[120px]">
                      Admin: <span className="font-semibold text-gray-400">{group.admin?.name}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Create Group Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md glass-panel p-8 rounded-2xl border border-white/10 shadow-2xl relative">
            <h3 className="text-xl font-bold text-white mb-6">Create New Private Group</h3>
            
            {formError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-3 rounded-lg text-xs mb-4">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateGroup} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400">GROUP NAME *</label>
                <input
                  type="text"
                  required
                  value={createForm.groupName}
                  onChange={(e) => setCreateForm({ ...createForm, groupName: e.target.value })}
                  placeholder="e.g. Project Alpha, Smith Family"
                  className="w-full glass-input px-4 py-3 rounded-xl text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400">DESCRIPTION (OPTIONAL)</label>
                <textarea
                  value={createForm.description}
                  onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                  placeholder="What is this group space for?"
                  rows="3"
                  className="w-full glass-input px-4 py-3 rounded-xl text-sm resize-none"
                ></textarea>
              </div>

              <div className="flex items-center space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowCreateModal(false); setFormError(''); }}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-gray-400 bg-white/5 border border-white/5 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-brand-600 hover:bg-brand-500 transition-colors disabled:opacity-50"
                >
                  {formLoading ? 'Creating...' : 'Create Group'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Join Group Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-sm glass-panel p-8 rounded-2xl border border-white/10 shadow-2xl relative">
            <h3 className="text-xl font-bold text-white mb-2">Join a Private Group</h3>
            <p className="text-xs text-gray-400 mb-6 font-light leading-relaxed">
              Enter the 6-character code supplied by the group administrator to enroll as a member.
            </p>

            {formError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-3 rounded-lg text-xs mb-4">
                {formError}
              </div>
            )}

            <form onSubmit={handleJoinGroup} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400">INVITE CODE</label>
                <input
                  type="text"
                  required
                  maxLength="6"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  placeholder="e.g. A3F8K9"
                  className="w-full glass-input px-4 py-3 rounded-xl text-sm text-center font-bold tracking-widest uppercase"
                />
              </div>

              <div className="flex items-center space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowJoinModal(false); setFormError(''); }}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-gray-400 bg-white/5 border border-white/5 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-brand-600 hover:bg-brand-500 transition-colors disabled:opacity-50"
                >
                  {formLoading ? 'Joining...' : 'Join Group'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
