import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { MessageSquare, Phone, Layers, Settings, Loader2 } from 'lucide-react';
import { supabase, authHelpers, mockAuthEvent, isMockMode } from '../supabaseClient';
import { getUserSettings } from '../services/dataService';
import { AppRoute } from '../types';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  const checkAuthAndSettings = async () => {
    // Use helper to get session (Real or Mock)
    const { data: { session } } = await authHelpers.getSession();
    
    if (!session) {
      if (location.pathname !== AppRoute.AUTH) {
        navigate(AppRoute.AUTH);
      }
      setLoading(false);
      return;
    }

    // Check settings to see if onboarding is needed
    const settings = await getUserSettings(session.user.id);
    
    if (!settings && location.pathname !== AppRoute.ONBOARDING) {
      navigate(AppRoute.ONBOARDING);
    } else if (settings) {
      // Apply Dark Mode
      if (settings.dark_mode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }

      // If trying to access auth/onboarding while setup, go to main
      if (location.pathname === AppRoute.AUTH || location.pathname === AppRoute.ONBOARDING) {
         navigate(AppRoute.TEXT_TRANSLATE);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    checkAuthAndSettings();
    
    let subscription: any;
    
    if (isMockMode) {
      // Listen to custom event for mock mode
      const handleMockAuth = () => {
         checkAuthAndSettings();
      };
      mockAuthEvent.addEventListener('authStateChange', handleMockAuth);
      return () => {
        mockAuthEvent.removeEventListener('authStateChange', handleMockAuth);
      }
    } else {
      // Real Supabase listener
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!session && location.pathname !== AppRoute.AUTH) {
          navigate(AppRoute.AUTH);
        }
      });
      subscription = data.subscription;
      return () => {
        if (subscription) subscription.unsubscribe();
      };
    }
  }, [navigate, location.pathname]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <Loader2 className="w-10 h-10 animate-spin text-brand-600" />
      </div>
    );
  }

  // If on Auth or Onboarding, don't show the main nav
  const isPublic = location.pathname === AppRoute.AUTH || location.pathname === AppRoute.ONBOARDING;

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans overflow-hidden">
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0 relative">
        <div className="max-w-md mx-auto min-h-full bg-white dark:bg-gray-900 shadow-xl md:max-w-2xl lg:max-w-4xl w-full">
           {children}
        </div>
      </main>

      {!isPublic && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-50">
          <div className="max-w-md mx-auto md:max-w-2xl lg:max-w-4xl flex justify-around items-center h-16">
            <NavLink 
              to={AppRoute.TEXT_TRANSLATE} 
              className={({ isActive }) => `flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive ? 'text-brand-600 dark:text-brand-400' : 'text-gray-500 dark:text-gray-400'}`}
            >
              <MessageSquare size={20} />
              <span className="text-[10px] font-medium">Text</span>
            </NavLink>
            <NavLink 
              to={AppRoute.CALL_TRANSLATE}
              className={({ isActive }) => `flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive ? 'text-brand-600 dark:text-brand-400' : 'text-gray-500 dark:text-gray-400'}`}
            >
              <Phone size={20} />
              <span className="text-[10px] font-medium">Call</span>
            </NavLink>
            <NavLink 
              to={AppRoute.OVERLAY_DEMO}
              className={({ isActive }) => `flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive ? 'text-brand-600 dark:text-brand-400' : 'text-gray-500 dark:text-gray-400'}`}
            >
              <Layers size={20} />
              <span className="text-[10px] font-medium">Demo</span>
            </NavLink>
            <NavLink 
              to={AppRoute.SETTINGS}
              className={({ isActive }) => `flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive ? 'text-brand-600 dark:text-brand-400' : 'text-gray-500 dark:text-gray-400'}`}
            >
              <Settings size={20} />
              <span className="text-[10px] font-medium">Settings</span>
            </NavLink>
          </div>
        </nav>
      )}
    </div>
  );
};
