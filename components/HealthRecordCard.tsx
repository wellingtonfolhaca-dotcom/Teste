import React from 'react';
import { HealthRecord, Doctor } from '../types';
import AnalyzeIcon from './icons/AnalyzeIcon';
import GoogleFitIcon from './icons/GoogleFitIcon';
import DoctorIcon from './icons/DoctorIcon';
import BellIcon from './icons/BellIcon';
import TagIcon from './icons/TagIcon';

interface HealthRecordCardProps {
  record: HealthRecord;
  doctor?: Doctor;
  onAnalyze: (id: string) => void;
  onDelete: (id: string) => void;
  isSelected: boolean;
  onSelect: (id: string) => void;
  isSelectable: boolean;
  isOnline: boolean;
}

const HealthRecordCard: React.FC<HealthRecordCardProps> = ({ record, doctor, onAnalyze, onDelete, isSelected, onSelect, isSelectable, isOnline }) => {
  const formattedDate = new Date(record.date + 'T00:00:00').toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'long', year: 'numeric',
  });

  const reminderDate = record.reminderDate ? new Date(record.reminderDate + 'T00:00:00') : null;
  const isReminderOverdue = reminderDate && reminderDate < new Date();

  return (
    <div id={`record-${record.id}`} className={`bg-white dark:bg-slate-800 rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl relative ${isSelected ? 'ring-2 ring-indigo-500' : ''}`}>
      <div className="absolute top-4 left-4 z-10 no-print">
        <input 
          type="checkbox" checked={isSelected} onChange={() => onSelect(record.id)}
          className="h-5 w-5 rounded text-indigo-600 focus:ring-indigo-500 border-gray-300 dark:border-slate-600 dark:bg-slate-700 disabled:opacity-50"
          aria-label={`Selecionar registro ${record.title}`}
          title={isSelectable ? 'Selecionar para comparação' : 'Analise este registro primeiro para poder comparar.'}
          disabled={!isSelectable && !isSelected}
        />
      </div>
      <div className="p-6 md:flex pl-12">
        <div className="md:flex-shrink-0 md:w-48 text-center md:text-left">
          <p className="text-lg font-bold text-blue-600">{formattedDate}</p>
          {doctor && (
            <div className="mt-2 flex items-center justify-center md:justify-start text-slate-500 dark:text-slate-400">
                <DoctorIcon className="w-4 h-4 mr-2" />
                <span className="text-sm">{doctor.name}</span>
            </div>
          )}
           {reminderDate && (
            <div className={`mt-2 flex items-center justify-center md:justify-start text-sm p-1 rounded-md ${isReminderOverdue ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                <BellIcon className="w-4 h-4 mr-2" />
                <span>{reminderDate.toLocaleDateString('pt-BR')}</span>
            </div>
          )}
        </div>
        <div className="mt-4 md:mt-0 md:ml-6 flex-1">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              {record.dataSource === 'google-fit' && <GoogleFitIcon className="w-7 h-7" />}
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{record.title}</h3>
            </div>
            <button onClick={() => onDelete(record.id)} className="text-slate-400 hover:text-red-500 transition-colors no-print">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
          {record.description && <p className="mt-2 text-slate-600 dark:text-slate-300">{record.description}</p>}
          
          {record.tags && record.tags.length > 0 && (
            <div className="mt-3 flex items-center flex-wrap gap-2">
              <TagIcon className="w-4 h-4 text-slate-400" />
              {record.tags.map(tag => (
                <span key={tag} className="text-xs font-semibold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 px-2 py-1 rounded-full">{tag}</span>
              ))}
            </div>
          )}

          <div className="mt-6 no-print">
            {!record.analysis && !record.isAnalyzing && record.files && record.files.length > 0 && (
              <button onClick={() => onAnalyze(record.id)} disabled={record.dataSource === 'google-fit' || !isOnline} className="inline-flex items-center px-4 py-2 bg-emerald-500 text-white rounded-md shadow-sm hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-all transform hover:scale-105 disabled:bg-slate-300 disabled:cursor-not-allowed disabled:transform-none">
                <AnalyzeIcon className="w-5 h-5 mr-2" /> Analisar com IA
              </button>
            )}
            {record.isAnalyzing && (
              <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400">
                  <div className="w-5 h-5 border-2 border-t-transparent border-blue-500 rounded-full animate-spin"></div>
                  <span>Analisando com IA...</span>
              </div>
            )}
            {record.analysis && (
              <div className="mt-4 p-4 bg-blue-50 dark:bg-slate-800/50 border-l-4 border-blue-400 rounded-r-lg">
                <h4 className="flex items-center text-lg font-bold text-blue-800 dark:text-blue-300">Análise da IA</h4>
                <div className="mt-2 prose prose-sm max-w-none text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{record.analysis}</div>
                <p className="mt-4 text-xs text-slate-500 dark:text-slate-400 italic">Aviso: Esta análise é gerada por IA e não substitui o conselho médico profissional.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthRecordCard;