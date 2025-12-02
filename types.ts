export interface UserSettings {
  id?: string;
  user_id: string;
  primary_language: string;
  target_language: string | null;
  allow_voice_translation: boolean;
  allow_text_translation: boolean;
  allow_overlay_demo: boolean;
  allow_voice_clone_consent: boolean;
  dark_mode: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface TranslationHistoryItem {
  id?: string;
  user_id: string;
  type: 'text' | 'call_simulator';
  source_language: string;
  target_language: string;
  source_text: string;
  translated_text: string;
  created_at?: string;
}

export interface LanguageOption {
  code: string;
  name: string;
  flag: string;
}

export enum AppRoute {
  AUTH = '/auth',
  ONBOARDING = '/onboarding',
  TEXT_TRANSLATE = '/text-translate',
  CALL_TRANSLATE = '/call-translate',
  OVERLAY_DEMO = '/overlay-demo',
  SETTINGS = '/settings',
}
