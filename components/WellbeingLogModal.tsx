import React, { useState, useEffect } from 'react';
import { WellbeingLog, Mood, UserProfile } from '../types';
import CloseIcon from './icons/CloseIcon';
import AnalyzeIcon from './icons/AnalyzeIcon';
import HeartIcon from './icons/HeartIcon';

interface WellbeingLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  logs: WellbeingLog[];
  profile: UserProfile;
  onSave: (log: WellbeingLog) => void;
  onAnalyze: (profile: UserProfile, logs: WellbeingLog[]) => Promise<string | any>;
  isOnline: boolean;
}

const moodEmojis: { [key in Mood]: string } = {
  [Mood.VerySad]: '😞',
  [Mood.Sad]: '😐',
  [Mood.Neutral]: '🙂',
  [Mood.Happy]: '😊',
  [Mood.VeryHappy]: '😄',
};

const WellbeingLogModal: React.FC<WellbeingLogModalProps> = ({ isOpen, onClose, logs, profile, onSave, onAnalyze, isOnline }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [journalEntry, setJournalEntry] = useState('');
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const todayLog = logs.find(log => log.id === selectedDate);
      setJournalEntry(todayLog?.journalEntry || '');
      setAnalysis(null);
    }
  }, [isOpen, selectedDate, logs]);

  const handleSave = () => {
    const existingLog = logs.find(log => log.id === selectedDate);
    const newLog: WellbeingLog = {
      ...(existingLog || {
        id: selectedDate,
        date: selectedDate,
        profileId: profile.id,
      }),
      journalEntry,
    };
    onSave(newLog);
    onClose();
  };
  
  const handleAnalyzeClick = async () => {
    setIsAnalyzing(true);
    setAnalysis(null);
    try {
        const result = await onAnalyze(profile, logs);
        if (typeof result === 'string' && !result.startsWith('Recurso indisponível')) {
            setAnalysis(result);
        }
    } catch (error) {
        setAnalysis("Ocorreu um erro ao gerar a análise de bem-estar.");
    } finally {
        setIsAnalyzing(false);
    }
  };


  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4" role="dialog">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl w-full max-w-3xl h-[90vh] flex flex-col">
        <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <HeartIcon className="w-6 h-6 text-pink-500" /> Diário de Bem-Estar
          </h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200" aria-label="Fechar"><CloseIcon className="w-6 h-6" /></button>
        </header>

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <label htmlFor="journal-date" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Data da Anotação</label>
            <input 
              type="date" 
              id="journal-date" 
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className="mt-1 block w-full md:w-1/2 px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm"
            />
          </div>

          <div>
            <label htmlFor="journal-entry" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Como foi seu dia?</label>
            <textarea
              id="journal-entry"
              rows={8}
              value={journalEntry}
              onChange={e => setJournalEntry(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm"
              placeholder="Escreva seus pensamentos, sentimentos e eventos do dia..."
            />
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
             <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2">Análise IA</h3>
             <button onClick={handleAnalyzeClick} disabled={isAnalyzing || !isOnline || logs.length < 3} className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md shadow-sm hover:bg-indigo-700 disabled:bg-slate-400">
                <AnalyzeIcon className="w-5 h-5 mr-2" /> {isAnalyzing ? 'Analisando...' : 'Analisar Bem-Estar'}
            </button>
            {logs.length < 3 && <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Adicione pelo menos 3 registros para obter uma análise.</p>}
            
            {analysis && (
                 <div className="mt-4 p-4 bg-blue-50 dark:bg-slate-900/50 border-l-4 border-blue-400 rounded-r-lg max-h-48 overflow-y-auto">
                    <div className="prose prose-sm max-w-none text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{analysis}</div>
                 </div>
            )}
          </div>
        </main>
        
        <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex justify-end">
          <button onClick={handleSave} className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
            Salvar Anotação
          </button>
        </footer>
      </div>
    </div>
  );
};

export default WellbeingLogModal;
