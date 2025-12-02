import React, { useState, useRef } from 'react';
import { translateText } from '../services/translationService';
import { Loader2, Copy, X } from 'lucide-react';

const DUMMY_TEXTS = [
  { id: 1, lang: 'es', text: "¡Hola! ¿Cómo estás hoy? El clima es hermoso." },
  { id: 2, lang: 'fr', text: "Le rendez-vous est confirmé pour demain matin à 9h." },
  { id: 3, lang: 'de', text: "Ich möchte bitte ein Bier und eine Brezel bestellen." },
  { id: 4, lang: 'ja', text: "東京駅はどこですか？迷ってしまいました。" },
];

export const OverlayDemo: React.FC = () => {
  const [activeId, setActiveId] = useState<number | null>(null);
  const [translation, setTranslation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [popupPos, setPopupPos] = useState({ x: 0, y: 0 });
  
  const timerRef = useRef<number | null>(null);

  const handleStart = (e: React.MouseEvent | React.TouchEvent, id: number, text: string, lang: string) => {
    setActiveId(null);
    setTranslation(null);
    
    // Calculate position
    let clientX, clientY;
    if ('touches' in e) {
       clientX = e.touches[0].clientX;
       clientY = e.touches[0].clientY;
    } else {
       clientX = (e as React.MouseEvent).clientX;
       clientY = (e as React.MouseEvent).clientY;
    }
    
    // Adjust popup to be slightly above the finger/mouse
    setPopupPos({ x: clientX, y: clientY - 60 });

    timerRef.current = window.setTimeout(async () => {
      setActiveId(id);
      setLoading(true);
      // Simulate translate to 'en' (or fetch user pref, defaulted here for demo speed)
      const res = await translateText(lang, 'en', text);
      setTranslation(res);
      setLoading(false);
    }, 600); // 600ms long press
  };

  const handleEnd = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-6 select-none" onMouseUp={handleEnd} onTouchEnd={handleEnd}>
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Overlay Demo</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Long-press (hold down) on any message to trigger the translation overlay simulator.
        </p>
      </div>

      <div className="space-y-4 bg-gray-100 dark:bg-gray-800 p-4 rounded-xl h-[60vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
        {DUMMY_TEXTS.map((item) => (
          <div 
            key={item.id}
            onMouseDown={(e) => handleStart(e, item.id, item.text, item.lang)}
            onTouchStart={(e) => handleStart(e, item.id, item.text, item.lang)}
            className={`p-4 rounded-lg bg-white dark:bg-gray-700 shadow-sm transition-transform active:scale-[0.98] cursor-pointer relative ${activeId === item.id ? 'ring-2 ring-brand-500' : ''}`}
          >
             <div className="text-xs text-gray-400 mb-1 uppercase font-bold">{item.lang}</div>
             <p className="text-gray-800 dark:text-gray-100 text-lg">{item.text}</p>
          </div>
        ))}
      </div>

      {/* Overlay Popup */}
      {activeId && (
        <div 
           className="fixed z-50 bg-brand-600 text-white rounded-xl shadow-2xl p-4 w-64 animate-in fade-in zoom-in duration-200"
           style={{ left: Math.min(Math.max(20, popupPos.x - 128), window.innerWidth - 280), top: popupPos.y }}
        >
           <div className="flex justify-between items-start mb-2">
             <h4 className="font-bold text-xs uppercase tracking-wider text-brand-200">Translation</h4>
             <button onClick={() => setActiveId(null)} className="text-brand-200 hover:text-white">
               <X size={16} />
             </button>
           </div>
           
           {loading ? (
             <div className="flex items-center gap-2 py-2">
               <Loader2 className="animate-spin" size={16} />
               <span className="text-sm">Translating...</span>
             </div>
           ) : (
             <div className="space-y-3">
               <p className="text-sm font-medium leading-relaxed">
                 {translation}
               </p>
               <button 
                 className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-xs py-1.5 px-3 rounded-lg w-full justify-center transition-colors"
                 onClick={(e) => {
                    e.stopPropagation();
                    navigator.clipboard.writeText(translation || '');
                    setActiveId(null); // Close after copy
                 }}
               >
                 <Copy size={12} /> Copy Translation
               </button>
             </div>
           )}
           
           {/* Triangle pointer */}
           <div className="absolute w-4 h-4 bg-brand-600 transform rotate-45 left-1/2 -ml-2 -bottom-2"></div>
        </div>
      )}
    </div>
  );
};
