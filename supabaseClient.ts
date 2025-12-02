import { createClient, Session, User } from '@supabase/supabase-js';

// Use import.meta.env for Vite compatibility
const envUrl = (import.meta as any).env?.VITE_SUPABASE_URL;
const envKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

// Check if we are using the placeholder or missing keys
const isPlaceholder = !envUrl || envUrl.includes('xyzcompany');
export const isMockMode = isPlaceholder;

if (isMockMode) {
  console.warn('⚠️ No valid Supabase credentials found. Running in MOCK MODE (LocalStorage).');
}

const supabaseUrl = envUrl || 'https://xyzcompany.supabase.co';
const supabaseAnonKey = envKey || 'public-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// --- Mock Auth & Session Helpers ---

const MOCK_SESSION_KEY = 'univox-mock-session';

// Helper to simulate a session object
const getMockSession = (): Session | null => {
  const stored = localStorage.getItem(MOCK_SESSION_KEY);
  return stored ? JSON.parse(stored) : null;
};

// Custom Event for Auth Changes in Mock Mode
export const mockAuthEvent = new EventTarget();

export const authHelpers = {
  // Get Session (Mock or Real)
  getSession: async () => {
    if (isMockMode) {
      const session = getMockSession();
      return { data: { session }, error: null };
    }
    return await supabase.auth.getSession();
  },

  // Sign Up (Mock or Real)
  signUp: async ({ email, password }: any) => {
    if (isMockMode) {
      // Simulate network delay
      await new Promise(r => setTimeout(r, 800));
      
      const newUser: User = {
        id: 'mock-user-' + Date.now(),
        aud: 'authenticated',
        role: 'authenticated',
        email: email,
        app_metadata: { provider: 'email' },
        user_metadata: {},
        created_at: new Date().toISOString(),
      } as any;

      const newSession: Session = {
        access_token: 'mock-token-' + Date.now(),
        refresh_token: 'mock-refresh-' + Date.now(),
        expires_in: 3600,
        token_type: 'bearer',
        user: newUser,
      };

      localStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(newSession));
      mockAuthEvent.dispatchEvent(new Event('authStateChange'));
      return { data: { session: newSession, user: newUser }, error: null };
    }
    return await supabase.auth.signUp({ email, password });
  },

  // Sign In (Mock or Real)
  signInWithPassword: async ({ email, password }: any) => {
    if (isMockMode) {
      await new Promise(r => setTimeout(r, 800));
      
      // For mock mode, we accept any login if it "exists" or just create a new session for simplicity in prototype
      // But to emulate "Create Account" vs "Login", we'll just succeed for any credentials in V1 prototype
      const newUser: User = {
        id: 'mock-user-demo', 
        aud: 'authenticated',
        role: 'authenticated',
        email: email,
        app_metadata: {},
        user_metadata: {},
        created_at: new Date().toISOString(),
      } as any;

      const newSession: Session = {
        access_token: 'mock-token',
        refresh_token: 'mock-refresh',
        expires_in: 3600,
        token_type: 'bearer',
        user: newUser,
      };

      localStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(newSession));
      mockAuthEvent.dispatchEvent(new Event('authStateChange'));
      return { data: { session: newSession, user: newUser }, error: null };
    }
    return await supabase.auth.signInWithPassword({ email, password });
  },

  // Sign Out (Mock or Real)
  signOut: async () => {
    if (isMockMode) {
      localStorage.removeItem(MOCK_SESSION_KEY);
      mockAuthEvent.dispatchEvent(new Event('authStateChange'));
      return { error: null };
    }
    return await supabase.auth.signOut();
  }
};
