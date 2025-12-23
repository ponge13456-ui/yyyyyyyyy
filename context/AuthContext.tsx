
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, RewardCard } from '../types';
import { ADMIN_CREDENTIALS } from '../constants';

interface AuthContextType {
  currentUser: User | null;
  users: User[];
  login: (credential: string, password: string) => boolean;
  signup: (userData: Omit<User, 'id' | 'rewards' | 'spinChances'>) => boolean;
  logout: () => void;
  updateUserRewards: (userId: string, card: RewardCard | null, chancesDelta: number) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('app_users');
    const initialUsers = saved ? JSON.parse(saved) : [
      { id: 'admin-id', ...ADMIN_CREDENTIALS, email: 'admin@platform.com', mobile: '0000000000', rewards: [], spinChances: 0 }
    ];
    return initialUsers;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('app_session');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    localStorage.setItem('app_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('app_session', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('app_session');
    }
  }, [currentUser]);

  const login = (credential: string, password: string) => {
    const user = users.find(u => 
      (u.username === credential || u.email === credential || u.mobile === credential) && 
      u.password === password
    );
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const signup = (userData: Omit<User, 'id' | 'rewards' | 'spinChances'>) => {
    if (users.some(u => u.username === userData.username)) return false;
    
    const newUser: User = {
      ...userData,
      id: Math.random().toString(36).substr(2, 9),
      rewards: [],
      spinChances: 3, // Default free chances
    };
    setUsers([...users, newUser]);
    return true;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const updateUserRewards = (userId: string, card: RewardCard | null, chancesDelta: number) => {
    const updatedUsers = users.map(u => {
      if (u.id === userId) {
        return {
          ...u,
          rewards: card ? [...u.rewards, card] : u.rewards,
          spinChances: u.spinChances + chancesDelta
        };
      }
      return u;
    });
    setUsers(updatedUsers);
    
    // Update active session if current user is spinning
    if (currentUser?.id === userId) {
      const user = updatedUsers.find(u => u.id === userId)!;
      setCurrentUser(user);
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
