import React, { useState } from 'react';
import { GrowthRecord, UserProfile, ProfileType } from '../types';
import CloseIcon from './icons/CloseIcon';

interface GrowthRecordModalProps {
  onAddRecord: (record: Omit<GrowthRecord, 'id' | 'profileId'>) => void;
  onClose: () => void;
  profile: UserProfile;
}

const GrowthRecordModal: React.FC<GrowthRecordModalProps> = ({ onAddRecord, onClose, profile }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [headCircumference, setHeadCircumference] = useState('');
  const [error, setError] = useState('');

  const isBaby = profile.profileType === ProfileType.Human && profile.age && parseInt(profile.age, 10) < 3;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight && !height) {
      setError('Pelo menos o peso ou a altura devem ser preenchidos.');
      return;
    }
    setError('');

    onAddRecord({ 
        date, 
        weight: weight ? parseFloat(weight) : undefined,
        height: height ? parseFloat(height) : undefined,
        headCircumference: headCircumference ? parseFloat(headCircumference) : undefined
    });
  };

  const inputClass = "mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm";
  const labelClass = "block text-sm font-medium text-slate-700 dark:text-slate-300";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 no-print">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl w-full max-w-lg">
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="flex justify-between items-start">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Novo Registro de Crescimento</h2>
            <button type="button" onClick={onClose} className="-mt-2 -mr-2"><CloseIcon className="w-6 h-6 text-slate-500"/></button>
          </div>
          
          {error && <p className="text-red-500 bg-red-100 dark:bg-red-900/50 p-3 rounded-md">{error}</p>}
          
          <div>
            <label htmlFor="growth-date" className={labelClass}>Data da Medição</label>
            <input type="date" id="growth-date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} required />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="weight" className={labelClass}>Peso (kg)</label>
              <input type="number" step="0.1" id="weight" value={weight} onChange={(e) => setWeight(e.target.value)} className={inputClass} placeholder="Ex: 10.5" />
            </div>
            <div>
              <label htmlFor="height" className={labelClass}>Altura (cm)</label>
              <input type="number" step="0.1" id="height" value={height} onChange={(e) => setHeight(e.target.value)} className={inputClass} placeholder="Ex: 85.5" />
            </div>
          </div>

          {isBaby && (
            <div>
              <label htmlFor="headCircumference" className={labelClass}>Circunferência Cefálica (cm)</label>
              <input type="number" step="0.1" id="headCircumference" value={headCircumference} onChange={(e) => setHeadCircumference(e.target.value)} className={inputClass} placeholder="Opcional" />
            </div>
          )}
          
          <div className="flex justify-end space-x-4 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-100 dark:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-md hover:bg-slate-200 dark:hover:bg-slate-500">Cancelar</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Salvar Registro</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GrowthRecordModal;
