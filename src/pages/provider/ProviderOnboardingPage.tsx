import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { profileService } from '../../services/profileService';
import { Mic, Sparkles, User, MapPin, Briefcase, DollarSign, ArrowRight } from 'lucide-react';

export const ProviderOnboardingPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [name, setName] = useState(user?.name || '');
  const [location, setLocation] = useState('Salem, Tamil Nadu');
  const [experience, setExperience] = useState('25');
  const [skills, setSkills] = useState('Traditional Cooking, Pickle Making');
  const [availability, setAvailability] = useState('Flexible (Mon-Fri)');
  const [expectedIncome, setExpectedIncome] = useState('₹15,000 - ₹25,000');

  const handleManualSubmit = async () => {
    if (!user?.uid) {
      showToast('Please log in first', 'error');
      return;
    }
    await profileService.saveProviderProfile(user.uid, {
      bio: `${skills} with ${experience} years experience.`,
      experienceYears: Number(experience),
      availability,
      expectedIncome
    });
    showToast('Profile created successfully!', 'success');
    navigate('/provider/dashboard');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-16">
      
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900">SilverHands Provider Onboarding</h1>
        <p className="text-sm text-slate-600">Choose how you want to set up your profile</p>
      </div>

      {/* Option Selection Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        
        {/* OPTION B: AI Voice / Text Wizard */}
        <button
          onClick={() => navigate('/provider/ai-wizard')}
          className="group bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-3xl p-8 text-left shadow-xl hover:shadow-2xl transition-all relative overflow-hidden flex flex-col justify-between"
        >
          <div>
            <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider mb-4 inline-block">
              Option B (Recommended)
            </span>
            <div className="w-14 h-14 rounded-2xl bg-white text-blue-600 flex items-center justify-center text-2xl font-bold mb-4 shadow-md">
              🎤
            </div>
            <h3 className="text-2xl font-extrabold mb-2">Tell SilverHands About Yourself</h3>
            <p className="text-xs text-blue-100 leading-relaxed">
              Use voice or type your experience naturally. Our AI will automatically build your profile & skills.
            </p>
          </div>

          <div className="mt-8 flex items-center gap-2 font-bold text-sm text-amber-300 group-hover:translate-x-1 transition-transform">
            <Sparkles className="w-4 h-4" />
            <span>Launch AI Voice Wizard</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </button>

        {/* OPTION A: Manual Wizard */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider mb-4 inline-block">
              Option A
            </span>
            <h3 className="text-2xl font-extrabold text-slate-900 mb-2">Fill Manually Step-by-Step</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Enter your location, skills, and expected monthly income using simple forms.
            </p>
          </div>

          <div className="mt-8 space-y-4">
            <div className="space-y-2 text-xs">
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location (e.g. Salem)"
                className="w-full p-2.5 rounded-xl border border-slate-200"
              />
              <input
                type="number"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="Years of Experience"
                className="w-full p-2.5 rounded-xl border border-slate-200"
              />
            </div>

            <button
              onClick={handleManualSubmit}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md"
            >
              Submit Profile
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
