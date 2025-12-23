
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAppContext } from '../context/AppContext';
import { UserRole } from '../types';
import { Navigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Video as VideoIcon, 
  FileText, MessageSquare, Plus, Trash2, 
  Check, X, Search, ShieldAlert 
} from 'lucide-react';

const SecretAdminPortal: React.FC = () => {
  const { currentUser, users } = useAuth();
  const { 
    videos, addVideo, deleteVideo, 
    applications, updateApplicationStatus,
    comments, replyToComment
  } = useAppContext();

  const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'videos' | 'apps' | 'comments'>('dashboard');
  const [newVideo, setNewVideo] = useState({ title: '', url: '', thumbnail: '', description: '', roles: [] as UserRole[] });
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  if (!currentUser || currentUser.role !== UserRole.ADMIN) {
    return <Navigate to="/" />;
  }

  const handleAddVideo = (e: React.FormEvent) => {
    e.preventDefault();
    addVideo({
      title: newVideo.title,
      url: newVideo.url || 'https://www.w3schools.com/html/mov_bbb.mp4',
      thumbnail: newVideo.thumbnail || 'https://picsum.photos/400/225',
      description: newVideo.description,
      allowedRoles: newVideo.roles.length > 0 ? newVideo.roles : [UserRole.CUSTOMER],
      uploadedBy: currentUser.username
    });
    setNewVideo({ title: '', url: '', thumbnail: '', description: '', roles: [] });
  };

  const toggleRole = (role: UserRole) => {
    if (newVideo.roles.includes(role)) {
      setNewVideo({ ...newVideo, roles: newVideo.roles.filter(r => r !== role) });
    } else {
      setNewVideo({ ...newVideo, roles: [...newVideo.roles, role] });
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-gray-900 text-white hidden md:block">
        <div className="p-6">
          <div className="flex items-center text-red-500 font-black text-xl mb-8">
            <ShieldAlert className="mr-2" />
            ADMIN PANEL
          </div>
          <nav className="space-y-2">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'users', label: 'User Management', icon: Users },
              { id: 'videos', label: 'Content Control', icon: VideoIcon },
              { id: 'apps', label: 'Applications', icon: FileText },
              { id: 'comments', label: 'Comment Center', icon: MessageSquare },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center px-4 py-3 rounded-lg text-sm font-medium transition ${
                  activeTab === item.id ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <item.icon className="w-5 h-5 mr-3" />
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-grow p-8 overflow-y-auto">
        {/* Header */}
        <header className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-gray-800 capitalize">{activeTab}</h2>
          <div className="bg-white px-4 py-2 rounded-lg shadow-sm border text-sm font-medium text-gray-600">
            Welcome, System Admin
          </div>
        </header>

        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Total Users', value: users.length, color: 'indigo' },
              { label: 'Active Videos', value: videos.length, color: 'blue' },
              { label: 'Pending Apps', value: applications.filter(a => a.status === 'pending').length, color: 'yellow' },
              { label: 'Total Comments', value: comments.length, color: 'green' },
            ].map(stat => (
              <div key={stat.label} className="bg-white p-6 rounded-2xl shadow-sm border">
                <p className="text-sm text-gray-500 font-medium mb-1">{stat.label}</p>
                <p className={`text-3xl font-bold text-${stat.color}-600`}>{stat.value}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'users' && (
          <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Username</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Email</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Role</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Rewards</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {users.map(user => (
                  <tr key={user.id}>
                    <td className="px-6 py-4 font-medium text-gray-900">{user.username}</td>
                    <td className="px-6 py-4 text-gray-500">{user.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                        user.role === UserRole.ADMIN ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-sm">{user.rewards.length} cards</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'videos' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <div className="bg-white p-6 rounded-2xl shadow-sm border">
                <h3 className="font-bold text-lg mb-4 flex items-center">
                  <Plus className="mr-2 text-indigo-600" /> Upload New Video
                </h3>
                <form onSubmit={handleAddVideo} className="space-y-4">
                  <input
                    type="text"
                    placeholder="Video Title"
                    className="w-full border-gray-300 rounded-lg p-3 text-sm"
                    value={newVideo.title}
                    onChange={e => setNewVideo({ ...newVideo, title: e.target.value })}
                    required
                  />
                  <input
                    type="url"
                    placeholder="Video URL (Direct link)"
                    className="w-full border-gray-300 rounded-lg p-3 text-sm"
                    value={newVideo.url}
                    onChange={e => setNewVideo({ ...newVideo, url: e.target.value })}
                  />
                  <textarea
                    placeholder="Description"
                    className="w-full border-gray-300 rounded-lg p-3 text-sm"
                    rows={3}
                    value={newVideo.description}
                    onChange={e => setNewVideo({ ...newVideo, description: e.target.value })}
                    required
                  ></textarea>
                  <div>
                    <p className="text-xs font-bold text-gray-500 mb-2 uppercase">Allowed Roles</p>
                    <div className="flex flex-wrap gap-2">
                      {[UserRole.CUSTOMER, UserRole.INFLUENCER, UserRole.SELLER].map(role => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => toggleRole(role)}
                          className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                            newVideo.roles.includes(role) ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {role}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold">Publish Content</button>
                </form>
              </div>
            </div>
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Title</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Roles</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {videos.map(video => (
                      <tr key={video.id}>
                        <td className="px-6 py-4 text-sm font-medium">{video.title}</td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-1">
                            {video.allowedRoles.map(r => (
                              <span key={r} className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-[10px] uppercase font-bold">{r}</span>
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <button onClick={() => deleteVideo(video.id)} className="text-red-500 hover:text-red-700">
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'apps' && (
          <div className="space-y-4">
            {applications.map(app => (
              <div key={app.id} className="bg-white p-6 rounded-2xl shadow-sm border flex justify-between items-center">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="font-bold text-lg">@{app.username}</span>
                    <span className="text-xs text-gray-400">|</span>
                    <span className="text-sm font-medium text-indigo-600 uppercase tracking-wider">{app.role} Application</span>
                  </div>
                  <p className="text-gray-600 text-sm italic">"{app.details}"</p>
                  <p className="text-[10px] text-gray-400 mt-2">ID: {app.id} • Status: <span className="font-bold uppercase">{app.status}</span></p>
                </div>
                {app.status === 'pending' && (
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => updateApplicationStatus(app.id, 'approved')}
                      className="bg-green-100 text-green-700 p-2 rounded-lg hover:bg-green-200"
                    >
                      <Check className="w-6 h-6" />
                    </button>
                    <button 
                      onClick={() => updateApplicationStatus(app.id, 'rejected')}
                      className="bg-red-100 text-red-700 p-2 rounded-lg hover:bg-red-200"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                )}
              </div>
            ))}
            {applications.length === 0 && <p className="text-center py-12 text-gray-400">No applications to process.</p>}
          </div>
        )}

        {activeTab === 'comments' && (
          <div className="space-y-4">
            {comments.map(comment => (
              <div key={comment.id} className="bg-white p-6 rounded-2xl shadow-sm border">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className="font-bold text-indigo-600">@{comment.username}</span>
                    <p className="text-gray-800 mt-1">{comment.text}</p>
                  </div>
                  <span className="text-xs text-gray-400">{new Date(comment.createdAt).toLocaleDateString()}</span>
                </div>
                
                {comment.adminReply ? (
                  <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                    <span className="text-xs font-bold text-indigo-700 uppercase">System Reply</span>
                    <p className="text-indigo-600 italic text-sm mt-1">{comment.adminReply}</p>
                  </div>
                ) : (
                  <div className="mt-4 flex space-x-2">
                    <input
                      type="text"
                      placeholder="Type a support response..."
                      className="flex-grow border-gray-300 rounded-lg text-sm"
                      value={replyText[comment.id] || ''}
                      onChange={e => setReplyText({ ...replyText, [comment.id]: e.target.value })}
                    />
                    <button 
                      onClick={() => {
                        replyToComment(comment.id, replyText[comment.id]);
                        setReplyText({ ...replyText, [comment.id]: '' });
                      }}
                      className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-bold"
                    >
                      Reply
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SecretAdminPortal;
