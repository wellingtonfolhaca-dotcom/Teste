import React, { useState } from 'react';
import CloseIcon from './icons/CloseIcon';
import AnalyzeIcon from './icons/AnalyzeIcon';
import SparklesIcon from './icons/SparklesIcon';

interface HealthReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: () => Promise<string | any>;
}

const HealthReportModal: React.FC<HealthReportModalProps> = ({ isOpen, onClose, onGenerate }) => {
  const [report, setReport] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerateClick = async () => {
    setIsLoading(true);
    setReport(null);
    try {
      const result = await onGenerate();
      if (typeof result === 'string' && !result.startsWith('Recurso indisponível')) {
          setReport(result);
      }
    } catch (error) {
      setReport('Ocorreu um erro ao gerar o relatório. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleUpgradeClick = () => {
    // In a real application, this would trigger a payment flow.
    // For this demo, we can just close the modal.
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4" role="dialog">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <SparklesIcon className="w-6 h-6 text-purple-500"/> Relatório de Saúde Completo (PRO)
          </h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200" aria-label="Fechar"><CloseIcon className="w-6 h-6" /></button>
        </header>
        
        <div className="flex-1 overflow-y-auto p-6 text-center">
            <div className="mx-auto w-16 h-16 bg-purple-100 dark:bg-purple-900/50 rounded-full flex items-center justify-center">
                <AnalyzeIcon className="w-9 h-9 text-purple-600 dark:text-purple-300"/>
            </div>
            <h3 className="mt-4 text-2xl font-bold text-slate-800 dark:text-slate-100">Desbloqueie Insights Mais Profundos</h3>
            <p className="mt-2 max-w-md mx-auto text-slate-600 dark:text-slate-300">
                Nosso Relatório de Saúde PRO utiliza IA para analisar todo o seu histórico, identificando tendências, possíveis riscos e fornecendo insights para você discutir com seu médico.
            </p>

            <div className="mt-8 text-left grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                    <h4 className="font-semibold">✓ Análise de Correlações</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Conecte sintomas a resultados de exames.</p>
                </div>
                 <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                    <h4 className="font-semibold">✓ Acompanhamento de Tendências</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Veja a evolução da sua saúde ao longo do tempo.</p>
                </div>
                 <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                    <h4 className="font-semibold">✓ Pontos de Atenção</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Destaques para sua próxima consulta.</p>
                </div>
                 <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                    <h4 className="font-semibold">✓ Relatório Detalhado</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Exporte um resumo completo para seu médico.</p>
                </div>
            </div>
        </div>

        <footer className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row justify-center items-center gap-4">
            <button onClick={onClose} className="w-full sm:w-auto px-6 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg">
                Talvez Depois
            </button>
            <button onClick={handleUpgradeClick} className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-purple-600 text-white font-semibold rounded-lg shadow-md hover:bg-purple-700 transition-colors">
                <SparklesIcon className="w-5 h-5" />
                Desbloquear com PRO
            </button>
        </footer>
      </div>
    </div>
  );
};

export default HealthReportModal;