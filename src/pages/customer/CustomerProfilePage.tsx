import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { User, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';

export const CustomerProfilePage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-16">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center gap-5 border-b border-slate-100 pb-6">
          <img
            src={user?.photoURL || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&auto=format&fit=crop&q=80"}
            alt={user?.name}
            className="w-20 h-20 rounded-3xl object-cover border-4 border-blue-100 shadow-md"
          />
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">{user?.name || "Customer Profile"}</h1>
            <p className="text-xs text-blue-600 font-bold uppercase tracking-wider mt-0.5">SilverHands Customer</p>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-blue-600" /> {user?.location || "Salem, Tamil Nadu"}
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
            <span className="font-bold text-slate-500">Email Address</span>
            <span className="font-semibold text-slate-800">{user?.email || "Not specified"}</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
            <span className="font-bold text-slate-500">Phone</span>
            <span className="font-semibold text-slate-800">{user?.phone || "Not specified"}</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
            <span className="font-bold text-slate-500">Role</span>
            <span className="font-extrabold text-blue-600 uppercase">{user?.role}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
