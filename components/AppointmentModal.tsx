import React, { useState, useEffect } from 'react';
import { Appointment, Doctor, QuickAddData } from '../types';
import CloseIcon from './icons/CloseIcon';

interface AppointmentModalProps {
  onAddAppointment: (appointment: Omit<Appointment, 'id' | 'profileId'>) => void;
  onClose: () => void;
  doctors: Doctor[];
  initialData?: QuickAddData | null;
}

const AppointmentModal: React.FC<AppointmentModalProps> = ({ onAddAppointment, onClose, doctors, initialData }) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('09:00');
  const [doctorId, setDoctorId] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setDate(initialData.date || new Date().toISOString().split('T')[0]);
      setTime(initialData.time || '09:00');
      setNotes(initialData.notes || '');
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date || !time) {
      setError('Título, data e horário são obrigatórios.');
      return;
    }
    setError('');
    onAddAppointment({ title, date, time, doctorId: doctorId || undefined, notes });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 no-print">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl w-full max-w-lg max-h-full overflow-y-auto">
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="flex justify-between items-start">
             <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Agendar Consulta</h2>
             <button type="button" onClick={onClose} className="-mt-2 -mr-2"><CloseIcon className="w-6 h-6 text-slate-500"/></button>
          </div>
          {error && <p className="text-red-500 bg-red-100 p-3 rounded-md">{error}</p>}
          <div>
            <label htmlFor="appt-title" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Motivo da Consulta</label>
            <input type="text" id="appt-title" value={title} onChange={e => setTitle(e.target.value)} placeholder="Ex: Retorno Cardiologista" className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="appt-date" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Data</label>
              <input type="date" id="appt-date" value={date} onChange={e => setDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm" required />
            </div>
            <div>
              <label htmlFor="appt-time" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Horário</label>
              <input type="time" id="appt-time" value={time} onChange={e => setTime(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm" required />
            </div>
          </div>
          <div>
            <label htmlFor="appt-doctor" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Médico (Opcional)</label>
            <select id="appt-doctor" value={doctorId} onChange={e => setDoctorId(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm">
              <option value="">Nenhum</option>
              {doctors.map(doc => (<option key={doc.id} value={doc.id}>{doc.name}</option>))}
            </select>
          </div>
          <div>
            <label htmlFor="appt-notes" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Notas</label>
            <textarea id="appt-notes" value={notes} onChange={e => setNotes(e.target.value)} rows={3} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm" placeholder="Levar exames, fazer perguntas sobre..." />
          </div>
          <div className="flex justify-end space-x-4 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-100 dark:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-md hover:bg-slate-200 dark:hover:bg-slate-500">Cancelar</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Salvar Agendamento</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AppointmentModal;