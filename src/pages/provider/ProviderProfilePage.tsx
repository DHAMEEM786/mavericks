import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { MapPin, Clock, Award, CheckCircle2, ShieldCheck, Heart, GraduationCap, Briefcase, Languages, FileText, Camera, Plus, Trash } from 'lucide-react';

export const ProviderProfilePage: React.FC = () => {
  const { user, updateUserProfile } = useAuth();
  const { showToast } = useToast();
  const [isEditing, setIsEditing] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [bio, setBio] = useState('');
  const [about, setAbout] = useState('');
  const [education, setEducation] = useState('');
  const [experience, setExperience] = useState('');
  const [availability, setAvailability] = useState('');
  const [preferredWorkType, setPreferredWorkType] = useState<'digital' | 'local' | 'both'>('both');

  // Multi-value list fields
  const [skills, setSkills] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  // Simple string inputs for array fields
  const [skillInput, setSkillInput] = useState('');
  const [interestInput, setInterestInput] = useState('');
  const [langInput, setLangInput] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setLocation(user.location || '');
      setPhotoURL(user.photoURL || '');
      setBio(user.bio || '');
      setAbout(user.about || '');
      setEducation(user.education || '');
      setExperience(user.experience || '');
      setAvailability(user.availability || '');
      setPreferredWorkType(user.preferredWorkType || 'both');
      setSkills(user.skills || []);
      setInterests(user.interests || []);
      setLanguages(user.languages || []);
    }
  }, [user]);

  // Handle list additions
  const handleAddSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };
  const handleAddInterest = () => {
    if (interestInput.trim() && !interests.includes(interestInput.trim())) {
      setInterests([...interests, interestInput.trim()]);
      setInterestInput('');
    }
  };
  const handleAddLang = () => {
    if (langInput.trim() && !languages.includes(langInput.trim())) {
      setLanguages([...languages, langInput.trim()]);
      setLangInput('');
    }
  };


  // Completion calculation
  const getCompletionBreakdown = () => {
    const hasBasic = name.trim() && phone.trim() && location.trim() && bio.trim() && photoURL.trim();
    const hasEdu = education.trim();
    const hasSkills = skills.length > 0;
    const hasExp = experience.trim();
    const hasInterests = interests.length > 0;
    const hasAvailability = availability.trim();

    return {
      basic: hasBasic ? 25 : 0,
      education: hasEdu ? 15 : 0,
      skills: hasSkills ? 25 : 0,
      experience: hasExp ? 20 : 0,
      interests: hasInterests ? 10 : 0,
      availability: hasAvailability ? 5 : 0,
      total: (hasBasic ? 25 : 0) + 
             (hasEdu ? 15 : 0) + 
             (hasSkills ? 25 : 0) + 
             (hasExp ? 20 : 0) + 
             (hasInterests ? 10 : 0) + 
             (hasAvailability ? 5 : 0)
    };
  };

  const breakdown = getCompletionBreakdown();

  const getMissingItems = () => {
    const missing = [];
    if (!name.trim() || !phone.trim() || !location.trim() || !bio.trim() || !photoURL.trim()) {
      missing.push('Basic Information (Photo, Name, Phone, Location, Bio)');
    }
    if (!education.trim()) missing.push('Education background');
    if (skills.length === 0) missing.push('At least one Skill');
    if (!experience.trim()) missing.push('Work experience history');
    if (interests.length === 0) missing.push('Interests');
    if (!availability.trim()) missing.push('Availability hours');
    return missing;
  };

  const missingItems = getMissingItems();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateUserProfile({
        name,
        phone,
        location,
        photoURL,
        bio,
        about,
        education,
        experience,
        availability,
        preferredWorkType,
        skills,
        interests,
        languages
      });
      setIsEditing(false);
      showToast('Profile saved successfully!', 'success');
    } catch (err) {
      showToast('Failed to save profile', 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      
      {/* Percentage Completion Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">Your Livelihood Profile status</h2>
            <p className="text-xs text-slate-500 mt-1">Completing your profile unlocks high-matching earning opportunities.</p>
          </div>
          <span className="text-2xl font-black text-blue-600 bg-blue-50 px-4 py-2 rounded-2xl border border-blue-100">
            Profile {breakdown.total}% Complete
          </span>
        </div>

        {/* Completion Progress Bar */}
        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
          <div 
            className="bg-blue-600 h-full transition-all duration-500" 
            style={{ width: `${breakdown.total}%` }}
          ></div>
        </div>

        {/* Missing action plan */}
        {missingItems.length > 0 ? (
          <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 space-y-2">
            <span className="text-xs font-bold text-amber-800 uppercase tracking-wide block">🔥 Incomplete Profile Details:</span>
            <ul className="text-xs text-amber-700 list-disc pl-5 space-y-0.5 font-medium">
              {missingItems.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
            <button
              onClick={() => setIsEditing(true)}
              className="mt-2 text-xs font-extrabold text-blue-700 hover:text-blue-800 flex items-center gap-1"
            >
              👉 Click here to Complete Profile Now
            </button>
          </div>
        ) : (
          <p className="text-xs font-semibold text-green-600 flex items-center gap-1">
            ✨ Perfect! Your profile is 100% complete and fully optimized for recommendation matches.
          </p>
        )}
      </div>

      {/* Main card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm relative overflow-hidden space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border-b border-slate-100 pb-6">
          <div className="flex items-center gap-5">
            <div className="relative">
              <img
                src={photoURL || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80"}
                alt={name || "Member"}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover border-4 border-blue-100 shadow-md"
              />
              <span className="absolute -bottom-2 -right-2 bg-blue-600 text-white p-1.5 rounded-xl shadow-xs">
                <ShieldCheck className="w-4 h-4" />
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-extrabold text-slate-900">{name || "Livelihood Provider"}</h1>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold uppercase">
                  {user?.role || 'Provider'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-blue-600" /> {location || "City Location"} • {availability || "Availability hours"}
              </p>
              <p className="text-xs text-slate-600 font-semibold mt-1">Work Type preference: <span className="capitalize text-blue-700 font-bold">{preferredWorkType}</span></p>
            </div>
          </div>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-5 py-2.5 rounded-xl border border-slate-250 hover:bg-slate-50 text-slate-700 font-bold text-xs shadow-xs"
          >
            {isEditing ? 'Cancel Edit' : 'Edit Profile'}
          </button>
        </div>

        {/* View Mode details */}
        {!isEditing ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Briefcase className="w-4 h-4 text-blue-600" /> Bio & Experience
                  </h3>
                  <p className="text-slate-800 text-sm leading-relaxed mt-2 bg-[#F8FAFC] border border-slate-100 p-3 rounded-2xl">
                    {bio || <span className="text-slate-400 italic">No bio defined yet.</span>}
                  </p>
                  <p className="text-slate-800 text-sm leading-relaxed mt-2 bg-[#F8FAFC] border border-slate-100 p-3 rounded-2xl">
                    <span className="font-bold text-xs text-slate-500 uppercase block mb-1">Details:</span>
                    {experience || <span className="text-slate-400 italic">No experience described yet.</span>}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-indigo-600" /> Education
                  </h3>
                  <p className="text-slate-800 text-sm leading-relaxed mt-2 bg-[#F8FAFC] border border-slate-100 p-3 rounded-2xl">
                    {education || <span className="text-slate-400 italic">No education details entered.</span>}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-500" /> Skills catalog
                  </h3>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {skills.length > 0 ? skills.map((s, idx) => (
                      <span key={idx} className="px-3 py-1 rounded-xl bg-blue-50 text-blue-800 text-xs font-bold border border-blue-105">
                        {s}
                      </span>
                    )) : <span className="text-slate-400 italic">No skills listed yet.</span>}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Heart className="w-4 h-4 text-rose-500" /> Interests & Focus
                  </h3>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {interests.length > 0 ? interests.map((item, idx) => (
                      <span key={idx} className="px-3 py-1 rounded-xl bg-rose-50/50 text-rose-800 text-xs font-bold border border-rose-100">
                        {item}
                      </span>
                    )) : <span className="text-slate-400 italic">No interests listed.</span>}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Languages className="w-4 h-4 text-emerald-500" /> Languages Spoken
                  </h3>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {languages.length > 0 ? languages.map((l, idx) => (
                      <span key={idx} className="px-3 py-1 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-100">
                        {l}
                      </span>
                    )) : <span className="text-slate-400 italic">Languages not set.</span>}
                  </div>
                </div>
              </div>
            </div>

            {/* Portfolio and achievements sections removed as requested */}
          </div>
        ) : (
          /* Editable Form */
          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-extrabold text-blue-900 border-b border-slate-150 pb-2 mb-3">Basic Information</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                      <input 
                        type="text" 
                        value={name} 
                        onChange={(e) => setName(e.target.value)} 
                        className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                      <input 
                        type="text" 
                        value={phone} 
                        onChange={(e) => setPhone(e.target.value)} 
                        className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Profile Photo URL</label>
                      <input 
                        type="text" 
                        value={photoURL} 
                        onChange={(e) => setPhotoURL(e.target.value)} 
                        className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Location (City, State)</label>
                      <input 
                        type="text" 
                        value={location} 
                        onChange={(e) => setLocation(e.target.value)} 
                        className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-indigo-900 border-b border-slate-150 pb-2 mb-3">Education & Bio</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Brief Bio</label>
                      <input 
                        type="text" 
                        value={bio} 
                        onChange={(e) => setBio(e.target.value)} 
                        className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Education History</label>
                      <textarea 
                        rows={2}
                        value={education} 
                        onChange={(e) => setEducation(e.target.value)} 
                        className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Work Experience Details</label>
                      <textarea 
                        rows={2}
                        value={experience} 
                        onChange={(e) => setExperience(e.target.value)} 
                        className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-extrabold text-amber-900 border-b border-slate-150 pb-2 mb-3">Availability & Work Preferences</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Availability Hours / Days</label>
                      <input 
                        type="text" 
                        value={availability} 
                        onChange={(e) => setAvailability(e.target.value)} 
                        placeholder="e.g. Mon-Fri (4 PM - 7 PM)"
                        className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Work Type</label>
                      <select 
                        value={preferredWorkType} 
                        onChange={(e) => setPreferredWorkType(e.target.value as any)} 
                        className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      >
                        <option value="digital">Online / Digital Freelance Only</option>
                        <option value="local">Local Physical Services Only</option>
                        <option value="both">Both (Online and Local gigs)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-slate-800 border-b border-slate-150 pb-2 mb-3">Skills & Lists</h3>
                  <div className="space-y-3 text-xs">
                    
                    {/* Add Skills */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Add Skill</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          value={skillInput} 
                          onChange={(e) => setSkillInput(e.target.value)} 
                          placeholder="e.g. React"
                          className="flex-1 p-2 rounded-xl border border-slate-200 focus:outline-none"
                        />
                        <button type="button" onClick={handleAddSkill} className="px-3 bg-blue-600 text-white rounded-xl font-bold flex items-center gap-1">Add</button>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {skills.map((s) => (
                          <span key={s} className="px-2 py-0.5 rounded-lg bg-blue-50 text-blue-800 font-bold flex items-center gap-1 border border-blue-100">
                            {s} <Trash className="w-3 h-3 text-red-500 cursor-pointer" onClick={() => setSkills(skills.filter(i => i !== s))} />
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Add Interests */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Add Interest</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          value={interestInput} 
                          onChange={(e) => setInterestInput(e.target.value)} 
                          placeholder="e.g. Cooking"
                          className="flex-1 p-2 rounded-xl border border-slate-200 focus:outline-none"
                        />
                        <button type="button" onClick={handleAddInterest} className="px-3 bg-slate-800 text-white rounded-xl font-bold flex items-center gap-1">Add</button>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {interests.map((it) => (
                          <span key={it} className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-800 font-bold flex items-center gap-1 border border-slate-200">
                            {it} <Trash className="w-3 h-3 text-red-500 cursor-pointer" onClick={() => setInterests(interests.filter(i => i !== it))} />
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Add languages */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Add Language</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          value={langInput} 
                          onChange={(e) => setLangInput(e.target.value)} 
                          className="flex-1 p-2 rounded-xl border border-slate-200 focus:outline-none"
                        />
                        <button type="button" onClick={handleAddLang} className="px-3 bg-slate-850 text-white rounded-xl font-bold flex items-center gap-1">Add</button>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {languages.map((l) => (
                          <span key={l} className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 font-bold flex items-center gap-1 border border-emerald-100">
                            {l} <Trash className="w-3 h-3 text-red-500 cursor-pointer" onClick={() => setLanguages(languages.filter(i => i !== l))} />
                          </span>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>
              </div>
                {/* Portfolio and achievements sections removed as requested */}          </div>

            <button
              type="submit"
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-xl shadow-md transition-all mt-4 cursor-pointer"
            >
              Save Profile changes
            </button>
          </form>
        )}
      </div>

    </div>
  );
};
