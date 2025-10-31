import React, { useMemo } from 'react';
import { HealthRecord, Appointment, SymptomLog, Medication, Doctor, FoodLog } from '../types';
import SymptomsIcon from './icons/SymptomsIcon';
import CalendarIcon from './icons/CalendarIcon';
import RecordIcon from './icons/RecordIcon';
import PillIcon from './icons/PillIcon';
import ForkKnifeIcon from './icons/ForkKnifeIcon';

type TimelineItem = {
  id: string;
  date: Date;
  type: 'record' | 'appointment' | 'symptom' | 'medication' | 'food';
  data: HealthRecord | Appointment | SymptomLog | Medication | FoodLog;
};

interface HealthTimelineProps {
  records: HealthRecord[];
  appointments: Appointment[];
  symptoms: SymptomLog[];
  medications: Medication[];
  foodLogs: FoodLog[];
  doctors: Doctor[];
  searchQuery: string;
  filterDoctorId: string;
}

const HealthTimeline: React.FC<HealthTimelineProps> = ({
  records, appointments, symptoms, medications, foodLogs, doctors, searchQuery, filterDoctorId
}) => {
  const timelineItems = useMemo(() => {
    const combined: TimelineItem[] = [
      ...records.map((r): TimelineItem => ({ id: r.id, date: new Date(r.date + 'T00:00:00'), type: 'record', data: r })),
      ...appointments.map((a): TimelineItem => ({ id: a.id, date: new Date(`${a.date}T${a.time}`), type: 'appointment', data: a })),
      ...symptoms.map((s): TimelineItem => ({ id: s.id, date: new Date(s.date + 'T00:00:00'), type: 'symptom', data: s })),
      ...medications.map((m): TimelineItem => ({ id: m.id, date: new Date(m.id.split('+')[0]), type: 'medication', data: m })),
      ...foodLogs.map((f): TimelineItem => ({ id: f.id, date: new Date(f.date + 'T12:00:00'), type: 'food', data: f })),
    ];
    
    return combined
      .filter(item => {
          const query = searchQuery.toLowerCase();
          const doctorFilterMatch = !filterDoctorId || ('doctorId' in item.data && item.data.doctorId === filterDoctorId);

          if (!doctorFilterMatch) return false;
          if (!searchQuery) return true;

          switch(item.type) {
              case 'record':
                  const record = item.data as HealthRecord;
                  const recordDoctor = doctors.find(d => d.id === record.doctorId);
                  return record.title.toLowerCase().includes(query) || record.description.toLowerCase().includes(query) || record.tags?.some(t => t.toLowerCase().includes(query)) || recordDoctor?.name.toLowerCase().includes(query);
              case 'appointment':
                  const appt = item.data as Appointment;
                  const apptDoctor = doctors.find(d => d.id === appt.doctorId);
                  return appt.title.toLowerCase().includes(query) || appt.notes?.toLowerCase().includes(query) || apptDoctor?.name.toLowerCase().includes(query);
              case 'symptom':
                  const symp = item.data as SymptomLog;
                  return symp.symptoms.some(s => s.name.toLowerCase().includes(query)) || symp.notes?.toLowerCase().includes(query);
              case 'medication':
                  const med = item.data as Medication;
                  return med.name.toLowerCase().includes(query);
              case 'food':
                  const food = item.data as FoodLog;
                  return food.mealType.toLowerCase().includes(query) || food.notes?.toLowerCase().includes(query) || food.analysis?.ingredients.some(i => i.toLowerCase().includes(query));
          }
          return false;
      })
      .sort((a, b) => b.date.getTime() - a.date.getTime());
  }, [records, appointments, symptoms, medications, foodLogs, searchQuery, filterDoctorId, doctors]);
  
  const handleItemClick = (item: TimelineItem) => {
    if (item.type === 'record') {
        const element = document.getElementById(`record-${item.id}`);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            element.classList.add('highlight-record');
            setTimeout(() => element.classList.remove('highlight-record'), 2500);
        }
    }
  };


  const renderItemContent = (item: TimelineItem) => {
    switch (item.type) {
      case 'record':
        const record = item.data as HealthRecord;
        return (
          <div onClick={() => handleItemClick(item)} className="cursor-pointer">
            <h4 className="font-semibold text-slate-800 dark:text-slate-200">{record.title}</h4>
            <p className="text-sm text-slate-500 dark:text-slate-400">{record.description.substring(0, 100)}{record.description.length > 100 ? '...' : ''}</p>
          </div>
        );
      case 'appointment':
        const appt = item.data as Appointment;
        const doctor = doctors.find(d => d.id === appt.doctorId);
        return (
          <div>
            <h4 className="font-semibold text-slate-800 dark:text-slate-200">Consulta: {appt.title}</h4>
            <p className="text-sm text-slate-500 dark:text-slate-400">Às {appt.time} com {doctor ? doctor.name : 'médico'}.</p>
          </div>
        );
      case 'symptom':
        const log = item.data as SymptomLog;
        return (
          <div>
            <h4 className="font-semibold text-slate-800 dark:text-slate-200">Registro de Sintomas</h4>
            <ul className="text-sm list-disc pl-5 text-slate-500 dark:text-slate-400">
              {log.symptoms.map(s => <li key={s.name}>{s.name} (Intensidade: {s.intensity}/5)</li>)}
            </ul>
          </div>
        );
      case 'medication':
        const med = item.data as Medication;
        return (
          <div>
            <h4 className="font-semibold text-slate-800 dark:text-slate-200">Medicação Iniciada</h4>
            <p className="text-sm text-slate-500 dark:text-slate-400">{med.name} - {med.dosage} ({med.frequency})</p>
          </div>
        );
      case 'food':
        const food = item.data as FoodLog;
        return (
          <div className="flex gap-4">
            <img src={food.photo.previewUrl} alt={food.mealType} className="w-24 h-24 object-cover rounded-md"/>
            <div>
                <h4 className="font-semibold text-slate-800 dark:text-slate-200">{food.mealType}</h4>
                {food.analysis ? (
                    <div className="text-sm text-slate-500 dark:text-slate-400 mt-1 space-y-1">
                        <p><strong>Calorias:</strong> ~{food.analysis.calories} kcal</p>
                        <p className="text-xs">P: {food.analysis.protein}g, C: {food.analysis.carbs}g, G: {food.analysis.fat}g</p>
                    </div>
                ) : <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Refeição registrada.</p>}
                {food.notes && <p className="text-xs italic text-slate-400 dark:text-slate-500 mt-2">"{food.notes}"</p>}
            </div>
          </div>
        );
    }
  };

  const itemConfig = {
    record: { Icon: RecordIcon, color: 'bg-blue-500' },
    appointment: { Icon: CalendarIcon, color: 'bg-emerald-500' },
    symptom: { Icon: SymptomsIcon, color: 'bg-purple-500' },
    medication: { Icon: PillIcon, color: 'bg-orange-500' },
    food: { Icon: ForkKnifeIcon, color: 'bg-yellow-500' },
  };
  
  if (timelineItems.length === 0) {
      return (
          <div className="text-center py-10 px-6 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
              <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-200">Sua linha do tempo está vazia.</h3>
              <p className="mt-2 text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
                {searchQuery || filterDoctorId ? 'Nenhum evento encontrado para os filtros aplicados.' : 'Adicione registros, consultas ou sintomas para começar a construir seu histórico.'}
              </p>
          </div>
      );
  }

  return (
    <div className="relative pl-6">
      {/* Central line */}
      <div className="absolute left-11 top-0 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-700"></div>

      <div className="space-y-8">
        {timelineItems.map(item => {
          const { Icon, color } = itemConfig[item.type];
          return (
            <div key={item.id} className="relative flex items-start">
              <div className="z-10 flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full text-white" style={{ marginLeft: '-0.2rem' }}>
                <span className={`absolute inline-flex h-full w-full rounded-full ${color} opacity-75 animate-ping`}></span>
                <span className={`relative inline-flex rounded-full h-10 w-10 ${color} items-center justify-center`}>
                    <Icon className="w-5 h-5"/>
                </span>
              </div>
              <div className="ml-6 w-full">
                <p className="font-semibold text-sm text-slate-600 dark:text-slate-300">
                  {item.date.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
                </p>
                <div className="mt-1 p-4 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700">
                  {renderItemContent(item)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HealthTimeline;