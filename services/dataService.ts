import { supabase, isMockMode } from '../supabaseClient';
import { UserSettings, TranslationHistoryItem } from '../types';
import { DEFAULT_SETTINGS } from '../constants';

// --- LocalStorage Helpers for Mock Mode ---
const MOCK_DB_SETTINGS_KEY = 'univox-mock-settings';
const MOCK_DB_HISTORY_KEY = 'univox-mock-history';

// --- User Settings ---

export const getUserSettings = async (userId: string): Promise<UserSettings | null> => {
  if (isMockMode) {
    const allSettings = JSON.parse(localStorage.getItem(MOCK_DB_SETTINGS_KEY) || '{}');
    return allSettings[userId] || null;
  }

  try {
    const { data, error } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      console.error('Error fetching settings:', error);
      return null;
    }
    return data as UserSettings;
  } catch (err) {
    console.error('Unexpected error fetching settings:', err);
    return null;
  }
};

export const createUserSettings = async (userId: string, settings: Partial<UserSettings>): Promise<UserSettings | null> => {
  if (isMockMode) {
    const allSettings = JSON.parse(localStorage.getItem(MOCK_DB_SETTINGS_KEY) || '{}');
    const newSettings = { ...DEFAULT_SETTINGS, ...settings, user_id: userId, id: 'mock-settings-' + Date.now() };
    allSettings[userId] = newSettings;
    localStorage.setItem(MOCK_DB_SETTINGS_KEY, JSON.stringify(allSettings));
    return newSettings;
  }

  const newSettings = { ...DEFAULT_SETTINGS, ...settings, user_id: userId };
  const { data, error } = await supabase
    .from('user_settings')
    .insert([newSettings])
    .select()
    .single();

  if (error) {
    console.error('Error creating settings:', error);
    return null;
  }
  return data as UserSettings;
};

export const updateUserSettings = async (userId: string, settings: Partial<UserSettings>): Promise<UserSettings | null> => {
  if (isMockMode) {
    const allSettings = JSON.parse(localStorage.getItem(MOCK_DB_SETTINGS_KEY) || '{}');
    if (!allSettings[userId]) return null;
    
    const updated = { ...allSettings[userId], ...settings, updated_at: new Date().toISOString() };
    allSettings[userId] = updated;
    localStorage.setItem(MOCK_DB_SETTINGS_KEY, JSON.stringify(allSettings));
    return updated;
  }

  const { data, error } = await supabase
    .from('user_settings')
    .update({ ...settings, updated_at: new Date().toISOString() })
    .eq('user_id', userId)
    .select()
    .single();

  if (error) {
    console.error('Error updating settings:', error);
    return null;
  }
  return data as UserSettings;
};

// --- Translation History ---

export const getTranslationHistory = async (userId: string, limit = 5): Promise<TranslationHistoryItem[]> => {
  if (isMockMode) {
    const allHistory = JSON.parse(localStorage.getItem(MOCK_DB_HISTORY_KEY) || '[]');
    return allHistory
      .filter((item: TranslationHistoryItem) => item.user_id === userId)
      .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, limit);
  }

  const { data, error } = await supabase
    .from('translation_history')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching history:', error);
    return [];
  }
  return data as TranslationHistoryItem[];
};

export const saveTranslation = async (item: Omit<TranslationHistoryItem, 'id' | 'created_at'>): Promise<TranslationHistoryItem | null> => {
  if (isMockMode) {
    const allHistory = JSON.parse(localStorage.getItem(MOCK_DB_HISTORY_KEY) || '[]');
    const newItem = { ...item, id: 'mock-hist-' + Date.now(), created_at: new Date().toISOString() };
    allHistory.push(newItem);
    localStorage.setItem(MOCK_DB_HISTORY_KEY, JSON.stringify(allHistory));
    return newItem;
  }

  const { data, error } = await supabase
    .from('translation_history')
    .insert([item])
    .select()
    .single();

  if (error) {
    console.error('Error saving translation:', error);
    return null;
  }
  return data as TranslationHistoryItem;
};
