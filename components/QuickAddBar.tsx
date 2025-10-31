import React, { useState } from 'react';
import MagicWandIcon from './icons/MagicWandIcon';

interface QuickAddBarProps {
  onQuickAdd: (text: string) => Promise<void>;
  isOnline: boolean;
}

const QuickAddBar: React.FC<QuickAddBarProps> = ({ onQuickAdd, isOnline }) => {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !isOnline) return;

    setIsLoading(true);
    try {
      await onQuickAdd(text);
      setText(''); // Clear input on success
    } catch (error) {
      console.error("Quick Add failed:", error);
      // Error toast is shown in the App component
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative w-full">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <MagicWandIcon className="h-5 w-5 text-slate-400" />
            </div>
            <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={!isOnline || isLoading}
            className="block w-full rounded-md border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 pl-10 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-3"
            placeholder="Adicionar 'Consulta com Dr. House amanhã às 10h'..."
            />
        </div>
        <button
          type="submit"
          disabled={!isOnline || isLoading || !text.trim()}
          className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 border border-transparent text-sm font-semibold rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-400 dark:focus:ring-offset-slate-800 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processando...
            </>
          ) : (
            'Adicionar Inteligente'
          )}
        </button>
      </form>
       {!isOnline && <p className="text-xs text-center text-amber-600 dark:text-amber-400 mt-2">O Adicionar Inteligente com IA requer uma conexão com a internet.</p>}
    </div>
  );
};

export default QuickAddBar;
