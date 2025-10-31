import React, { useState, useEffect } from 'react';
import { SymptomLog, Symptom, QuickAddData } from '../types';
import CloseIcon from './icons/CloseIcon';
import PlusIcon from './icons/PlusIcon';

interface SymptomLogModalProps {
  onAddLog: (log: Omit<SymptomLog, 'id' | 'profileId'>) => void;
  onClose: () => void;
  initialData?: QuickAddData | null;
}

const SymptomLogModal: React.FC<SymptomLogModalProps> = ({ onAddLog, onClose, initialData }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [symptoms, setSymptoms] = useState<Symptom[]>([{ name: '', intensity: 3 }]);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setDate(initialData.date || new Date().toISOString().split('T')[0]);
      setNotes(initialData.notes || '');
      if (initialData.symptoms && initialData.symptoms.length > 0) {
        setSymptoms(initialData.symptoms);
      } else {
        setSymptoms([{ name: '', intensity: 3 }]);
      }
    }
  }, [initialData]);

  const handleSymptomChange = (index: number, field: keyof Symptom, value: string | number) => {
    const newSymptoms = [...symptoms];
    (newSymptoms[index] as any)[field] = value;
    setSymptoms(newSymptoms);
  };
  
  const addSymptomField = () => {
    setSymptoms([...symptoms, { name: '', intensity: 3 }]);
  };
  
  const removeSymptomField = (index: number) => {
    if (symptoms.length > 1) {
      setSymptoms(symptoms.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validSymptoms = symptoms.filter(s => s.name.trim() !== '');
    if (validSymptoms.length === 0) {
      setError('Adicione pelo menos um sintoma.');
      return;
    }
    setError('');
    onAddLog({ date, symptoms: validSymptoms, notes });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 no-print">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl w-full max-w-lg max-h-full overflow-y-auto">
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="flex justify-between items-start">
             <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Registrar Sintomas</h2>
             <button type="button" onClick={onClose} className="-mt-2 -mr-2"><CloseIcon className="w-6 h-6 text-slate-500"/></button>
          </div>
          {error && <p className="text-red-500 bg-red-100 p-3 rounded-md">{error}</p>}
          <div>
            <label htmlFor="log-date" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Data</label>
            <input type="date" id="log-date" value={date} onChange={e => setDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm" required />
          </div>
          <div className="space-y-4">
            {symptoms.map((symptom, index) => (
              <div key={index} className="flex items-center gap-2 p-2 bg-slate-50 dark:bg-slate-700/50 rounded-md">
                <div className="flex-grow">
                  <label htmlFor={`symptom-name-${index}`} className="sr-only">Nome do Sintoma</label>
                  <input id={`symptom-name-${index}`} type="text" value={symptom.name} onChange={e => handleSymptomChange(index, 'name', e.target.value)} placeholder="Ex: Dor de cabeça" className="w-full px-2 py-1 text-sm border-slate-300 dark:border-slate-600 dark:bg-slate-900 rounded-md" />
                </div>
                <div className="w-40">
                  <label htmlFor={`symptom-intensity-${index}`} className="text-xs text-slate-500 dark:text-slate-400">Intensidade: {symptom.intensity}</label>
                  <input id={`symptom-intensity-${index}`} type="range" min="1" max="5" value={symptom.intensity} onChange={e => handleSymptomChange(index, 'intensity', parseInt(e.target.value, 10))} className="w-full h-2 bg-slate-200 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer" />
                </div>
                <button type="button" onClick={() => removeSymptomField(index)} className="p-1 text-red-500 disabled:opacity-50" disabled={symptoms.length <= 1}>&times;</button>
              </div>
            ))}
            <button type="button" onClick={addSymptomField} className="text-sm text-blue-600 hover:underline flex items-center gap-1"><PlusIcon className="w-4 h-4" />Adicionar outro sintoma</button>
          </div>
          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Notas Adicionais</label>
            <textarea id="notes" value={notes} onChange={e => setNotes(e.target.value)} rows={3} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm" placeholder="O que mais você observou?" />
          </div>
          <div className="flex justify-end space-x-4 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-100 dark:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-md hover:bg-slate-200 dark:hover:bg-slate-500">Cancelar</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Salvar Registro</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SymptomLogModal;