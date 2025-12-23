
import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { Play, MessageCircle, Share2, CornerDownRight, AlertTriangle } from 'lucide-react';

const Home: React.FC = () => {
  const { videos, comments, addComment, error } = useAppContext();
  const { currentUser } = useAuth();
  const [commentTexts, setCommentTexts] = useState<Record<string, string>>({});

  const filteredVideos = videos.filter(v => 
    !currentUser ? v.allowedRoles.includes(UserRole.CUSTOMER) : v.allowedRoles.includes(currentUser.role)
  );

  const handleAddComment = (videoId: string) => {
    const text = commentTexts[videoId];
    if (!text || !currentUser) return;
    addComment(videoId, currentUser.id, currentUser.username, text);
    setCommentTexts({ ...commentTexts, [videoId]: '' });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {error && (
        <div className="mb-6 bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg shadow-sm flex items-start">
          <AlertTriangle className="text-amber-500 w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-bold text-amber-800">Connection Notice</p>
            <p className="text-xs text-amber-700">{error}</p>
          </div>
        </div>
      )}

      <header className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">Exclusive Content Feed</h1>
        <p className="mt-3 text-xl text-gray-500">
          Discover opportunities and insights tailored for your {currentUser?.role || 'journey'}.
        </p>
      </header>

      <div className="space-y-8">
        {filteredVideos.map(video => (
          <div key={video.id} className="bg-white rounded-2xl shadow-sm border overflow-hidden">
            <div className="relative group">
              <video 
                src={video.url} 
                poster={video.thumbnail}
                controls
                className="w-full aspect-video object-cover"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center">
                  <Play className="text-white w-8 h-8 fill-current" />
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{video.title}</h3>
                  <p className="text-sm text-gray-500">Uploaded on {new Date(video.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex space-x-2">
                  <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-medium">
                    {video.allowedRoles.join(', ')}
                  </span>
                </div>
              </div>
              <p className="text-gray-600 mb-6">{video.description}</p>

              {/* Comments Section */}
              <div className="border-t pt-6">
                <h4 className="font-semibold text-gray-900 flex items-center mb-4">
                  <MessageCircle className="w-5 h-5 mr-2 text-indigo-600" />
                  Comments
                </h4>
                
                <div className="space-y-4 max-h-60 overflow-y-auto mb-4 pr-2">
                  {comments.filter(c => c.videoId === video.id).map(comment => (
                    <div key={comment.id} className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-bold text-sm text-gray-800">@{comment.username}</span>
                        <span className="text-[10px] text-gray-400">{new Date(comment.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-gray-600 text-sm">{comment.text}</p>
                      
                      {comment.adminReply && (
                        <div className="mt-2 pl-4 border-l-2 border-indigo-200 flex items-start space-x-2">
                          <CornerDownRight className="w-4 h-4 text-indigo-400 mt-1 flex-shrink-0" />
                          <div className="bg-indigo-50 p-2 rounded w-full">
                            <span className="font-bold text-xs text-indigo-700 block">Admin Support</span>
                            <p className="text-xs text-indigo-600 italic">{comment.adminReply}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  {comments.filter(c => c.videoId === video.id).length === 0 && (
                    <p className="text-gray-400 text-sm italic">No comments yet. Be the first!</p>
                  )}
                </div>

                {currentUser ? (
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="Add a comment..."
                      className="flex-grow border-gray-300 rounded-lg shadow-sm focus:border-indigo-500 focus:ring-indigo-500 px-4 py-2 text-sm"
                      value={commentTexts[video.id] || ''}
                      onChange={(e) => setCommentTexts({ ...commentTexts, [video.id]: e.target.value })}
                    />
                    <button
                      onClick={() => handleAddComment(video.id)}
                      className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
                    >
                      Post
                    </button>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">Please <a href="#/login" className="text-indigo-600 font-medium">login</a> to join the discussion.</p>
                )}
              </div>
            </div>
          </div>
        ))}
        {filteredVideos.length === 0 && !error && (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed">
            <p className="text-gray-500">No content available for your role yet. Check back later!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
