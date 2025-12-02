import React, { useState, useEffect } from 'react';
import { authHelpers } from '../supabaseClient';
import { createUserSettings } from '../services/dataService';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { Toggle } from '../components/ui/Toggle';
import { LANGUAGES } from '../constants';
import { useNavigate } from 'react-router-dom';
import { AppRoute } from '../types';
import { Globe, Mic, Layers, ArrowRight, Check } from 'lucide-react';

export const Onboarding: React.FC = () => {
  const [step, setStep] = useState(1);
  const [primaryLang, setPrimaryLang] = useState('en');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Consents
  const [voiceConsent, setVoiceConsent] = useState(true);
  const [textConsent, setTextConsent] = useState(true);
  const [overlayConsent, setOverlayConsent] = useState(true);

  const handleFinish = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await authHelpers.getSession();
      if (!session) {
        alert('No active session found. Please log in again.');
        navigate(AppRoute.AUTH);
        return;
      }

      const result = await createUserSettings(session.user.id, {
        primary_language: primaryLang,
        allow_voice_translation: voiceConsent,
        allow_text_translation: textConsent,
        allow_overlay_demo: overlayConsent,
      });

      if (result) {
        navigate(AppRoute.TEXT_TRANSLATE);
      } else {
        throw new Error('Database insert returned null');
      }
    } catch (error) {
      console.error(error);
      alert('Failed to save settings. Please ensure your database is set up with the correct tables and RLS policies.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 flex flex-col p-6">
      <div className="flex-1 flex flex-col justify-center max-w-lg mx-auto w-full">
        {step === 1 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="text-center space-y-4">
              <div className="bg-brand-100 dark:bg-brand-900 w-20 h-20 rounded-full flex items-center justify-center mx-auto text-brand-600 dark:text-brand-300">
                <Globe size={40} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">What's your primary language?</h1>
              <p className="text-gray-500 dark:text-gray-400">
                We'll translate everything else into this language for you.
              </p>
            </div>

            <Select
              options={LANGUAGES}
              value={primaryLang}
              onChange={(e) => setPrimaryLang(e.target.value)}
              className="text-lg py-4"
            />

            <Button onClick={() => setStep(2)} className="w-full group">
              Continue <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="text-center space-y-4">
               <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Feature Permissions</h1>
               <p className="text-gray-500 dark:text-gray-400">
                 Customize how UniVox works for you. These are simulated permissions for this prototype.
               </p>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 space-y-2 border border-gray-100 dark:border-gray-700">
              <Toggle
                label="Microphone Access"
                description="Required for voice translation simulation."
                checked={voiceConsent}
                onChange={setVoiceConsent}
              />
              <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
               <Toggle
                label="Text Translation"
                description="Allow text processing."
                checked={textConsent}
                onChange={setTextConsent}
              />
              <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
               <Toggle
                label="Overlay Demo"
                description="Simulate translation over other apps."
                checked={overlayConsent}
                onChange={setOverlayConsent}
              />
            </div>

            <Button onClick={handleFinish} isLoading={loading} className="w-full">
              Get Started <Check className="ml-2 w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
      
      <div className="py-6 flex justify-center space-x-2">
         <div className={`h-2 w-2 rounded-full transition-colors ${step === 1 ? 'bg-brand-600' : 'bg-gray-300 dark:bg-gray-700'}`}></div>
         <div className={`h-2 w-2 rounded-full transition-colors ${step === 2 ? 'bg-brand-600' : 'bg-gray-300 dark:bg-gray-700'}`}></div>
      </div>
    </div>
  );
};
