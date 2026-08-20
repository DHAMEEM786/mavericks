import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LayoutDashboard, Package, ShoppingBag, User, Search, Bot } from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const { role } = useAuth();

  const providerLinks = [
    { to: '/provider/dashboard', label: 'Home', icon: LayoutDashboard },
    { to: '/provider/products', label: 'Products', icon: Package },
    { to: '/provider/ai-assistant', label: 'AI', icon: Bot },
    { to: '/provider/orders', label: 'Orders', icon: ShoppingBag },
    { to: '/provider/profile', label: 'Profile', icon: User },
  ];

  const customerLinks = [
    { to: '/customer/dashboard', label: 'Home', icon: LayoutDashboard },
    { to: '/customer/search', label: 'Search', icon: Search },
    { to: '/customer/orders', label: 'Orders', icon: ShoppingBag },
    { to: '/customer/profile', label: 'Profile', icon: User },
  ];

  const links = role === 'provider' ? providerLinks : customerLinks;

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-2 flex items-center justify-around shadow-lg">
      {links.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all ${
                isActive
                  ? 'text-blue-600 font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};
