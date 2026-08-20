import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { MobileBottomNav } from '../components/MobileBottomNav';
import { Footer } from '../components/Footer';
import { HelpChatbot } from '../components/HelpChatbot';
import { useAuth } from '../contexts/AuthContext';

export const MainLayout: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();

  // Hide sidebar on Landing Page, Login, Signup, Role Selection
  const isPublicPage = ['/', '/login', '/signup', '/role-selection'].includes(location.pathname);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      <div className="flex-1 max-w-7xl w-full mx-auto flex">
        {user && !isPublicPage && <Sidebar />}

        <main className={`flex-1 p-4 sm:p-6 lg:p-8 min-w-0 ${user && !isPublicPage ? 'pb-24 lg:pb-8' : ''}`}>
          <Outlet />
        </main>
      </div>

      {user && !isPublicPage && <MobileBottomNav />}

      <HelpChatbot />

      <Footer />
    </div>
  );
};
