
import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import Applications from './pages/Applications';
import SecretAdminPortal from './pages/SecretAdminPortal';
import { SECRET_ADMIN_PATH } from './constants';
import { UserRole } from './types';

const ProtectedRoute: React.FC<{ children: React.ReactNode; requiredRole?: UserRole }> = ({ children, requiredRole }) => {
  const { currentUser } = useAuth();
  if (!currentUser) return <Navigate to="/login" />;
  if (requiredRole && currentUser.role !== requiredRole) return <Navigate to="/" />;
  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow bg-gray-50">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/applications" element={<ProtectedRoute><Applications /></ProtectedRoute>} />
          <Route 
            path={SECRET_ADMIN_PATH} 
            element={
              <ProtectedRoute requiredRole={UserRole.ADMIN}>
                <SecretAdminPortal />
              </ProtectedRoute>
            } 
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <footer className="bg-white border-t py-8 px-4 text-center">
        <p className="text-gray-500 text-sm">© 2024 PromoPro Influencer Promotion Platform. All rights reserved.</p>
        <div className="mt-2 space-x-4">
          <a href="#" className="text-indigo-600 hover:underline text-xs">Privacy Policy</a>
          <a href="#" className="text-indigo-600 hover:underline text-xs">Terms of Service</a>
          <a href="#" className="text-indigo-600 hover:underline text-xs">Contact Us</a>
        </div>
      </footer>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppProvider>
        <Router>
          <AppRoutes />
        </Router>
      </AppProvider>
    </AuthProvider>
  );
};

export default App;
