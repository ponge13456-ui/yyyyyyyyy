
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Video, Comment, Application, UserRole } from '../types';
import { INITIAL_VIDEOS } from '../constants';

interface AppContextType {
  videos: Video[];
  comments: Comment[];
  applications: Application[];
  addVideo: (video: Omit<Video, 'id' | 'createdAt'>) => void;
  deleteVideo: (id: string) => void;
  addComment: (videoId: string, userId: string, username: string, text: string) => void;
  replyToComment: (commentId: string, reply: string) => void;
  submitApplication: (userId: string, username: string, role: UserRole, details: string) => void;
  updateApplicationStatus: (id: string, status: 'approved' | 'rejected') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [videos, setVideos] = useState<Video[]>(() => {
    const saved = localStorage.getItem('app_videos');
    return saved ? JSON.parse(saved) : INITIAL_VIDEOS;
  });

  const [comments, setComments] = useState<Comment[]>(() => {
    const saved = localStorage.getItem('app_comments');
    return saved ? JSON.parse(saved) : [];
  });

  const [applications, setApplications] = useState<Application[]>(() => {
    const saved = localStorage.getItem('app_applications');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('app_videos', JSON.stringify(videos));
  }, [videos]);

  useEffect(() => {
    localStorage.setItem('app_comments', JSON.stringify(comments));
  }, [comments]);

  useEffect(() => {
    localStorage.setItem('app_applications', JSON.stringify(applications));
  }, [applications]);

  const addVideo = (video: Omit<Video, 'id' | 'createdAt'>) => {
    const newVideo: Video = {
      ...video,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };
    setVideos([newVideo, ...videos]);
  };

  const deleteVideo = (id: string) => {
    setVideos(videos.filter(v => v.id !== id));
  };

  const addComment = (videoId: string, userId: string, username: string, text: string) => {
    const newComment: Comment = {
      id: Math.random().toString(36).substr(2, 9),
      videoId,
      userId,
      username,
      text,
      createdAt: new Date().toISOString(),
    };
    setComments([...comments, newComment]);
  };

  const replyToComment = (commentId: string, reply: string) => {
    setComments(comments.map(c => c.id === commentId ? { ...c, adminReply: reply } : c));
  };

  const submitApplication = (userId: string, username: string, role: UserRole, details: string) => {
    const newApp: Application = {
      id: Math.random().toString(36).substr(2, 9),
      userId,
      username,
      role,
      status: 'pending',
      details,
      createdAt: new Date().toISOString(),
    };
    setApplications([newApp, ...applications]);
  };

  const updateApplicationStatus = (id: string, status: 'approved' | 'rejected') => {
    setApplications(applications.map(a => a.id === id ? { ...a, status } : a));
  };

  return (
    <AppContext.Provider value={{
      videos, comments, applications,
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
