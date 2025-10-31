import React, { useState, useEffect, useMemo } from 'react';
import { UserProfile, ProfileType, AnalysisHistoryItem, Doctor, HealthRecord, Medication, VaccineRecord, MedicationLog, MedicationLogStatus } from '../types';
import CloseIcon from './icons/CloseIcon';
import DoctorIcon from './icons/DoctorIcon';
import ExportIcon from './icons/ExportIcon';
import PillIcon from './icons/PillIcon';
import ClockIcon from './icons/ClockIcon';
import PlusIcon from './icons/PlusIcon';
import AnalyzeIcon from './icons/AnalyzeIcon';
import SamsungHealthIcon from './icons/SamsungHealthIcon';
import HealthConnectIcon from './icons/HealthConnectIcon';
import VaccineIcon from './icons/VaccineIcon';
import LockIcon from './icons/LockIcon';

interface ProfileSidebarProps {
  profile: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  onSave: (profile: UserProfile) => void;
  allProfiles: UserProfile[];
  activeProfileId: string | null;
  onAddProfile: (profile: Omit<UserProfile, 'id'>) => void;
  onDeleteProfile: (id: string) => void;
  analysisHistory: AnalysisHistoryItem[];
  onGoToRecord: (recordId: string) => void;
  doctors: Doctor[];
  onAddDoctor: (doctor: Omit<Doctor, 'id' | 'profileId'>) => void;
  onDeleteDoctor: (id: string) => void;
  medications: Medication[];
  onAddMedication: (medication: Omit<Medication, 'id' | 'profileId'>) => void;
  onUpdateMedication: (medication: Medication) => void;
  onDeleteMedication: (id: string) => void;
  vaccines: VaccineRecord[];
  onDeleteVaccine: (id: string) => void;
  allRecords: HealthRecord[];
  isOnline: boolean;
  onShowToast: (message: string) => void;
  medicationLogs: MedicationLog[];
  onAnalyzeAdherence: () => Promise<string | any>;
  onExportPDF: () => void;
}

const ProfileSidebar: React.FC<ProfileSidebarProps> = ({ 
  profile, isOpen, onClose, onSave, allProfiles, activeProfileId, onAddProfile, onDeleteProfile, analysisHistory, onGoToRecord,
  doctors, onAddDoctor, onDeleteDoctor,
  medications, onAddMedication, onUpdateMedication, onDeleteMedication,
  vaccines, onDeleteVaccine,
  allRecords, isOnline, onShowToast,
  medicationLogs, onAnalyzeAdherence, onExportPDF
}) => {
  const [formData, setFormData] = useState<UserProfile>(profile);
  const [view, setView] = useState<'profile' | 'manageProfiles'>('profile');

  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileType, setNewProfileType] = useState<ProfileType>(ProfileType.Human);

  const [newDoctorName, setNewDoctorName] = useState('');
  const [newDoctorSpecialty, setNewDoctorSpecialty] = useState('');
  
  const [isAddingMed, setIsAddingMed] = useState(false);
  const [newMedName, setNewMedName] = useState('');
  const [newMedDosage, setNewMedDosage] = useState('');
  const [newMedFrequency, setNewMedFrequency] = useState('');
  const [newMedTimes, setNewMedTimes] = useState('');
  
  const [adherenceAnalysis, setAdherenceAnalysis] = useState<string | null>(null);
  const [isAnalyzingAdherence, setIsAnalyzingAdherence] = useState(false);


  useEffect(() => {
    setFormData(profile);
    if (!isOpen) { setView('profile'); setAdherenceAnalysis(null); }
  }, [profile, isOpen]);
  
  const weeklyAdherence = useMemo(() => {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      let totalExpected = 0;
      const activeMeds = medications.filter(m => m.isActive);
      activeMeds.forEach(med => {
          totalExpected += med.times.length * 7;
      });

      if (totalExpected === 0) return null;

      const takenCount = medicationLogs.filter(log => {
          return new Date(log.timestamp) >= sevenDaysAgo && log.status === MedicationLogStatus.Taken;
      }).length;
      
      return Math.round((takenCount / totalExpected) * 100);
  }, [medications, medicationLogs]);
  
  const handleAnalyzeAdherenceClick = async () => {
    setIsAnalyzingAdherence(true);
    setAdherenceAnalysis(null);
    try {
        const result = await onAnalyzeAdherence();
        if(typeof result === 'string' && !result.startsWith('Recurso indisponível')) {
            setAdherenceAnalysis(result);
        }
    } catch (error) {
        setAdherenceAnalysis("Ocorreu um erro ao gerar a análise de adesão.");
    } finally {
        setIsAnalyzingAdherence(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const numValue = ['cycleLength', 'fleaTreatmentFrequency', 'wormTreatmentFrequency'].includes(name) ? parseInt(value, 10) : value;
    setFormData(prev => ({ ...prev, [name]: numValue }));
  };
  const handleProfileSubmit = (e: React.FormEvent) => { e.preventDefault(); onSave(formData); };
  
  const handleAddProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newProfileName.trim()) {
        onAddProfile({ 
            name: newProfileName, profileType: newProfileType, age: '', sex: '', height: '', bloodType: '', 
            species: '', breed: '', dateOfBirth: '', weight: '', allergies: '', continuousMedication: '',
            lastPeriodDate: '', cycleLength: 28,
            lastFleaTreatment: '', fleaTreatmentFrequency: 1, lastWormTreatment: '', wormTreatmentFrequency: 3
        });
        setNewProfileName('');
    }
  };

   const handleAddDoctorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(newDoctorName.trim() && newDoctorSpecialty.trim()) {
      onAddDoctor({ name: newDoctorName, specialty: newDoctorSpecialty });
      setNewDoctorName('');
      setNewDoctorSpecialty('');
    }
  };

  const handleAddMedicationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMedName.trim() && newMedDosage.trim() && newMedFrequency.trim()) {
        onAddMedication({
            name: newMedName,
            dosage: newMedDosage,
            frequency: newMedFrequency,
            times: newMedTimes.split(',').map(t => t.trim()).filter(Boolean),
            isActive: true,
        });
        setNewMedName(''); setNewMedDosage(''); setNewMedFrequency(''); setNewMedTimes('');
        setIsAddingMed(false);
    }
  };
  
  const handleDeleteDoctorClick = (id: string) => { if (window.confirm('Tem certeza que deseja excluir este médico?')) onDeleteDoctor(id); }
  const handleDeleteMedicationClick = (id: string) => { if (window.confirm('Tem certeza que deseja excluir este medicamento?')) onDeleteMedication(id); }

  const inputClass = "mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm";
  const labelClass = "block text-sm font-medium text-slate-700 dark:text-slate-300";
  const sectionTitleClass = "text-lg font-semibold text-slate-700 dark:text-slate-200 mb-4 flex items-center gap-2";
  const sectionClass = "pt-6 border-t border-slate-200 dark:border-slate-700";

  return (
    <>
      <div className={`fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300 no-print ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={onClose} aria-hidden="true"></div>
      <div role="dialog" className={`fixed top-0 right-0 h-full bg-slate-50 dark:bg-slate-900 shadow-2xl w-full max-w-md z-50 transform transition-transform duration-300 ease-in-out no-print ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full">
          <header className="p-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center sticky top-0">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{view === 'profile' ? `Perfil: ${formData.name}` : 'Gerenciar Perfis'}</h2>
            <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200" aria-label="Fechar"><CloseIcon className="w-6 h-6" /></button>
          </header>

          <div className="flex-1 overflow-y-auto p-6 bg-white dark:bg-slate-800/50">
            {view === 'profile' ? (
                <div className="space-y-8">
                    <div>
                        <h3 className={sectionTitleClass}>Meus Dados</h3>
                        <form id="profile-form" onSubmit={handleProfileSubmit} className="space-y-6">
                            <div> <label htmlFor="name" className={labelClass}>Nome</label> <input type="text" name="name" id="name" value={formData.name || ''} onChange={handleChange} className={inputClass} required /> </div>
                            {formData.profileType === ProfileType.Human ? ( <>
                                <div className="grid grid-cols-2 gap-4"> <div> <label htmlFor="age" className={labelClass}>Idade</label> <input type="number" name="age" id="age" value={formData.age || ''} onChange={handleChange} className={inputClass} placeholder="Anos"/> </div> <div> <label htmlFor="sex" className={labelClass}>Sexo</label> <select name="sex" id="sex" value={formData.sex || ''} onChange={handleChange} className={inputClass}> <option value="">Selecione</option> <option>Masculino</option> <option>Feminino</option> <option>Outro</option> </select> </div> </div>
                                <div className="grid grid-cols-2 gap-4"> <div> <label htmlFor="height" className={labelClass}>Altura</label> <input type="text" name="height" id="height" value={formData.height || ''} onChange={handleChange} className={inputClass} placeholder="Ex: 175 cm"/> </div> <div> <label htmlFor="bloodType" className={labelClass}>Tipo Sanguíneo</label> <input type="text" name="bloodType" id="bloodType" value={formData.bloodType || ''} onChange={handleChange} className={inputClass} placeholder="Ex: A+"/> </div> </div> </>
                            ) : ( <>
                                <div className="grid grid-cols-2 gap-4"> <div> <label htmlFor="species" className={labelClass}>Espécie</label> <input type="text" name="species" id="species" value={formData.species || ''} onChange={handleChange} className={inputClass} placeholder="Cachorro, Gato..." /> </div> <div> <label htmlFor="breed" className={labelClass}>Raça</label> <input type="text" name="breed" id="breed" value={formData.breed || ''} onChange={handleChange} className={inputClass} placeholder="Golden Retriever..."/> </div> </div>
                                <div className="grid grid-cols-2 gap-4"> <div> <label htmlFor="dateOfBirth" className={labelClass}>Data de Nasc.</label> <input type="date" name="dateOfBirth" id="dateOfBirth" value={formData.dateOfBirth || ''} onChange={handleChange} className={inputClass} /> </div> <div> <label htmlFor="weight" className={labelClass}>Peso</label> <input type="text" name="weight" id="weight" value={formData.weight || ''} onChange={handleChange} className={inputClass} placeholder="Ex: 25 kg"/> </div> </div> </>
                            )}
                            {formData.profileType === ProfileType.Human && formData.sex === 'Feminino' && (
                                <div className={sectionClass}>
                                    <h4 className="text-md font-semibold text-slate-700 dark:text-slate-300 mb-3">Saúde Feminina</h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label htmlFor="lastPeriodDate" className={labelClass}>Data da Última Menstruação</label>
                                            <input type="date" name="lastPeriodDate" id="lastPeriodDate" value={formData.lastPeriodDate || ''} onChange={handleChange} className={inputClass} />
                                        </div>
                                        <div>
                                            <label htmlFor="cycleLength" className={labelClass}>Duração do Ciclo (dias)</label>
                                            <input type="number" name="cycleLength" id="cycleLength" value={formData.cycleLength || 28} onChange={handleChange} className={inputClass} />
                                        </div>
                                    </div>
                                </div>
                            )}
                             {formData.profileType === ProfileType.Pet && (
                                <div className={sectionClass}>
                                    <h4 className="text-md font-semibold text-slate-700 dark:text-slate-300 mb-3">Controle de Parasitas</h4>
                                    <div className="space-y-4">
                                        <div>
                                            <label htmlFor="lastFleaTreatment" className={labelClass}>Último Tratamento para Pulgas</label>
                                            <input type="date" name="lastFleaTreatment" id="lastFleaTreatment" value={formData.lastFleaTreatment || ''} onChange={handleChange} className={inputClass} />
                                        </div>
                                        <div>
                                            <label htmlFor="fleaTreatmentFrequency" className={labelClass}>Frequência do Trat. de Pulgas (meses)</label>
                                            <input type="number" name="fleaTreatmentFrequency" id="fleaTreatmentFrequency" value={formData.fleaTreatmentFrequency || 1} onChange={handleChange} min="1" className={inputClass} />
                                        </div>
                                        <div>
                                            <label htmlFor="lastWormTreatment" className={labelClass}>Último Tratamento para Vermes</label>
                                            <input type="date" name="lastWormTreatment" id="lastWormTreatment" value={formData.lastWormTreatment || ''} onChange={handleChange} className={inputClass} />
                                        </div>
                                        <div>
                                            <label htmlFor="wormTreatmentFrequency" className={labelClass}>Frequência do Trat. de Vermes (meses)</label>
                                            <input type="number" name="wormTreatmentFrequency" id="wormTreatmentFrequency" value={formData.wormTreatmentFrequency || 3} onChange={handleChange} min="1" className={inputClass} />
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div> <label htmlFor="allergies" className={labelClass}>Alergias</label> <textarea name="allergies" id="allergies" value={formData.allergies || ''} onChange={handleChange} className={inputClass} rows={2} placeholder="Poeira, pólen..."></textarea> </div>
                            <div> <label htmlFor="continuousMedication" className={labelClass}>Medicação Contínua (Notas)</label> <textarea name="continuousMedication" id="continuousMedication" value={formData.continuousMedication || ''} onChange={handleChange} className={inputClass} rows={2} placeholder="Observações sobre medicamentos..."></textarea> </div>
                        </form>
                    </div>
                    
                    <div className={sectionClass}>
                        <h3 className={sectionTitleClass}><DoctorIcon className="w-6 h-6 text-slate-500" /> Médicos / Veterinários</h3>
                        <div className="space-y-2">
                           {doctors.length === 0 && <p className="text-sm text-slate-500 dark:text-slate-400">Nenhum profissional cadastrado.</p>}
                           {doctors.map(doc => (
                            <div key={doc.id} className="flex justify-between items-center bg-slate-50 dark:bg-slate-700/50 p-2 rounded-md">
                                <p className="text-sm font-medium">{doc.name} <span className="text-slate-500 dark:text-slate-400">- {doc.specialty}</span></p>
                                <button onClick={() => handleDeleteDoctorClick(doc.id)} className="text-red-500 hover:text-red-700 text-lg">&times;</button>
                            </div>
                           ))}
                        </div>
                        <form onSubmit={handleAddDoctorSubmit} className="mt-4 p-3 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center gap-2">
                            <input value={newDoctorName} onChange={e => setNewDoctorName(e.target.value)} placeholder="Nome" className="flex-1 text-sm p-1.5 rounded-md border-slate-300 dark:border-slate-600 dark:bg-slate-700" />
                            <input value={newDoctorSpecialty} onChange={e => setNewDoctorSpecialty(e.target.value)} placeholder="Especialidade" className="flex-1 text-sm p-1.5 rounded-md border-slate-300 dark:border-slate-600 dark:bg-slate-700" />
                            <button type="submit" className="p-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"><PlusIcon className="w-4 h-4" /></button>
                        </form>
                    </div>

                    <div className={sectionClass}>
                         <h3 className={sectionTitleClass}><PillIcon className="w-6 h-6 text-slate-500" /> Medicamentos</h3>
                         <div className="space-y-3">
                            {medications.length === 0 && !isAddingMed && <p className="text-sm text-slate-500 dark:text-slate-400">Nenhum medicamento cadastrado.</p>}
                            {medications.map(med => (
                                <div key={med.id} className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-md">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-semibold">{med.name} <span className="font-normal text-slate-600 dark:text-slate-300">({med.dosage})</span></p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400">{med.frequency}</p>
                                            {med.times.length > 0 && <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1"><ClockIcon className="w-3 h-3"/> {med.times.join(', ')}</p>}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input type="checkbox" checked={med.isActive} onChange={() => onUpdateMedication({ ...med, isActive: !med.isActive })} className="sr-only peer" />
                                                <div className="w-9 h-5 bg-gray-200 dark:bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                                            </label>
                                            <button onClick={() => handleDeleteMedicationClick(med.id)} className="text-red-500 hover:text-red-700 text-lg leading-none -mt-1">&times;</button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                         </div>
                         {isAddingMed ? (
                            <form onSubmit={handleAddMedicationSubmit} className="mt-4 p-3 bg-slate-100 dark:bg-slate-800 rounded-lg space-y-2">
                                <input value={newMedName} onChange={e => setNewMedName(e.target.value)} placeholder="Nome do Medicamento" className={inputClass} required/>
                                <div className="flex gap-2">
                                  <input value={newMedDosage} onChange={e => setNewMedDosage(e.target.value)} placeholder="Dosagem (ex: 50mg)" className={inputClass} required/>
                                  <input value={newMedFrequency} onChange={e => setNewMedFrequency(e.target.value)} placeholder="Frequência (ex: 1x ao dia)" className={inputClass} required/>
                                </div>
                                <input value={newMedTimes} onChange={e => setNewMedTimes(e.target.value)} placeholder="Horários (ex: 08:00, 20:00)" className={inputClass} />
                                <div className="flex justify-end gap-2 pt-2">
                                    <button type="button" onClick={() => setIsAddingMed(false)} className="text-sm px-3 py-1 bg-slate-200 dark:bg-slate-600 rounded-md">Cancelar</button>
                                    <button type="submit" className="text-sm px-3 py-1 bg-blue-600 text-white rounded-md">Salvar</button>
                                </div>
                            </form>
                         ) : (
                            <button onClick={() => setIsAddingMed(true)} className="mt-4 w-full text-sm py-2 bg-slate-100 dark:bg-slate-700/80 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md flex items-center justify-center gap-2">
                                <PlusIcon className="w-4 h-4" /> Adicionar Medicamento
                            </button>
                         )}
                    </div>
                     <div className={sectionClass}>
                        <h3 className={sectionTitleClass}><PillIcon className="w-6 h-6 text-slate-500" /> Adesão à Medicação</h3>
                        {weeklyAdherence !== null ? (
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Adesão na última semana</span>
                                        <span className={`text-sm font-bold ${weeklyAdherence > 80 ? 'text-green-600' : 'text-amber-600'}`}>{weeklyAdherence}%</span>
                                    </div>
                                    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                                        <div className="bg-green-600 h-2.5 rounded-full" style={{ width: `${weeklyAdherence}%` }}></div>
                                    </div>
                                </div>
                                <button onClick={handleAnalyzeAdherenceClick} disabled={isAnalyzingAdherence || !isOnline} className="w-full inline-flex items-center justify-center px-4 py-2 text-sm font-medium bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm hover:bg-slate-50 dark:hover:bg-slate-600 disabled:opacity-50">
                                    <AnalyzeIcon className="w-5 h-5 mr-2" />
                                    {isAnalyzingAdherence ? 'Analisando...' : 'Analisar Adesão com IA'}
                                </button>
                                {adherenceAnalysis && (
                                     <div className="mt-4 p-3 bg-blue-50 dark:bg-slate-900/50 border-l-4 border-blue-400 rounded-r-lg">
                                        <div className="prose prose-sm max-w-none text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{adherenceAnalysis}</div>
                                     </div>
                                )}
                            </div>
                        ) : (
                            <p className="text-sm text-slate-500 dark:text-slate-400">Nenhum medicamento ativo com horários definidos para acompanhar a adesão.</p>
                        )}
                    </div>

                    <div className={sectionClass}>
                        <h3 className={sectionTitleClass}><VaccineIcon className="w-6 h-6 text-slate-500" /> Histórico de Vacinação</h3>
                        <div className="space-y-2">
                           {vaccines.length === 0 && <p className="text-sm text-slate-500 dark:text-slate-400">Nenhum registro de vacina.</p>}
                           {vaccines.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(vac => (
                            <div key={vac.id} className="flex justify-between items-center bg-slate-50 dark:bg-slate-700/50 p-3 rounded-md">
                                <div>
                                    <p className="font-semibold text-sm">{vac.vaccineName}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        {new Date(vac.date + 'T00:00:00').toLocaleDateString('pt-BR')}
                                        {vac.batchNumber && ` - Lote: ${vac.batchNumber}`}
                                    </p>
                                </div>
                                <button onClick={() => onDeleteVaccine(vac.id)} className="text-red-500 hover:text-red-700 text-lg leading-none">&times;</button>
                            </div>
                           ))}
                        </div>
                    </div>
                    
                    <div className={sectionClass}>
                        <h3 className={sectionTitleClass}><AnalyzeIcon className="w-6 h-6 text-slate-500" /> Histórico de Análise IA</h3>
                        <div className="space-y-2">
                            {analysisHistory.length === 0 ? <p className="text-sm text-slate-500 dark:text-slate-400">Nenhuma análise foi gerada ainda.</p>
                            : analysisHistory.map(item => (
                                <button key={item.recordId} onClick={() => onGoToRecord(item.recordId)} className="w-full text-left p-2 bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md">
                                    <p className="text-sm font-medium">{item.recordTitle}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">Analisado em: {new Date(item.analysisDate).toLocaleDateString('pt-BR')}</p>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className={sectionClass}>
                      <h3 className={sectionTitleClass}>Integrações</h3>
                       
                        {/* Samsung Health */}
                        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 space-y-2">
                           <div className="flex items-center gap-2">
                             <SamsungHealthIcon className="w-6 h-6 text-green-500"/>
                             <h4 className="text-md font-semibold text-slate-700 dark:text-slate-300">Samsung Health</h4>
                          </div>
                          <div className="pl-8 space-y-2">
                            <p className="text-sm text-slate-500 dark:text-slate-400">Importe dados de sono, atividade e mais.</p>
                            <button disabled className="w-full inline-flex items-center justify-center px-4 py-2 text-sm font-medium bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm cursor-not-allowed">
                              <LockIcon className="w-4 h-4 mr-2" /> Conectar (PRO)
                            </button>
                            <p className="text-xs text-center text-purple-600 dark:text-purple-400">Faça upgrade para o PRO para desbloquear.</p>
                          </div>
                        </div>

                        {/* Health Connect */}
                        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 space-y-2">
                           <div className="flex items-center gap-2">
                             <HealthConnectIcon className="w-6 h-6 text-blue-500"/>
                             <h4 className="text-md font-semibold text-slate-700 dark:text-slate-300">Health Connect</h4>
                          </div>
                          <div className="pl-8 space-y-2">
                            <p className="text-sm text-slate-500 dark:text-slate-400">Centralize seus dados de saúde do Android.</p>
                            <button disabled className="w-full inline-flex items-center justify-center px-4 py-2 text-sm font-medium bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm cursor-not-allowed">
                              <LockIcon className="w-4 h-4 mr-2" /> Conectar (PRO)
                            </button>
                             <p className="text-xs text-center text-purple-600 dark:text-purple-400">Faça upgrade para o PRO para desbloquear.</p>
                          </div>
                        </div>
                    </div>
                     <div className={sectionClass}>
                        <h3 className={sectionTitleClass}>Gerenciamento de Dados</h3>
                         <div className="space-y-3">
                            <button onClick={() => setView('manageProfiles')} className="w-full inline-flex items-center justify-center px-4 py-2 text-sm font-medium bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm hover:bg-slate-50 dark:hover:bg-slate-600"> Trocar ou Gerenciar Perfis </button>
                            <button onClick={onExportPDF} className="w-full inline-flex items-center justify-center px-4 py-2 text-sm font-medium bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm hover:bg-slate-50 dark:hover:bg-slate-600"> <ExportIcon className="w-5 h-5 mr-2" /> Exportar Relatório (PDF) </button>
                         </div>
                    </div>
                </div>
            ) : (
                <div className="space-y-6">
                     <button onClick={() => setView('profile')} className="text-sm text-blue-600 hover:underline mb-4">&larr; Voltar para o Perfil</button>
                     
                     <div>
                        <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-4">Adicionar Novo Perfil</h3>
                        <form onSubmit={handleAddProfileSubmit} className="flex flex-col sm:flex-row items-center gap-2 mb-6">
                            <input type="text" value={newProfileName} onChange={e => setNewProfileName(e.target.value)} placeholder="Nome do novo perfil" className="flex-grow w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm sm:text-sm" required />
                            <select value={newProfileType} onChange={e => setNewProfileType(e.target.value as ProfileType)} className="w-full sm:w-auto px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm sm:text-sm">
                                <option value={ProfileType.Human}>Humano</option>
                                <option value={ProfileType.Pet}>Pet</option>
                            </select>
                            <button type="submit" className="p-2 w-full sm:w-auto bg-blue-600 text-white rounded-md hover:bg-blue-700 flex justify-center"><PlusIcon className="w-5 h-5" /></button>
                        </form>
                     </div>

                     <div>
                        <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-4">Perfis Existentes</h3>
                        <div className="space-y-2">
                          {allProfiles.map(p => (
                            <div key={p.id} className="flex justify-between items-center bg-slate-100 dark:bg-slate-800 p-3 rounded-md">
                              <span className="font-medium">
                                {p.name}
                                {p.id === activeProfileId && <span className="ml-2 text-xs text-blue-500 font-normal">(Ativo)</span>}
                              </span>
                              <button
                                onClick={() => onDeleteProfile(p.id)}
                                disabled={allProfiles.length <= 1}
                                className="text-sm text-red-500 hover:text-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                aria-label={`Excluir perfil ${p.name}`}
                              >
                                Excluir
                              </button>
                            </div>
                          ))}
                        </div>
                     </div>
                </div>
            )}
          </div>
          
          <footer className="p-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky bottom-0">
            {view === 'profile' && (
              <div className="flex justify-end space-x-4">
                  <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600">Cancelar</button>
                  <button type="submit" form="profile-form" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Salvar Alterações</button>
              </div>
            )}
          </footer>
        </div>
      </div>
    </>
  );
};

export default ProfileSidebar;