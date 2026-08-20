import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Heart, 
  Bot, 
  CheckCircle2, 
  ChefHat, 
  Scissors, 
  GraduationCap, 
  Palette, 
  MapPin, 
  Mic
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { user, role } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleStartJourney = () => {
    if (user) {
      navigate(role === 'provider' ? '/provider/dashboard' : '/customer/dashboard');
    } else {
      navigate('/role-selection');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      
      {/* HERO SECTION */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden bg-gradient-to-b from-blue-50/80 via-white to-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Hero Text */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/80 text-blue-800 font-semibold text-xs border border-blue-200 shadow-xs">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span>AI-Powered Livelihood Ecosystem for India</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                Your Skills. <br />
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                  Your Experience.
                </span> <br />
                Your Income.
              </h1>

              <p className="text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                {t('heroSubtitle')}
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <button
                  onClick={handleStartJourney}
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base shadow-lg shadow-blue-600/30 hover:shadow-xl hover:shadow-blue-600/40 flex items-center justify-center gap-3 transition-all duration-200 transform hover:-translate-y-0.5"
                >
                  <span>{t('startJourney')}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>

                <Link
                  to="/customer/search"
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 font-semibold text-base border border-slate-200 shadow-sm flex items-center justify-center gap-2 transition-all"
                >
                  <span>{t('findSkill')}</span>
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="pt-6 border-t border-slate-200/60 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-500 font-medium">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span>Cloud Firestore Connected</span>
                </div>
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-red-500" />
                  <span>Senior Citizen Accessible</span>
                </div>
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-indigo-600" />
                  <span>AI Skill Extraction</span>
                </div>
              </div>
            </div>

            {/* Right Interactive Hero Animation Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-blue-100 space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none"></div>

                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-extrabold text-xl shadow-md">
                      👵
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Senior Skilled Citizen</h4>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-blue-600" /> Salem, Tamil Nadu
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-green-100 text-green-800 text-[11px] font-bold">
                    ✓ Real Verification
                  </span>
                </div>

                {/* Voice / Text AI detection step */}
                <div className="bg-blue-50/70 p-4 rounded-2xl border border-blue-100 space-y-2">
                  <div className="flex items-center justify-between text-xs text-blue-700 font-bold">
                    <span className="flex items-center gap-1.5">
                      <Mic className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
                      Voice Input Engine
                    </span>
                    <span>AI Step 1</span>
                  </div>
                  <p className="text-xs text-slate-700 italic">
                    "I have 25 years of experience making traditional Tamil snacks and pickles."
                  </p>
                </div>

                {/* AI Extracted Skills */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Structured Skill Output
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 rounded-xl bg-blue-100 text-blue-900 text-xs font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                      Traditional Cooking
                    </span>
                    <span className="px-3 py-1 rounded-xl bg-blue-100 text-blue-900 text-xs font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                      Pickle Making
                    </span>
                    <span className="px-3 py-1 rounded-xl bg-blue-100 text-blue-900 text-xs font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                      Snack Catering
                    </span>
                  </div>
                </div>

                {/* AI Generated Income Result */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 rounded-2xl shadow-md flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-medium text-blue-100">Live AI Business Matching</p>
                    <h5 className="font-bold text-base">New Livelihood Opportunities</h5>
                  </div>
                  <span className="px-3 py-1 bg-white text-blue-900 font-extrabold text-sm rounded-xl">
                    100% Real
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* HOW IT WORKS (DISCOVER -> CREATE -> MATCH -> EARN -> GROW) */}
      <section className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold text-slate-900">How SilverHands Works</h2>
            <p className="text-slate-600 text-base mt-2">
              Transforming years of wisdom into dignity, financial freedom, and community connection.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {[
              { num: '01', title: 'DISCOVER', desc: 'Share your skills through simple voice or text input.' },
              { num: '02', title: 'CREATE', desc: 'AI builds your business profile, products, & services.' },
              { num: '03', title: 'MATCH', desc: 'Customers find you with 90%+ AI recommendation matches.' },
              { num: '04', title: 'EARN', desc: 'Receive bookings & orders directly with transparent tracking.' },
              { num: '05', title: 'GROW', desc: 'Get weekly AI insights to add new products & expand earnings.' },
            ].map((step, idx) => (
              <div
                key={idx}
                className="bg-[#F8FAFC] rounded-2xl p-5 border border-slate-200/80 hover:border-blue-300 transition-all hover:shadow-md relative group"
              >
                <span className="text-2xl font-black text-blue-600 opacity-40 group-hover:opacity-100 transition-opacity">
                  {step.num}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-2 mb-1">{step.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* POPULAR SKILLS CATEGORIES */}
      <section className="py-16 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <h2 className="text-3xl font-extrabold text-slate-900">Popular Skills & Services</h2>
              <p className="text-slate-600 text-sm mt-1">Explore authentic local offerings from experienced citizens.</p>
            </div>
            <Link
              to="/customer/search"
              className="inline-flex items-center gap-2 font-bold text-blue-600 hover:text-blue-700 text-sm"
            >
              <span>Explore All Categories</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: ChefHat, title: 'Traditional Food', desc: 'Pickles, Snacks, Catering' },
              { icon: Scissors, title: 'Tailoring & Stitching', desc: 'Blouses, Alterations, Embroidery' },
              { icon: GraduationCap, title: 'Tutoring & Mentoring', desc: 'Math, Tamil, Science' },
              { icon: Palette, title: 'Handicrafts & Arts', desc: 'Potli Bags, Zardozi, Paintings' },
            ].map((cat, idx) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={idx}
                  to={`/customer/search?category=${encodeURIComponent(cat.title)}`}
                  className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-blue-500 hover:shadow-lg transition-all group"
                >
                  <div className="w-12 h-12 rounded-xl bg-blue-50 group-hover:bg-blue-600 text-blue-600 group-hover:text-white flex items-center justify-center transition-colors mb-3">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors">
                    {cat.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">{cat.desc}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-20 bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 text-center relative z-10 space-y-6">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            25 Years of Experience → 1 New Income Opportunity
          </h2>
          <p className="text-blue-100 text-lg max-w-2xl mx-auto">
            Join senior citizens and homemakers turning lifelong skills into real income.
          </p>
          <div className="pt-4">
            <button
              onClick={handleStartJourney}
              className="px-10 py-4 rounded-2xl bg-white text-blue-900 font-extrabold text-lg shadow-2xl hover:bg-blue-50 transition-all transform hover:scale-105"
            >
              Start Your Journey Today
            </button>
          </div>
        </div>
      </section>

    </div>
  );
};
