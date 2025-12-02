import React, { useEffect, useState } from 'react';
import { ArrowRightLeft, Copy, Check } from 'lucide-react';
import { authHelpers } from '../supabaseClient';
import { getUserSettings, saveTranslation, getTranslationHistory } from '../services/dataService';
import { translateText } from '../services/translationService';
import { LANGUAGES } from '../constants';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { TextArea } from '../components/ui/Input';
import { TranslationHistoryItem } from '../types';

export const TextTranslator: React.FC = () => {
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('es');
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [history, setHistory] = useState<TranslationHistoryItem[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await authHelpers.getSession();
      if (session) {
        const settings = await getUserSettings(session.user.id);
        if (settings) {
          setSourceLang(settings.primary_language);
          if (settings.target_language) setTargetLang(settings.target_language);
        }
        const hist = await getTranslationHistory(session.user.id);
        setHistory(hist);
      }
    };
    init();
  }, []);

  const handleSwap = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setInputText(outputText); // Swap content too
    setOutputText(inputText);
  };

  const handleTranslate = async () => {
    if (!inputText.trim()) return;
    setIsTranslating(true);
    
    try {
      const translated = await translateText(sourceLang, targetLang, inputText);
      setOutputText(translated);

      const { data: { session } } = await authHelpers.getSession();
      if (session) {
        const saved = await saveTranslation({
          user_id: session.user.id,
          type: 'text',
          source_language: sourceLang,
          target_language: targetLang,
          source_text: inputText,
          translated_text: translated,
        });
        if (saved) {
           setHistory(prev => [saved, ...prev].slice(0, 5));
        }
      }
    } finally {
      setIsTranslating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-4 md:p-6 space-y-6 h-full flex flex-col">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Text Translate</h1>
      
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 space-y-4">
        <div className="flex items-center space-x-2">
          <Select 
            options={LANGUAGES} 
            value={sourceLang} 
            onChange={(e) => setSourceLang(e.target.value)} 
            className="flex-1"
          />
          <button 
            onClick={handleSwap}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors"
          >
            <ArrowRightLeft size={20} />
          </button>
          <Select 
            options={LANGUAGES} 
            value={targetLang} 
            onChange={(e) => setTargetLang(e.target.value)} 
            className="flex-1"
          />
        </div>

        <div className="space-y-4">
           <TextArea 
             placeholder="Type something to translate..." 
             rows={4}
             value={inputText}
             onChange={(e) => setInputText(e.target.value)}
             className="text-lg resize-none"
           />
           
           <Button 
             onClick={handleTranslate} 
             disabled={!inputText.trim()}
             isLoading={isTranslating}
             className="w-full"
           >
             Translate
           </Button>

           {outputText && (
             <div className="relative mt-4 p-4 bg-brand-50 dark:bg-brand-900/20 rounded-xl border border-brand-100 dark:border-brand-900 text-gray-800 dark:text-gray-200 text-lg">
                <p>{outputText}</p>
                <button 
                  onClick={handleCopy}
                  className="absolute top-2 right-2 p-1.5 text-brand-600 hover:bg-brand-100 dark:hover:bg-brand-900/40 rounded-lg transition-colors"
                >
                  {copied ? <Check size={18} /> : <Copy size={18} />}
                </button>
             </div>
           )}
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Recent History</h3>
        <div className="overflow-y-auto space-y-3 pb-4">
          {history.length === 0 && (
            <p className="text-center text-gray-400 py-8">No translations yet.</p>
          )}
          {history.map((item) => (
            <div key={item.id} className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-100 dark:border-gray-700 text-sm">
               <div className="flex justify-between text-xs text-gray-400 mb-1">
                 <span>{item.source_language} → {item.target_language}</span>
                 <span>{new Date(item.created_at || '').toLocaleTimeString()}</span>
               </div>
               <p className="text-gray-900 dark:text-gray-300 font-medium truncate">{item.source_text}</p>
               <p className="text-gray-600 dark:text-gray-400 truncate">{item.translated_text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
