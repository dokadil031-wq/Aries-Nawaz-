import React, { useState } from 'react';
import { authHelpers, isMockMode } from '../supabaseClient';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useNavigate } from 'react-router-dom';
import { AppRoute } from '../types';
import { Languages } from 'lucide-react';
import { getUserSettings } from '../services/dataService';

export const Auth: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handlePostAuth = async (userId: string) => {
    // Check if user has settings to determine where to send them
    const settings = await getUserSettings(userId);
    if (settings) {
      navigate(AppRoute.TEXT_TRANSLATE);
    } else {
      navigate(AppRoute.ONBOARDING);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (isSignUp && password !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      if (isSignUp) {
        // Use helper which handles Mock Mode
        const { data, error } = await authHelpers.signUp({ email, password });
        if (error) throw error;
        
        if (data.session) {
           await handlePostAuth(data.session.user.id);
        } else {
           alert('Registration successful! Please check your email for the confirmation link.');
           setIsSignUp(false);
        }
      } else {
        // Use helper which handles Mock Mode
        const { data, error } = await authHelpers.signInWithPassword({ email, password });
        if (error) throw error;
        
        if (data.session) {
          await handlePostAuth(data.session.user.id);
        }
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-gradient-to-b from-brand-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-brand-600 rounded-2xl flex items-center justify-center shadow-lg transform rotate-3">
             <Languages className="text-white w-10 h-10" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900 dark:text-white">
            UniVox
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Real-time Translation Prototype
          </p>
          {isMockMode && (
            <span className="inline-block mt-2 px-2 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-full">
              Demo Mode (No Backend)
            </span>
          )}
        </div>

        <div className="bg-white dark:bg-gray-800 shadow-xl rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
          {/* Tabs for Login / Sign Up */}
          <div className="flex border-b border-gray-200 dark:border-gray-700">
            <button
              onClick={() => { setIsSignUp(false); setError(null); }}
              className={`flex-1 py-4 text-sm font-medium transition-colors ${
                !isSignUp 
                  ? 'bg-white dark:bg-gray-800 text-brand-600 border-b-2 border-brand-600' 
                  : 'bg-gray-50 dark:bg-gray-900/50 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              Log In
            </button>
            <button
              onClick={() => { setIsSignUp(true); setError(null); }}
              className={`flex-1 py-4 text-sm font-medium transition-colors ${
                isSignUp 
                  ? 'bg-white dark:bg-gray-800 text-brand-600 border-b-2 border-brand-600' 
                  : 'bg-gray-50 dark:bg-gray-900/50 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              Sign Up
            </button>
          </div>

          <div className="p-8">
            <form className="space-y-6" onSubmit={handleAuth}>
              <Input
                label="Email address"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
              <Input
                label="Password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
              
              {isSignUp && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                  <Input
                    label="Confirm Password"
                    type="password"
                    required={isSignUp}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>
              )}

              {error && (
                <div className="text-red-500 text-sm text-center bg-red-50 dark:bg-red-900/20 p-2 rounded">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full" isLoading={loading}>
                {isSignUp ? 'Create Account' : 'Sign In'}
              </Button>
            </form>
          </div>
        </div>
        
        <div className="text-center text-xs text-gray-400">
           <p>Prototype Version 1.0</p>
        </div>
      </div>
    </div>
  );
};
