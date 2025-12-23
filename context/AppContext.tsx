
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Video, Comment, Application, UserRole } from '../types';
import { apiClient } from '../api/apiClient';
import { INITIAL_VIDEOS } from '../constants';

interface AppContextType {
  videos: Video[];
  comments: Comment[];
  applications: Application[];
  error: string | null;
  addVideo: (video: Omit<Video, 'id' | 'createdAt'>) => Promise<void>;
  deleteVideo: (id: string) => Promise<void>;
  addComment: (videoId: string, userId: string, username: string, text: string) => Promise<void>;
  replyToComment: (commentId: string, reply: string) => Promise<void>;
  submitApplication: (userId: string, username: string, role: UserRole, details: string) => Promise<void>;
  updateApplicationStatus: (id: string, status: 'approved' | 'rejected') => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [videos, setVideos] = useState<Video[]>(INITIAL_VIDEOS);
  const [comments, setComments] = useState<Comment[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Load each resource independently so one failure doesn't block others
  useEffect(() => {
    const fetchData = async (endpoint: string, setter: (data: any) => void, label: string, fallbackData?: any) => {
      try {
        const data = await apiClient.get(endpoint);
        if (Array.isArray(data)) {
          setter(data);
        } else {
          console.warn(`Expected array from ${endpoint}, but got:`, data);
          if (fallbackData) setter(fallbackData);
        }
      } catch (err: any) {
        console.error(`Failed to load ${label}:`, err.message);
        // If we have fallback data (like INITIAL_VIDEOS), we keep it. 
        // Otherwise we stay with empty arrays but inform the user.
        if (fallbackData) {
          setter(fallbackData);
        }
        
        // Only set the global error for visibility if it's a persistent connection issue
        setError(prev => prev || `The server at the configured API URL is not responding correctly. Using local fallback data for ${label}.`);
      }
    };

    fetchData('/videos', setVideos, 'videos', INITIAL_VIDEOS);
    fetchData('/comments', setComments, 'comments', []);
    fetchData('/applications', setApplications, 'applications', []);
  }, []);

  const addVideo = async (video: Omit<Video, 'id' | 'createdAt'>) => {
    try {
      const savedVideo = await apiClient.post('/videos', video);
      setVideos([savedVideo, ...videos]);
    } catch (error: any) {
      console.warn("API Add video failed, falling back to local state:", error.message);
      const mockVideo: Video = {
        ...video,
        id: `v-mock-${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      setVideos([mockVideo, ...videos]);
    }
  };

  const deleteVideo = async (id: string) => {
    try {
      await apiClient.delete(`/videos/${id}`);
      setVideos(videos.filter(v => v.id !== id));
    } catch (error: any) {
      console.warn("API Delete video failed, performing local delete:", error.message);
      setVideos(videos.filter(v => v.id !== id));
    }
  };

  const addComment = async (videoId: string, userId: string, username: string, text: string) => {
    try {
      const savedComment = await apiClient.post(`/videos/${videoId}/comments`, { userId, username, text });
      setComments([...comments, savedComment]);
    } catch (error: any) {
      console.warn("API Add comment failed, falling back to local state:", error.message);
      const mockComment: Comment = {
        id: `c-mock-${Date.now()}`,
        videoId,
        userId,
        username,
        text,
        createdAt: new Date().toISOString()
      };
      setComments([...comments, mockComment]);
    }
  };

  const replyToComment = async (commentId: string, reply: string) => {
    try {
      const updatedComment = await apiClient.put(`/comments/${commentId}/reply`, { reply });
      setComments(comments.map(c => c.id === commentId ? updatedComment : c));
    } catch (error: any) {
      console.warn("API Reply failed, performing local update:", error.message);
      setComments(comments.map(c => c.id === commentId ? { ...c, adminReply: reply } : c));
    }
  };

  const submitApplication = async (userId: string, username: string, role: UserRole, details: string) => {
    try {
      const savedApp = await apiClient.post('/applications', { userId, username, role, details });
      setApplications([savedApp, ...applications]);
    } catch (error: any) {
      console.warn("API Application submission failed, falling back to local state:", error.message);
      const mockApp: Application = {
        id: `app-mock-${Date.now()}`,
        userId,
        username,
        role,
        details,
        status: 'pending',
        createdAt: new Date().toISOString()
      };
      setApplications([mockApp, ...applications]);
    }
  };

  const updateApplicationStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      const updatedApp = await apiClient.put(`/applications/${id}/status`, { status });
      setApplications(applications.map(a => a.id === id ? updatedApp : a));
    } catch (error: any) {
      console.warn("API Status update failed, performing local update:", error.message);
      setApplications(applications.map(a => a.id === id ? { ...a, status } : a));
    }
  };

  return (
    <AppContext.Provider value={{
      videos, comments, applications, error,
      addVideo, deleteVideo, addComment,
      replyToComment, submitApplication, updateApplicationStatus
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
};
