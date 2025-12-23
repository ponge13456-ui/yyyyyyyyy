
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, RewardCard } from '../types';
import { apiClient } from '../api/apiClient';

interface AuthContextType {
  currentUser: User | null;
  users: User[];
  login: (credential: string, password: string) => Promise<boolean>;
  signup: (userData: Omit<User, 'id' | 'rewards' | 'spinChances'>) => Promise<boolean>;
  logout: () => void;
  updateUserRewards: (userId: string, card: RewardCard | null, chancesDelta: number) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('app_session');
    return saved ? JSON.parse(saved) : null;
  });

  // Verify session on mount and fetch latest user data
  useEffect(() => {
    const verify = async () => {
      if (currentUser) {
        try {
          const latestUser = await apiClient.get('/auth/me');
          if (latestUser && latestUser.id) {
            setCurrentUser(latestUser);
          }
        } catch (error: any) {
          // If the error is a 404, the endpoint doesn't exist. 
          // We keep the current session as it might be a mock deployment.
          console.warn("Session verification endpoint unreachable. Keeping local session:", error.message);
        }
      }
    };
    verify();
  }, []);

  // Fetch all users for admin dashboard if current user is admin
  useEffect(() => {
    if (currentUser?.role === UserRole.ADMIN) {
      apiClient.get('/admin/users')
        .then(setUsers)
        .catch(err => {
          console.warn("Failed to fetch user list from server:", err.message);
          // If we are admin in mock mode, we might just have the current user in the list
          setUsers([currentUser]);
        });
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('app_session', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('app_session');
    }
  }, [currentUser]);

  const login = async (credential: string, password: string) => {
    try {
      const response = await apiClient.post('/auth/login', { credential, password });
      // Expecting backend to return { user: User, token: string }
      const { user, token } = response;
      localStorage.setItem('auth_token', token);
      setCurrentUser(user);
      return true;
    } catch (error: any) {
      console.warn("Login failed via API:", error.message);
      
      // FALLBACK: Simple local check for development if API fails with 404
      if (error.message.includes('404') || error.message.includes('not exist')) {
        if (credential === 'admin' && password === 'adminPassword123!') {
          const adminUser: User = {
            id: 'admin-id',
            username: 'admin',
            email: 'admin@example.com',
            mobile: '0000000000',
            role: UserRole.ADMIN,
            rewards: [],
            spinChances: 10
          };
          setCurrentUser(adminUser);
          localStorage.setItem('auth_token', 'mock-admin-token');
          return true;
        }
      }
      return false;
    }
  };

  const signup = async (userData: Omit<User, 'id' | 'rewards' | 'spinChances'>) => {
    try {
      await apiClient.post('/auth/signup', userData);
      return true;
    } catch (error: any) {
      console.warn("Signup failed via API:", error.message);
      // Fallback for mock mode
      if (error.message.includes('404')) {
        const newUser: User = {
          ...userData,
          id: `u-${Date.now()}`,
          rewards: [],
          spinChances: 5
        };
        setCurrentUser(newUser);
        localStorage.setItem('auth_token', 'mock-user-token');
        return true;
      }
      return false;
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('app_session');
  };

  const updateUserRewards = async (userId: string, card: RewardCard | null, chancesDelta: number) => {
    try {
      const updatedUser = await apiClient.put(`/users/${userId}/rewards`, { card, chancesDelta });
      setCurrentUser(updatedUser);
    } catch (error: any) {
      console.warn("Reward update failed via API, updating locally:", error.message);
      if (currentUser) {
        const updatedUser = { ...currentUser };
        if (card) updatedUser.rewards = [...updatedUser.rewards, card];
        updatedUser.spinChances += chancesDelta;
        setCurrentUser(updatedUser);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ currentUser, users, login, signup, logout, updateUserRewards }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
