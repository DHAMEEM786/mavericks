import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { SeniorModeToggle } from './SeniorModeToggle';
import { LanguageSelector } from './LanguageSelector';
import { VoiceAssistantModal } from './VoiceAssistantModal';
import { Mic, User as UserIcon, LogOut, Sparkles, ShoppingBag, Briefcase, ChevronDown, Bell } from 'lucide-react';
import { requestService, NotificationItem } from '../services/requestService';

export const Navbar: React.FC = () => {
  const { user, role, switchRole, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  React.useEffect(() => {
    if (!user?.uid) return;
    const unsubscribe = requestService.listenNotifications(user.uid, (list) => {
      setNotifications(list);
    });
    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [user?.uid]);

  const handleRoleToggle = async () => {
    const nextRole = role === 'provider' ? 'customer' : 'provider';
    await switchRole(nextRole);
    navigate(nextRole === 'provider' ? '/provider/dashboard' : '/customer/dashboard');
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-700 via-blue-600 to-sky-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <span className="font-extrabold text-xl tracking-tighter">S</span>
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-slate-900">
                Silver<span className="text-blue-600">Hands</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] uppercase font-bold tracking-widest bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full border border-blue-100">
                AI Platform
              </span>
            </div>
          </Link>

          {/* Center Actions / Global Controls */}
          <div className="flex items-center gap-3">
            <SeniorModeToggle />
            <div className="hidden md:block">
              <LanguageSelector />
            </div>

            {/* Voice Mic Trigger */}
            <button
              onClick={() => setIsVoiceOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold border border-blue-200 transition-colors"
              title="Activate AI Voice Assistant"
            >
              <Mic className="w-4 h-4 text-blue-600 animate-pulse" />
              <span className="hidden sm:inline">{t('voiceAssistant')}</span>
            </button>
          </div>

          {/* Right Actions: Role Switch & Profile */}
          <div className="flex items-center gap-3">
            {/* Role Switcher Pill */}
            <button
              onClick={handleRoleToggle}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors border border-slate-200"
              title="Switch between Earn and Customer view"
            >
              {role === 'provider' ? (
                <>
                  <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                  <span>{t('providerMode')}</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5 text-blue-600" />
                  <span>{t('customerMode')}</span>
                </>
              )}
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <div className="relative">
                  <button
                    onClick={() => {
                      setIsNotifOpen(!isNotifOpen);
                      setIsMenuOpen(false);
                    }}
                    className="p-2 text-slate-550 hover:text-blue-600 rounded-full hover:bg-slate-50 transition relative cursor-pointer"
                  >
                    <Bell className="w-5 h-5" />
                    {notifications.filter(n => !n.read).length > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white animate-pulse" />
                    )}
                  </button>

                  {isNotifOpen && (
                    <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-slide-up max-h-[320px] overflow-y-auto">
                      <div className="px-4 py-1.5 border-b border-slate-100 flex items-center justify-between">
                        <p className="text-xs font-black text-slate-800">{t('notifications')}</p>
                        {notifications.filter(n => !n.read).length > 0 && (
                          <button
                            onClick={async () => {
                              for (const n of notifications) {
                                if (!n.read && n.id) {
                                  await requestService.markNotificationRead(n.id);
                                }
                              }
                            }}
                            className="text-[9px] font-black text-blue-600 hover:underline cursor-pointer"
                          >
                            {t('markAllRead')}
                          </button>
                        )}
                      </div>

                      {notifications.length === 0 ? (
                        <p className="text-[10px] text-slate-400 font-bold text-center py-8">{t('noNotifications')}</p>
                      ) : (
                        <div className="divide-y divide-slate-50">
                          {notifications.map((n) => (
                            <div
                              key={n.id}
                              onClick={async () => {
                                if (!n.read && n.id) {
                                  await requestService.markNotificationRead(n.id);
                                }
                                setIsNotifOpen(false);
                                if (role === 'provider') {
                                  navigate('/provider/requests');
                                } else {
                                  navigate('/customer/orders');
                                }
                              }}
                              className={`px-4 py-2.5 text-left cursor-pointer transition hover:bg-slate-50 ${
                                !n.read ? 'bg-blue-50/40' : ''
                              }`}
                            >
                              <p className="text-xs font-black text-slate-800 leading-snug">{n.title}</p>
                              <p className="text-[10px] text-slate-550 leading-normal mt-0.5">{n.message}</p>
                              <span className="text-[8px] text-slate-400 font-semibold block mt-1">
                                {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="relative">
                <button
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  className="flex items-center gap-2 p-1 pl-2 rounded-full border border-slate-200 hover:border-slate-300 bg-white transition-colors"
                >
                  <img
                    src={user.photoURL || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80"}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover border border-blue-200"
                  />
                  <span className="hidden md:inline-block text-xs font-semibold text-slate-700 max-w-[100px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 mr-1" />
                </button>

                {isMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-slide-up">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                    </div>

                    <Link
                      to={role === 'provider' ? '/provider/dashboard' : '/customer/dashboard'}
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Sparkles className="w-4 h-4 text-blue-600" />
                      <span>Dashboard</span>
                    </Link>

                    <Link
                      to={role === 'provider' ? '/provider/profile' : '/customer/profile'}
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <UserIcon className="w-4 h-4 text-slate-400" />
                      <span>{t('myProfile')}</span>
                    </Link>

                    <div className="border-t border-slate-100 my-1"></div>

                    <button
                      onClick={() => {
                        setIsMenuOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t('logout')}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-blue-600 transition-colors"
                >
                  {t('login')}
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-full shadow-md shadow-blue-500/20 transition-all"
                >
                  {t('signup')}
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Voice Assistant Popup Modal */}
      <VoiceAssistantModal
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
      />
    </>
  );
};
