import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types';
import { ArrowRight, Sparkles } from 'lucide-react';

export const RoleSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, switchRole } = useAuth();

  const handleSelectRole = async (selectedRole: UserRole) => {
    if (user) {
      await switchRole(selectedRole);
      if (selectedRole === 'provider') {
        navigate('/provider/onboarding');
      } else {
        navigate('/customer/dashboard');
      }
    } else {
      navigate('/signup');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-[#F8FAFC]">
      <div className="max-w-3xl w-full text-center space-y-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold mb-3">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>Welcome to SilverHands</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            What brings you to SilverHands today?
          </h1>
          <p className="text-slate-600 text-sm mt-2">
            Select your primary objective to customize your experience.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* PROVIDER CARD */}
          <button
            onClick={() => handleSelectRole('provider')}
            className="group text-left bg-white rounded-3xl p-8 border-2 border-slate-200 hover:border-blue-600 hover:shadow-2xl transition-all duration-300 relative flex flex-col justify-between"
          >
            <div>
              <div className="w-16 h-16 rounded-2xl bg-blue-50 group-hover:bg-blue-600 text-blue-600 group-hover:text-white flex items-center justify-center text-3xl transition-colors mb-6 shadow-md">
                👵
              </div>
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Option 1</span>
              <h3 className="text-2xl font-extrabold text-slate-900 mt-1 mb-2 group-hover:text-blue-600 transition-colors">
                I Want To Earn
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Turn lifelong skills, recipes, tailoring expertise, or teaching experience into income.
              </p>
            </div>
            
            <div className="mt-8 flex items-center gap-2 font-bold text-blue-600 group-hover:translate-x-1 transition-transform">
              <span>Start as Provider</span>
              <ArrowRight className="w-5 h-5" />
            </div>
          </button>

          {/* CUSTOMER CARD */}
          <button
            onClick={() => handleSelectRole('customer')}
            className="group text-left bg-white rounded-3xl p-8 border-2 border-slate-200 hover:border-blue-600 hover:shadow-2xl transition-all duration-300 relative flex flex-col justify-between"
          >
            <div>
              <div className="w-16 h-16 rounded-2xl bg-sky-50 group-hover:bg-sky-600 text-sky-600 group-hover:text-white flex items-center justify-center text-3xl transition-colors mb-6 shadow-md">
                🛍️
              </div>
              <span className="text-xs font-bold text-sky-600 uppercase tracking-wider">Option 2</span>
              <h3 className="text-2xl font-extrabold text-slate-900 mt-1 mb-2 group-hover:text-sky-600 transition-colors">
                I Want To Find
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Discover trusted local homemade pickles, custom tailoring, tutoring, and authentic services.
              </p>
            </div>

            <div className="mt-8 flex items-center gap-2 font-bold text-sky-600 group-hover:translate-x-1 transition-transform">
              <span>Explore Products & Services</span>
              <ArrowRight className="w-5 h-5" />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
