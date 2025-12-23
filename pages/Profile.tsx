
import React from 'react';
import { useAuth } from '../context/AuthContext';
import SpinWheel from '../components/SpinWheel';
import { User as UserIcon, Mail, Phone, ShieldCheck, Ticket, AlertCircle } from 'lucide-react';
import { Navigate } from 'react-router-dom';

const Profile: React.FC = () => {
  const { currentUser } = useAuth();

  if (!currentUser) return <Navigate to="/login" />;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Profile Sidebar */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border">
            <div className="flex flex-col items-center text-center">
              <div className="h-24 w-24 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 mb-4">
                <UserIcon className="w-12 h-12" />
              </div>
              <h2 className="text-2xl font-bold">@{currentUser.username}</h2>
              <span className="mt-1 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold uppercase tracking-wider">
                {currentUser.role}
              </span>
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex items-center text-gray-600">
                <Mail className="w-5 h-5 mr-3 text-gray-400" />
                <span className="text-sm">{currentUser.email}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Phone className="w-5 h-5 mr-3 text-gray-400" />
                <span className="text-sm">{currentUser.mobile}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <ShieldCheck className="w-5 h-5 mr-3 text-gray-400" />
                <span className="text-sm">Account Verified</span>
              </div>
            </div>
          </div>

          <SpinWheel />
        </div>

        {/* Content Area */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border min-h-[400px]">
            <h3 className="text-xl font-bold mb-6 flex items-center">
              <Ticket className="mr-2 text-purple-600" />
              Your Exclusive Reward Cards
            </h3>
            
            {currentUser.rewards.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentUser.rewards.map(reward => (
                  <div key={reward.id} className="relative overflow-hidden group">
                    <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-6 rounded-xl text-white shadow-lg">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-lg font-bold">PromoPro Card</span>
                        <div className="h-8 w-8 bg-white/20 rounded-lg flex items-center justify-center">P</div>
                      </div>
                      <div className="mb-4">
                        <p className="text-xs text-white/70 uppercase tracking-widest">Type</p>
                        <h4 className="text-xl font-black">{reward.type}</h4>
                      </div>
                      <div className="flex justify-between items-end">
                        <div>
                          <p className="text-[10px] text-white/70 uppercase">Issue Date</p>
                          <p className="text-sm font-medium">{reward.date}</p>
                        </div>
                        {reward.discount && (
                          <div className="bg-yellow-400 text-yellow-900 px-3 py-1 rounded-md text-xs font-bold animate-pulse">
                            {reward.discount}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-gray-200 rounded-xl">
                <AlertCircle className="w-12 h-12 text-gray-300 mb-2" />
                <p className="text-gray-500">No reward cards earned yet.</p>
                <p className="text-sm text-gray-400">Spin the wheel to win exciting discounts!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
