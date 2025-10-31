import React, { useState } from 'react';
import { VaccineRecord } from '../types';
import CloseIcon from './icons/CloseIcon';

interface VaccineModalProps {
  onAddVaccine: (vaccine: Omit<VaccineRecord, 'id' | 'profileId'>) => void;
  onClose: () => void;
}

const VaccineModal: React.FC<VaccineModalProps> = ({ onAddVaccine, onClose }) => {
  const [vaccineName, setVaccineName] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [batchNumber, setBatchNumber] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vaccineName.trim() || !date) {
      setError('Nome da vacina e data são obrigatórios.');
      return;
    }
    setError('');
    onAddVaccine({ vaccineName, date, batchNumber });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 no-print">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl w-full max-w-lg max-h-full overflow-y-auto">
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="flex justify-between items-start">
             <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Adicionar Vacina</h2>
             <button type="button" onClick={onClose} className="-mt-2 -mr-2"><CloseIcon className="w-6 h-6 text-slate-500"/></button>
          </div>
          {error && <p className="text-red-500 bg-red-100 dark:bg-red-900 dark:text-red-200 p-3 rounded-md">{error}</p>}
          
          <div>
            <label htmlFor="vaccine-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Nome da Vacina</label>
            <input type="text" id="vaccine-name" value={vaccineName} onChange={e => setVaccineName(e.target.value)} placeholder="Ex: Febre Amarela" className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm" required />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="vaccine-date" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Data de Aplicação</label>
                <input type="date" id="vaccine-date" value={date} onChange={e => setDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm" required />
              </div>
               <div>
                  <label htmlFor="vaccine-batch" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Lote (Opcional)</label>
                  <input type="text" id="vaccine-batch" value={batchNumber} onChange={e => setBatchNumber(e.target.value)} placeholder="Ex: 1234XYZ" className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm" />
              </div>
          </div>
         
          <div className="flex justify-end space-x-4 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-100 dark:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-md hover:bg-slate-200 dark:hover:bg-slate-500">Cancelar</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Salvar Vacina</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VaccineModal;
