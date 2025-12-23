
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAppContext } from '../context/AppContext';
import { UserRole } from '../types';
import { Briefcase, Send, CheckCircle, Clock, XCircle, Info } from 'lucide-react';

const Applications: React.FC = () => {
  const { currentUser } = useAuth();
  const { applications, submitApplication } = useAppContext();
  const [details, setDetails] = useState('');
  const [success, setSuccess] = useState(false);

  const userApps = applications.filter(a => a.userId === currentUser?.id);
  const canApply = currentUser && [UserRole.CUSTOMER, UserRole.INFLUENCER, UserRole.SELLER].includes(currentUser.role);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !details) return;

    // Default application based on role
    const targetRole = currentUser.role === UserRole.CUSTOMER ? UserRole.INFLUENCER : currentUser.role;
    submitApplication(currentUser.id, currentUser.username, targetRole, details);
    setDetails('');
    setSuccess(true);
    setTimeout(() => setSuccess(false), 5000);
  };

  if (!currentUser) return <div className="p-8 text-center">Please log in to see applications.</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-indigo-600 rounded-2xl p-8 mb-8 text-white">
        <h1 className="text-3xl font-bold mb-2">Partner with Us</h1>
        <p className="text-indigo-100 opacity-90">Grow your influence or sell your products to a global audience of millions.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* New Application Form */}
        <div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border sticky top-24">
            <h2 className="text-xl font-bold mb-6 flex items-center">
              <Send className="mr-2 text-indigo-600 w-5 h-5" />
              Submit New Application
            </h2>
            
            {canApply ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Applying for Role</label>
                  <select className="w-full border-gray-300 rounded-lg bg-gray-50 focus:ring-indigo-500 focus:border-indigo-500 p-2">
                    <option>{currentUser.role === UserRole.CUSTOMER ? 'Influencer' : currentUser.role}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tell us why you're a good fit</label>
                  <textarea
                    rows={6}
                    className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm"
                    placeholder="Describe your social media reach or your product catalog..."
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    required
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 transition transform active:scale-[0.98]"
                >
                  Send Application
                </button>
                {success && (
                  <div className="mt-4 p-3 bg-green-50 text-green-700 rounded-lg text-sm flex items-center animate-fade-in">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Application submitted successfully!
                  </div>
                )}
              </form>
            ) : (
              <div className="p-4 bg-yellow-50 text-yellow-800 rounded-xl flex items-start">
                <Info className="w-5 h-5 mr-2 mt-0.5" />
                <p className="text-sm font-medium">Administrators do not need to apply for partnerships.</p>
              </div>
            )}
          </div>
        </div>

        {/* Existing Applications */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold flex items-center">
            <Briefcase className="mr-2 text-indigo-600 w-5 h-5" />
            Your History
          </h2>
          
          {userApps.length > 0 ? (
            userApps.map(app => (
              <div key={app.id} className="bg-white rounded-xl p-5 shadow-sm border border-l-4 border-l-indigo-500">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-gray-900 capitalize">{app.role} Application</h3>
                  <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase flex items-center ${
                    app.status === 'approved' ? 'bg-green-100 text-green-700' :
                    app.status === 'rejected' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {app.status === 'approved' && <CheckCircle className="w-3 h-3 mr-1" />}
                    {app.status === 'rejected' && <XCircle className="w-3 h-3 mr-1" />}
                    {app.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                    {app.status}
                  </div>
                </div>
                <p className="text-sm text-gray-600 line-clamp-3 mb-3">{app.details}</p>
                <p className="text-[10px] text-gray-400">Submitted on {new Date(app.createdAt).toLocaleDateString()}</p>
              </div>
            ))
          ) : (
            <div className="bg-white rounded-xl p-8 border-2 border-dashed flex flex-col items-center justify-center text-center">
              <Clock className="w-10 h-10 text-gray-300 mb-2" />
              <p className="text-gray-500 italic">No applications found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Applications;
