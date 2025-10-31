import React, { useMemo, useState, useEffect } from 'react';
import { Appointment, Medication, HealthRecord, SymptomLog, MedicationLogStatus, MedicationLog, UserProfile, ProfileType, GrowthRecord, WellbeingLog, Mood } from '../types';
import SymptomsIcon from './icons/SymptomsIcon';
import CalendarIcon from './icons/CalendarIcon';
import AnalyzeIcon from './icons/AnalyzeIcon';
import PillIcon from './icons/PillIcon';
import ClockIcon from './icons/ClockIcon';
import FileTextIcon from './icons/FileTextIcon';
import QuickAddBar from './QuickAddBar';
import CheckCircleIcon from './icons/CheckCircleIcon';
import XCircleIcon from './icons/XCircleIcon';
import DropletIcon from './icons/DropletIcon';
import PawPrintIcon from './icons/PawPrintIcon';
import RulerIcon from './icons/RulerIcon';
import BookOpenIcon from './icons/BookOpenIcon';
import TrendingUpIcon from './icons/TrendingUpIcon';
import SparklesIcon from './icons/SparklesIcon';

interface DashboardProps {
  activeProfile: UserProfile;
  onProfileClick: () => void;
  onOpenHealthReport: () => void;
  onOpenPrepModal: (appointmentId?: string) => void;
  onQuickAdd: (text: string) => Promise<void>;
  appointments: Appointment[];
  medications: Medication[];
  records: HealthRecord[];
  symptoms: SymptomLog[];
  isOnline: boolean;
  medicationLogs: MedicationLog[];
  onLogMedication: (medication: Medication, scheduledTime: string, status: MedicationLogStatus) => void;
  growthRecords: GrowthRecord[];
  onOpenGrowthChart: () => void;
  wellbeingLogs: WellbeingLog[];
  onSaveWellbeingLog: (log: WellbeingLog) => void;
  onOpenWellbeingLog: () => void;
  onOpenMetricHistory: (metric: string) => void;
}

const CyclePredictionCard: React.FC<{ profile: UserProfile, onProfileClick: () => void }> = ({ profile, onProfileClick }) => {
    const prediction = useMemo(() => {
        if (!profile.lastPeriodDate || !profile.cycleLength) {
            return null;
        }
        
        const lastDate = new Date(profile.lastPeriodDate + 'T00:00:00');
        const cycle = profile.cycleLength || 28;
        
        const nextDate = new Date(lastDate);
        nextDate.setDate(lastDate.getDate() + cycle);
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const diffTime = nextDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        return {
            nextDate: nextDate.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' }),
            daysRemaining: diffDays,
        };
    }, [profile]);

    return (
        <div className="p-6 bg-white dark:bg-slate-800 rounded-lg shadow-sm flex items-center gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-pink-100 dark:bg-pink-900/50 rounded-full flex items-center justify-center">
                <DropletIcon className="w-7 h-7 text-pink-500" />
            </div>
            <div className="flex-1">
                <h3 className="font-semibold text-slate-800 dark:text-slate-100">Previsão do Ciclo</h3>
                {prediction ? (
                    <>
                        <p className="text-2xl font-bold text-pink-600 dark:text-pink-400 mt-1">{prediction.nextDate}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            {prediction.daysRemaining > 0 && `Faltam ${prediction.daysRemaining} dia${prediction.daysRemaining > 1 ? 's' : ''}`}
                            {prediction.daysRemaining === 0 && 'Previsto para hoje'}
                            {prediction.daysRemaining < 0 && `Atrasado ${Math.abs(prediction.daysRemaining)} dia${Math.abs(prediction.daysRemaining) > 1 ? 's' : ''}`}
                        </p>
                    </>
                ) : (
                    <>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Adicione os dados do seu ciclo para ver a previsão.</p>
                        <button onClick={onProfileClick} className="text-sm font-semibold text-blue-600 hover:underline mt-1">Atualizar Perfil</button>
                    </>
                )}
            </div>
        </div>
    );
};

const ParasiteControlCard: React.FC<{ profile: UserProfile, onProfileClick: () => void }> = ({ profile, onProfileClick }) => {
    const calculateNextTreatment = (lastDateStr?: string, frequencyMonths?: number) => {
        if (!lastDateStr || !frequencyMonths) return null;
        
        const lastDate = new Date(lastDateStr + 'T00:00:00');
        const nextDate = new Date(lastDate.setMonth(lastDate.getMonth() + frequencyMonths));
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const diffTime = nextDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        return {
            nextDate: nextDate.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' }),
            daysRemaining: diffDays
        };
    };

    const fleaPrediction = calculateNextTreatment(profile.lastFleaTreatment, profile.fleaTreatmentFrequency);
    const wormPrediction = calculateNextTreatment(profile.lastWormTreatment, profile.wormTreatmentFrequency);

    const renderPrediction = (prediction: { nextDate: string, daysRemaining: number } | null) => {
        if (!prediction) return <p className="text-xs text-slate-500 dark:text-slate-400">Dados incompletos.</p>;
        return (
            <>
                <p className="font-bold text-slate-700 dark:text-slate-200">{prediction.nextDate}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                    {prediction.daysRemaining > 0 && `Faltam ${prediction.daysRemaining} dia${prediction.daysRemaining > 1 ? 's' : ''}`}
                    {prediction.daysRemaining === 0 && 'Previsto para hoje'}
                    {prediction.daysRemaining < 0 && `Atrasado ${Math.abs(prediction.daysRemaining)} dia${Math.abs(prediction.daysRemaining) > 1 ? 's' : ''}`}
                </p>
            </>
        );
    };

    if (!fleaPrediction && !wormPrediction && !profile.lastFleaTreatment && !profile.lastWormTreatment) {
        return (
            <div className="p-6 bg-white dark:bg-slate-800 rounded-lg shadow-sm flex items-center gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-amber-100 dark:bg-amber-900/50 rounded-full flex items-center justify-center">
                    <PawPrintIcon className="w-7 h-7 text-amber-600" />
                </div>
                <div className="flex-1">
                    <h3 className="font-semibold text-slate-800 dark:text-slate-100">Controle de Parasitas</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Mantenha seu pet protegido. Adicione os dados de tratamento.</p>
                    <button onClick={onProfileClick} className="text-sm font-semibold text-blue-600 hover:underline mt-1">Atualizar Perfil do Pet</button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
            <div className="flex items-center gap-4 mb-4">
                <div className="flex-shrink-0 w-12 h-12 bg-amber-100 dark:bg-amber-900/50 rounded-full flex items-center justify-center">
                    <PawPrintIcon className="w-7 h-7 text-amber-600" />
                </div>
                <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Controle de Parasitas</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                    <h4 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1">Próximo Antipulgas</h4>
                    {renderPrediction(fleaPrediction)}
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                    <h4 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1">Próximo Vermífugo</h4>
                    {renderPrediction(wormPrediction)}
                </div>
            </div>
        </div>
    );
};

const GrowthSummaryCard: React.FC<{ records: GrowthRecord[], onOpenChart: () => void }> = ({ records, onOpenChart }) => {
    const latestRecord = useMemo(() => {
        if (records.length === 0) return null;
        return [...records].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
    }, [records]);

    return (
        <div className="p-6 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
            <div className="flex items-center gap-4 mb-4">
                <div className="flex-shrink-0 w-12 h-12 bg-yellow-100 dark:bg-yellow-900/50 rounded-full flex items-center justify-center">
                    <RulerIcon className="w-7 h-7 text-yellow-600" />
                </div>
                <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Acompanhamento de Crescimento</h3>
            </div>
            <div className="flex items-end justify-between">
                <div className="flex gap-6">
                    <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Peso</p>
                        <p className="text-2xl font-bold text-slate-700 dark:text-slate-200">{latestRecord?.weight ? `${latestRecord.weight} kg` : '-'}</p>
                    </div>
                    <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Altura</p>
                        <p className="text-2xl font-bold text-slate-700 dark:text-slate-200">{latestRecord?.height ? `${latestRecord.height} cm` : '-'}</p>
                    </div>
                </div>
                <button onClick={onOpenChart} className="px-4 py-2 text-sm font-semibold text-blue-600 bg-blue-100 dark:bg-blue-900/50 dark:text-blue-300 rounded-md hover:bg-blue-200 dark:hover:bg-blue-900">
                    Ver Gráfico
                </button>
            </div>
        </div>
    );
};

const WellbeingCheckinCard: React.FC<{ 
    profileId: string, 
    logs: WellbeingLog[], 
    onSave: (log: WellbeingLog) => void,
    onOpenLog: () => void
}> = ({ profileId, logs, onSave, onOpenLog }) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const todayLog = useMemo(() => logs.find(log => log.id === todayStr), [logs, todayStr]);

    const [mood, setMood] = useState<Mood | undefined>(todayLog?.mood);
    const [stress, setStress] = useState<number | undefined>(todayLog?.stressLevel);
    const [sleep, setSleep] = useState<number | undefined>(todayLog?.sleepHours);

    useEffect(() => {
        setMood(todayLog?.mood);
        setStress(todayLog?.stressLevel);
        setSleep(todayLog?.sleepHours);
    }, [todayLog]);

    const handleSave = () => {
        if (mood === undefined && stress === undefined && sleep === undefined) return;
        const newLog: WellbeingLog = {
            ...(todayLog || { id: todayStr, date: todayStr, profileId }),
            mood,
            stressLevel: stress,
            sleepHours: sleep
        };
        onSave(newLog);
    };
    
    const moodEmojis = [
        { mood: Mood.VerySad, emoji: '😞' }, { mood: Mood.Sad, emoji: '😐' },
        { mood: Mood.Neutral, emoji: '🙂' }, { mood: Mood.Happy, emoji: '😊' },
        { mood: Mood.VeryHappy, emoji: '😄' }
    ];

    return (
        <div className="p-6 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
             <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-teal-100 dark:bg-teal-900/50 rounded-full flex items-center justify-center">
                        <BookOpenIcon className="w-7 h-7 text-teal-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Check-in Diário</h3>
                </div>
                 <button onClick={onOpenLog} className="px-4 py-2 text-sm font-semibold text-blue-600 bg-blue-100 dark:bg-blue-900/50 dark:text-blue-300 rounded-md hover:bg-blue-200 dark:hover:bg-blue-900">
                    Ver Diário
                </button>
            </div>
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Como você se sente hoje?</label>
                    <div className="flex justify-around items-center p-2 bg-slate-100 dark:bg-slate-700 rounded-lg">
                        {moodEmojis.map(({ mood: m, emoji }) => (
                            <button key={m} onClick={() => setMood(m)} className={`text-3xl p-2 rounded-full transition-transform transform hover:scale-125 ${mood === m ? 'bg-blue-200 dark:bg-blue-500/50' : ''}`}>
                                {emoji}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="stress" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Nível de Estresse: {stress || 'N/A'}</label>
                        <input id="stress" type="range" min="1" max="5" value={stress || 3} onChange={e => setStress(parseInt(e.target.value))} className="w-full h-2 bg-slate-200 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer mt-2" />
                    </div>
                    <div>
                        <label htmlFor="sleep" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Horas de Sono</label>
                        <input id="sleep" type="number" step="0.5" value={sleep || ''} onChange={e => setSleep(parseFloat(e.target.value))} className="mt-1 w-full p-2 text-sm border-slate-300 dark:border-slate-600 dark:bg-slate-900 rounded-md" placeholder="Ex: 8" />
                    </div>
                </div>
            </div>
             <div className="mt-6 flex justify-end">
                <button onClick={handleSave} className="px-5 py-2.5 bg-teal-600 text-white font-semibold rounded-lg shadow-sm hover:bg-teal-700 transition-colors">
                    Salvar Check-in
                </button>
            </div>
        </div>
    );
}

const Dashboard: React.FC<DashboardProps> = ({ 
  activeProfile, onProfileClick,
  onOpenHealthReport, onOpenPrepModal, onQuickAdd, appointments, medications, records, symptoms, isOnline,
  medicationLogs, onLogMedication, growthRecords, onOpenGrowthChart,
  wellbeingLogs, onSaveWellbeingLog, onOpenWellbeingLog, onOpenMetricHistory
}) => {
  const [selectedMetric, setSelectedMetric] = useState<string>('');

  const upcomingAppointments = useMemo(() => {
    const now = new Date();
    return appointments
      .filter(a => new Date(`${a.date}T${a.time}`) >= now)
      .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime())
      .slice(0, 3);
  }, [appointments]);

  const todaysDoses = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const activeMeds = medications.filter(m => m.isActive);
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();

    const doses = activeMeds.flatMap(med =>
        med.times.map(time => {
            const logId = `${med.id}-${todayStr}-${time}`;
            const log = medicationLogs.find(l => l.id === logId);
            const [hours, minutes] = time.split(':').map(Number);
            const isPast = (hours * 60 + minutes) < currentTime;

            return {
                id: logId,
                medication: med,
                time: time,
                status: log ? log.status : 'PENDING',
                isPast: isPast && !log,
                logTimestamp: log ? log.timestamp : null
            };
        })
    );
    return doses.sort((a, b) => a.time.localeCompare(b.time));
  }, [medications, medicationLogs]);

  const healthSummary = useMemo(() => {
    const lastRecord = records.length > 0 ? records.reduce((latest, current) => new Date(current.date) > new Date(latest.date) ? current : latest) : null;
    const lastSymptom = symptoms.length > 0 ? symptoms.reduce((latest, current) => new Date(current.date) > new Date(latest.date) ? current : latest) : null;
    const activeMedsCount = medications.filter(m => m.isActive).length;

    return {
      lastRecordDate: lastRecord ? new Date(lastRecord.date + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) : 'N/A',
      lastSymptomDate: lastSymptom ? new Date(lastSymptom.date + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) : 'N/A',
      activeMedsCount
    };
  }, [records, symptoms, medications]);

  const availableMetrics = useMemo(() => {
    const keys = new Set<string>();
    records.forEach(record => {
        record.structuredAnalysis?.forEach(result => {
            if (!isNaN(parseFloat(result.value.replace(',', '.')))) {
                keys.add(result.key);
            }
        });
    });
    const keyArray = Array.from(keys).sort();
    if(keyArray.length > 0 && !selectedMetric) {
        setSelectedMetric(keyArray[0]);
    }
    return keyArray;
  }, [records]);
  
  const showCycleCard = activeProfile?.profileType === ProfileType.Human && activeProfile.sex === 'Feminino';
  const showPetCard = activeProfile?.profileType === ProfileType.Pet;
  const showWellbeingCard = activeProfile?.profileType === ProfileType.Human;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
      {/* Main Content Column */}
      <div className="lg:col-span-2 space-y-6 md:space-y-8">
        <QuickAddBar onQuickAdd={onQuickAdd} isOnline={isOnline} />
        
        <div className="p-6 bg-gradient-to-r from-purple-600 to-indigo-700 text-white rounded-lg shadow-lg">
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            <div>
              <div className="flex items-center gap-2">
                <SparklesIcon className="w-6 h-6 text-yellow-300"/>
                <h3 className="text-2xl font-bold">Desbloqueie o Poder Total da IA</h3>
              </div>
              <p className="mt-2 opacity-90 max-w-lg">Faça upgrade para o PRO e receba relatórios de saúde completos, mais integrações e insights personalizados para cuidar melhor da sua saúde.</p>
            </div>
            <button className="self-start md:self-center mt-2 px-6 py-3 bg-white text-indigo-600 font-bold rounded-lg shadow-md hover:bg-indigo-50 transition-transform transform hover:scale-105 whitespace-nowrap">
              Upgrade para PRO
            </button>
          </div>
        </div>

        {todaysDoses.length > 0 && (
          <div className="p-6 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
            <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
                <PillIcon className="w-6 h-6 text-emerald-500" /> Medicamentos de Hoje
            </h3>
            <ul className="space-y-3">
              {todaysDoses.map((dose) => (
                <li key={dose.id} className={`p-3 rounded-lg flex items-center gap-3 transition-colors ${dose.isPast ? 'bg-amber-50 dark:bg-amber-900/30' : 'bg-slate-50 dark:bg-slate-700/50'}`}>
                    <ClockIcon className="w-5 h-5 text-slate-400 flex-shrink-0" /> 
                    <div className="flex-grow">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">{dose.time} - {dose.medication.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{dose.medication.dosage}</p>
                    </div>
                    <div className="flex-shrink-0 flex items-center gap-2">
                      {dose.status === 'PENDING' ? (
                          <>
                              <button onClick={() => onLogMedication(dose.medication, dose.time, MedicationLogStatus.Skipped)} className="px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-600 border border-slate-300 dark:border-slate-500 rounded-md hover:bg-slate-50 dark:hover:bg-slate-500">Pular</button>
                              <button onClick={() => onLogMedication(dose.medication, dose.time, MedicationLogStatus.Taken)} className="px-2.5 py-1 text-xs font-medium text-white bg-green-600 border border-green-600 rounded-md hover:bg-green-700">Tomar</button>
                          </>
                      ) : dose.status === 'TAKEN' ? (
                          <div className="flex items-center gap-1.5 text-sm text-green-600">
                              <CheckCircleIcon className="w-5 h-5" />
                              <span>Tomado</span>
                          </div>
                      ) : (
                          <div className="flex items-center gap-1.5 text-sm text-red-600">
                              <XCircleIcon className="w-5 h-5" />
                              <span>Pulado</span>
                          </div>
                      )}
                    </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            <div className="p-6 bg-white dark:bg-slate-800 rounded-lg shadow-sm flex flex-col justify-between gap-4">
                <div className="flex items-start gap-4">
                    <FileTextIcon className="w-10 h-10 text-indigo-500 flex-shrink-0" />
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-xl font-bold">Preparar para Consulta</h3>
                            <span className="px-2 py-0.5 bg-yellow-300 text-blue-800 text-xs font-bold rounded-full">PRO</span>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">Gere um resumo inteligente com seus sintomas e exames para levar à sua próxima consulta.</p>
                    </div>
                </div>
                <button onClick={() => onOpenPrepModal()} disabled={!isOnline} className="self-start mt-2 px-5 py-2.5 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition-transform transform hover:scale-105 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed">
                    Começar
                </button>
            </div>

            <div className="p-6 bg-white dark:bg-slate-800 rounded-lg shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-start gap-4">
                      <TrendingUpIcon className="w-10 h-10 text-emerald-500 flex-shrink-0" />
                      <div>
                          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Acompanhar Métrica de Saúde</h3>
                          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">Selecione um resultado de exame para visualizar seu histórico e obter uma análise de tendência com IA.</p>
                      </div>
                  </div>
                </div>
                <div className="mt-4 flex flex-col sm:flex-row gap-2">
                  <select 
                      value={selectedMetric} 
                      onChange={e => setSelectedMetric(e.target.value)}
                      disabled={availableMetrics.length === 0}
                      className="flex-grow block w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                  >
                      {availableMetrics.length > 0 ? (
                          availableMetrics.map(key => <option key={key} value={key}>{key}</option>)
                      ) : (
                          <option>Nenhuma métrica encontrada</option>
                      )}
                  </select>
                  <button onClick={() => onOpenMetricHistory(selectedMetric)} disabled={!isOnline || !selectedMetric} className="px-5 py-2.5 bg-emerald-600 text-white font-semibold rounded-lg shadow-sm hover:bg-emerald-700 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed">
                      Analisar
                  </button>
                </div>
            </div>
        </div>
      </div>

      {/* Sidebar Column */}
      <div className="space-y-6 md:space-y-8">
        <div className="p-6 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
            <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
                <CalendarIcon className="w-6 h-6 text-indigo-500" /> Próximas Consultas
            </h3>
            {upcomingAppointments.length > 0 ? (
                <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                    {upcomingAppointments.map(appt => (
                        <li key={appt.id} className="py-2.5 flex justify-between items-center">
                            <div>
                                <p className="font-medium text-slate-800 dark:text-slate-200">{appt.title}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{new Date(`${appt.date}T${appt.time}`).toLocaleString('pt-BR', { weekday: 'long', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                            </div>
                            <button onClick={() => onOpenPrepModal(appt.id)} disabled={!isOnline} className="px-3 py-1 text-xs font-semibold text-indigo-700 bg-indigo-100 dark:bg-indigo-900/50 dark:text-indigo-300 rounded-full hover:bg-indigo-200 dark:hover:bg-indigo-900/80 transition-colors disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed">
                                Preparar
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">Nenhuma consulta futura agendada.</p>
            )}
        </div>
        
        <div className="p-6 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Relatório de Saúde Completo</h3>
            <span className="px-2 py-0.5 bg-yellow-300 text-blue-800 text-xs font-bold rounded-full">PRO</span>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">Deixe a IA analisar seu histórico completo para encontrar padrões e insights importantes para discutir com seu médico.</p>
          <button onClick={onOpenHealthReport} disabled={!isOnline} className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md shadow-sm hover:bg-indigo-700 disabled:bg-slate-400">
            <AnalyzeIcon className="w-5 h-5 mr-2" />
            Gerar Relatório
          </button>
        </div>

        {showWellbeingCard && <WellbeingCheckinCard profileId={activeProfile.id} logs={wellbeingLogs} onSave={onSaveWellbeingLog} onOpenLog={onOpenWellbeingLog} />}
        <GrowthSummaryCard records={growthRecords} onOpenChart={onOpenGrowthChart} />
        {showCycleCard && <CyclePredictionCard profile={activeProfile!} onProfileClick={onProfileClick} />}
        {showPetCard && <ParasiteControlCard profile={activeProfile!} onProfileClick={onProfileClick} />}
      </div>
    </div>
  );
};

export default Dashboard;