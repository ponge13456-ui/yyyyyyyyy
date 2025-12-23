
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, User, Mail, Smartphone, Lock, ChevronRight } from 'lucide-react';
import { UserRole } from '../types';

const Signup: React.FC = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    mobile: '',
    password: '',
    role: UserRole.CUSTOMER
  });
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const success = signup(formData);
    if (success) {
      navigate('/login');
    } else {
      setError('Username already exists. Please choose another.');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full bg-white rounded-2xl shadow-xl p-8 border">
        <div className="text-center mb-8">
          <div className="mx-auto w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center mb-4">
            <UserPlus />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900">Join the Community</h2>
          <p className="mt-2 text-sm text-gray-500">Choose your path and start your journey today</p>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 text-red-700 text-sm animate-pulse">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Username"
                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg text-sm shadow-sm focus:ring-indigo-500"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
              />
            </div>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="email"
                placeholder="Email Address"
                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg text-sm shadow-sm focus:ring-indigo-500"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="relative">
            <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="tel"
              placeholder="Mobile Number"
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg text-sm shadow-sm focus:ring-indigo-500"
              value={formData.mobile}
              onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
              required
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="password"
              placeholder="Create Password"
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg text-sm shadow-sm focus:ring-indigo-500"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
            />
          </div>

          <div className="pt-2">
            <label className="block text-xs font-bold text-gray-500 uppercase mb-3">I want to join as a:</label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { role: UserRole.CUSTOMER, label: 'Customer' },
                { role: UserRole.INFLUENCER, label: 'Influencer' },
                { role: UserRole.SELLER, label: 'Seller' },
              ].map(item => (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => setFormData({ ...formData, role: item.role })}
                  className={`py-3 px-2 rounded-xl text-xs font-bold transition flex flex-col items-center justify-center border-2 ${
                    formData.role === item.role 
                      ? 'bg-indigo-600 text-white border-indigo-600' 
                      : 'bg-white text-gray-600 border-gray-100 hover:border-indigo-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center py-4 px-4 border border-transparent rounded-xl shadow-lg text-base font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 transition transform active:scale-[0.98] mt-6"
          >
            Create Account
            <ChevronRight className="ml-2 w-5 h-5" />
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-indigo-600 hover:text-indigo-500">
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
