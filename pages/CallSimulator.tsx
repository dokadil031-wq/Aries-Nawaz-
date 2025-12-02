import React, { useState } from 'react';
import { Mic, Volume2 } from 'lucide-react';
import { translateText, simulateVoiceSynthesis } from '../services/translationService';
import { LANGUAGES } from '../constants';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { TextArea } from '../components/ui/Input';

interface CallMessage {
  id: number;
  sender: 'A' | 'B';
  originalText: string;
  translatedText: string;
  lang: string;
}

export const CallSimulator: React.FC = () => {
  const [langA, setLangA] = useState('en');
  const [langB, setLangB] = useState('es');
  const [inputA, setInputA] = useState('');
  const [inputB, setInputB] = useState('');
  const [loadingA, setLoadingA] = useState(false);
  const [loadingB, setLoadingB] = useState(false);
  const [messages, setMessages] = useState<CallMessage[]>([]);

  const handleSpeak = async (sender: 'A' | 'B') => {
    const text = sender === 'A' ? inputA : inputB;
    const sourceLang = sender === 'A' ? langA : langB;
    const targetLang = sender === 'A' ? langB : langA;
    const setLoading = sender === 'A' ? setLoadingA : setLoadingB;
    const setInput = sender === 'A' ? setInputA : setInputB;

    if (!text.trim()) return;

    setLoading(true);
    try {
      const translated = await translateText(sourceLang, targetLang, text);
      
      // Simulate voice output
      await simulateVoiceSynthesis(translated, targetLang);

      setMessages(prev => [...prev, {
        id: Date.now(),
        sender,
        originalText: text,
        translatedText: translated,
        lang: sourceLang
      }]);
      
      setInput('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-100 dark:bg-gray-900">
      <div className="p-4 bg-white dark:bg-gray-800 shadow-sm z-10">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Volume2 className="text-brand-500" /> Call Simulator
        </h1>
        <p className="text-xs text-gray-500">Simulates real-time voice translation between two parties.</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex flex-col ${msg.sender === 'A' ? 'items-start' : 'items-end'}`}>
            <div className={`max-w-[85%] rounded-2xl p-3 ${
              msg.sender === 'A' 
                ? 'bg-white border-gray-200 text-gray-800 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200 rounded-tl-none border' 
                : 'bg-brand-600 text-white rounded-tr-none'
            } shadow-sm`}>
              <div className="text-xs opacity-50 mb-1 uppercase tracking-wider font-bold">
                 {msg.sender === 'A' ? 'Person A' : 'Person B'} ({msg.lang})
              </div>
              <p className="mb-2">{msg.originalText}</p>
              <div className={`text-sm p-2 rounded-lg ${
                 msg.sender === 'A' 
                 ? 'bg-brand-50 text-brand-900 dark:bg-gray-700 dark:text-brand-100' 
                 : 'bg-brand-700 text-brand-50'
              }`}>
                 <span className="opacity-75 text-xs block mb-0.5">Translated Heard by {msg.sender === 'A' ? 'B' : 'A'}:</span>
                 "{msg.translatedText}"
              </div>
            </div>
          </div>
        ))}
        {messages.length === 0 && (
          <div className="text-center text-gray-400 mt-10">
            Start the conversation by speaking as Person A or Person B.
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-2 md:p-4 grid grid-cols-2 gap-4">
        {/* Person A Controls */}
        <div className="flex flex-col gap-2">
           <div className="flex items-center gap-2">
             <span className="text-xs font-bold text-gray-500">Person A</span>
             <Select 
               options={LANGUAGES} 
               value={langA} 
               onChange={(e) => setLangA(e.target.value)} 
               className="py-1 text-xs"
             />
           </div>
           <TextArea 
             rows={2}
             placeholder="Person A speaks..."
             value={inputA}
             onChange={(e) => setInputA(e.target.value)}
             className="text-sm"
           />
           <Button 
             size="sm" 
             onClick={() => handleSpeak('A')} 
             isLoading={loadingA}
             disabled={!inputA.trim()}
             variant="outline"
             className="w-full py-2"
           >
             <Mic size={16} className="mr-2" /> Speak
           </Button>
        </div>

        {/* Person B Controls */}
        <div className="flex flex-col gap-2 border-l border-gray-100 dark:border-gray-700 pl-4">
           <div className="flex items-center gap-2">
             <span className="text-xs font-bold text-gray-500">Person B</span>
             <Select 
               options={LANGUAGES} 
               value={langB} 
               onChange={(e) => setLangB(e.target.value)} 
               className="py-1 text-xs"
             />
           </div>
           <TextArea 
             rows={2}
             placeholder="Person B speaks..."
             value={inputB}
             onChange={(e) => setInputB(e.target.value)}
             className="text-sm"
           />
           <Button 
             size="sm" 
             onClick={() => handleSpeak('B')} 
             isLoading={loadingB}
             disabled={!inputB.trim()}
             className="w-full py-2"
           >
             <Mic size={16} className="mr-2" /> Speak
           </Button>
        </div>
      </div>
    </div>
  );
};
