import React, { useState, useMemo, useEffect } from 'react';
import { Appointment } from '../types';
import CloseIcon from './icons/CloseIcon';
import AnalyzeIcon from './icons/AnalyzeIcon';
import ClipboardIcon from './icons/ClipboardIcon';
import PrintIcon from './icons/PrintIcon';

interface ConsultationPrepModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointments: Appointment[];
  onGenerateSummary: (appointment: Appointment) => Promise<string>;
  initialAppointmentId?: string;
}

const ConsultationPrepModal: React.FC<ConsultationPrepModalProps> = ({ isOpen, onClose, appointments, onGenerateSummary, initialAppointmentId }) => {
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string>('');
  const [summary, setSummary] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copySuccess, setCopySuccess] = useState('');

  const upcomingAppointments = useMemo(() => {
    const now = new Date();
    return appointments
      .filter(a => new Date(`${a.date}T${a.time}`) >= now)
      .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime());
  }, [appointments]);
  
  useEffect(() => {
      if (isOpen) {
        setSummary(null);
        setIsLoading(false);
        setCopySuccess('');
        const targetId = initialAppointmentId || (upcomingAppointments.length > 0 ? upcomingAppointments[0].id : '');
        setSelectedAppointmentId(targetId);
      }
  }, [isOpen, initialAppointmentId, upcomingAppointments]);

  const handleGenerateClick = async () => {
    const appointment = appointments.find(a => a.id === selectedAppointmentId);
    if (!appointment) return;

    setIsLoading(true);
    setSummary(null);
    try {
      const result = await onGenerateSummary(appointment);
      setSummary(result);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ocorreu um erro desconhecido.';
      setSummary(`**Ocorreu um erro ao gerar o resumo:**\n\n${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyToClipboard = () => {
    if (!summary) return;
    navigator.clipboard.writeText(summary).then(() => {
        setCopySuccess('Copiado!');
        setTimeout(() => setCopySuccess(''), 2000);
    }, () => {
        setCopySuccess('Falha ao copiar.');
    });
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
        printWindow.document.write(`
            <html>
                <head>
                    <title>Preparação para Consulta</title>
                    <script src="https://cdn.tailwindcss.com"></script>
                    <style>
                        body { font-family: sans-serif; padding: 2rem; }
                        @media print { .no-print { display: none !important; } }
                    </style>
                </head>
                <body>
                    <div class="prose">${summary}</div>
                    <p class="mt-8 text-xs text-gray-500">Relatório gerado por IA em ${new Date().toLocaleString('pt-BR')}. Não substitui o conselho médico.</p>
                </body>
            </html>
        `);
        printWindow.document.close();
        setTimeout(() => { // Timeout to allow assets to load
            printWindow.print();
            printWindow.close();
        }, 500);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4" role="dialog">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <AnalyzeIcon className="w-6 h-6 text-blue-500"/> Preparar para Consulta
          </h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200" aria-label="Fechar"><CloseIcon className="w-6 h-6" /></button>
        </header>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div>
                <label htmlFor="appointment-select" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Selecione a consulta</label>
                <select 
                    id="appointment-select" 
                    value={selectedAppointmentId} 
                    onChange={e => setSelectedAppointmentId(e.target.value)} 
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >
                    {upcomingAppointments.length === 0 && <option disabled>Nenhuma consulta futura agendada</option>}
                    {upcomingAppointments.map(app => (
                        <option key={app.id} value={app.id}>{app.title} - {new Date(`${app.date}T${app.time}`).toLocaleDateString('pt-BR')}</option>
                    ))}
                </select>
            </div>
            
            <button 
                onClick={handleGenerateClick} 
                disabled={isLoading || !selectedAppointmentId}
                className="w-full inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md shadow-sm hover:bg-blue-700 disabled:bg-slate-400"
            >
                {isLoading ? 'Gerando Resumo...' : 'Gerar Resumo com IA'}
            </button>
            
            {(isLoading || summary) && (
                 <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg min-h-[200px]">
                    {isLoading && (
                        <div className="flex items-center justify-center h-full">
                            <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400">
                                <div className="w-5 h-5 border-2 border-t-transparent border-blue-500 rounded-full animate-spin"></div>
                                <span>Analisando seu histórico e preparando o resumo...</span>
                            </div>
                        </div>
                    )}
                    {summary && (
                        <div>
                            <div className="flex justify-end items-center gap-2 mb-2 no-print">
                               <span className="text-sm text-green-600 transition-opacity">{copySuccess}</span>
                               <button onClick={handleCopyToClipboard} title="Copiar" className="p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md"><ClipboardIcon className="w-5 h-5"/></button>
                               <button onClick={handlePrint} title="Imprimir" className="p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md"><PrintIcon className="w-5 h-5"/></button>
                            </div>
                            <div className="prose prose-sm max-w-none text-slate-700 dark:text-slate-300 dark:prose-invert prose-headings:text-blue-800 dark:prose-headings:text-blue-300 prose-strong:text-slate-800 dark:prose-strong:text-slate-200 whitespace-pre-wrap">{summary}</div>
                            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400 italic">Aviso: Este resumo é gerado por IA para auxiliar sua consulta e não constitui aconselhamento médico. Sempre consulte seu médico.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default ConsultationPrepModal;
