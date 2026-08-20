import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  LayoutDashboard, 
  User, 
  Sparkles, 
  Package, 
  Wrench, 
  ShoppingBag, 
  TrendingUp, 
  Bot, 
  Search,
  Bell,
  Calendar
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { role } = useAuth();
  const { t } = useLanguage();

  const providerLinks: { to: string; labelKey: string; icon: React.ComponentType<any>; badge?: string }[] = [
    { to: '/provider/dashboard', labelKey: 'dashboardText', icon: LayoutDashboard },
    { to: '/provider/ai-assistant', labelKey: 'aiAssistant', icon: Bot, badge: 'AI' },
    { to: '/provider/requests', labelKey: 'incomingRequests', icon: Sparkles },
    { to: '/provider/calendar', labelKey: 'workCalendar', icon: Calendar },
    { to: '/provider/products', labelKey: 'myProducts', icon: Package },
    { to: '/provider/services', labelKey: 'myServices', icon: Wrench },
    { to: '/provider/orders', labelKey: 'myOrders', icon: ShoppingBag },
    { to: '/provider/earnings', labelKey: 'earnings', icon: TrendingUp },
    { to: '/provider/profile', labelKey: 'myProfile', icon: User },
  ];

  const customerLinks: { to: string; labelKey: string; icon: React.ComponentType<any>; badge?: string }[] = [
    { to: '/customer/dashboard', labelKey: 'explore', icon: LayoutDashboard },
    { to: '/customer/search', labelKey: 'searchMatch', icon: Search },
    { to: '/customer/orders', labelKey: 'myOrders', icon: ShoppingBag },
    { to: '/customer/profile', labelKey: 'myProfile', icon: User },
  ];

  const links = role === 'provider' ? providerLinks : customerLinks;

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-slate-200 min-h-[calc(100vh-4rem)] p-4 sticky top-16">
      <div className="mb-4 px-3 py-2 bg-blue-50/70 border border-blue-100 rounded-xl">
        <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">{t('activeWorkspace')}</p>
        <p className="text-sm font-semibold text-slate-800 capitalize">
          {role === 'provider' ? t('providerMode') : t('customerMode')}
        </p>
      </div>

      <nav className="flex-1 space-y-1.5">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <div className="flex items-center gap-3">
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{t(item.labelKey)}</span>
              </div>
              {item.badge && (
                <span className="px-1.5 py-0.5 text-[10px] font-bold bg-amber-400 text-slate-900 rounded-md">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* AI Assistance Promo Card */}
      <div className="mt-auto p-4 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg shadow-blue-600/20 relative overflow-hidden">
        <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
        <div className="flex items-center gap-2 text-xs font-bold text-blue-200 mb-1">
          <Bot className="w-4 h-4" />
          <span>SilverHands AI</span>
        </div>
        <p className="text-xs font-medium text-white/90 leading-snug">
          Need help adding products or matching customers?
        </p>
      </div>
    </aside>
  );
};
