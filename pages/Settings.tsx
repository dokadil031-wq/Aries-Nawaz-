import React, { useEffect, useState } from 'react';
import { authHelpers } from '../supabaseClient';
import { getUserSettings, updateUserSettings } from '../services/dataService';
import { LANGUAGES } from '../constants';
import { Select } from '../components/ui/Select';
import { Toggle } from '../components/ui/Toggle';
import { Button } from '../components/ui/Button';
import { UserSettings as UserSettingsType } from '../types';
import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Settings: React.FC = () => {
  const [settings, setSettings] = useState<UserSettingsType | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetch = async () => {
      const { data: { session } } = await authHelpers.getSession();
      if (session) {
        const s = await getUserSettings(session.user.id);
        setSettings(s);
      }
    };
    fetch();
  }, []);

  const handleChange = async (key: keyof UserSettingsType, value: any) => {
    if (!settings) return;
    
    // Optimistic update
    setSettings({ ...settings, [key]: value });

    // Handle global side effects (like dark mode)
    if (key === 'dark_mode') {
      if (value) document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
    }

    const { data: { session } } = await authHelpers.getSession();
    if (session) {
       await updateUserSettings(session.user.id, { [key]: value });
    }
  };

  const handleLogout = async () => {
    await authHelpers.signOut();
    navigate('/auth');
  };

  if (!settings) return <div className="p-6">Loading settings...</div>;

  return (
    <div className="p-6 space-y-8 pb-24">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>

      <div className="space-y-6">
        <section>
          <h2 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Language Preferences</h2>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
             <Select 
               label="Primary Language" 
               options={LANGUAGES}
               value={settings.primary_language}
               onChange={(e) => handleChange('primary_language', e.target.value)}
             />
             <Select 
               label="Default Target Language" 
               options={LANGUAGES}
               value={settings.target_language || 'es'}
               onChange={(e) => handleChange('target_language', e.target.value)}
             />
          </div>
        </section>

        <section>
          <h2 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Features & Permissions</h2>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
             <Toggle
               label="Live Voice Translation"
               checked={settings.allow_voice_translation}
               onChange={(v) => handleChange('allow_voice_translation', v)}
             />
             <Toggle
               label="Text Translation"
               checked={settings.allow_text_translation}
               onChange={(v) => handleChange('allow_text_translation', v)}
             />
             <Toggle
               label="Overlay Demo"
               checked={settings.allow_overlay_demo}
               onChange={(v) => handleChange('allow_overlay_demo', v)}
             />
             <Toggle
               label="Voice Cloning Consent"
               description="Allow simulated voice cloning for demos."
               checked={settings.allow_voice_clone_consent}
               onChange={(v) => handleChange('allow_voice_clone_consent', v)}
             />
          </div>
        </section>

        <section>
          <h2 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Appearance</h2>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
             <Toggle
               label="Dark Mode"
               checked={settings.dark_mode}
               onChange={(v) => handleChange('dark_mode', v)}
             />
          </div>
        </section>

        <Button variant="outline" className="w-full text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={handleLogout}>
          <LogOut size={18} className="mr-2" /> Sign Out
        </Button>
      </div>
    </div>
  );
};
