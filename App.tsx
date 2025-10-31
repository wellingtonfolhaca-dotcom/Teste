// Type definition for the PWA install prompt event
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed', platform: string }>;
  prompt(): Promise<void>;
}


import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { HealthRecord, UserProfile, ProfileType, AnalysisHistoryItem, Doctor, ChatMessage, Medication, SymptomLog, Appointment, VaccineRecord, QuickAddData, MedicationLog, MedicationLogStatus, GrowthRecord, WellbeingLog, FoodLog } from './types';
import { analyzeExamFile, analyzeComparison, startChatSession, sendMessageToChat, analyzeTrends, prepareForConsultation, parseQuickAddText, analyzeMedicationAdherence, analyzeGrowth, analyzeWellbeing, analyzeMetricTrend, analyzeFoodImage } from './services/geminiService';
import * as offlineSyncService from './services/offlineSyncService';
import * as dbService from './services/dbService';
import Header from './components/Header';
import NewRecordForm from './components/NewRecordForm';
import HealthRecordCard from './components/HealthRecordCard';
import PlusIcon from './components/icons/PlusIcon';
import CompareIcon from './components/icons/CompareIcon';
import ProfileSidebar from './components/ProfileSidebar';
import ComparisonModal from './components/ComparisonModal';
import ChatAssistantIcon from './components/icons/ChatAssistantIcon';
import ChatAssistantModal from './components/ChatAssistantModal';
import SearchIcon from './components/icons/SearchIcon';
import Dashboard from './components/Dashboard';
import SymptomLogModal from './components/SymptomLogModal';
import AppointmentModal from './components/AppointmentModal';
import ConsultationPrepModal from './components/ConsultationPrepModal';
import SymptomsIcon from './components/icons/SymptomsIcon';
import CalendarIcon from './components/icons/CalendarIcon';
import InstallIcon from './components/icons/InstallIcon';
import CloseIcon from './components/icons/CloseIcon';
import HealthTimeline from './components/HealthTimeline';
import VaccineModal from './components/VaccineModal';
import VaccineIcon from './components/icons/VaccineIcon';
import GrowthRecordModal from './components/GrowthRecordModal';
import WellbeingLogModal from './components/WellbeingLogModal';
import GrowthChartDetailModal from './components/GrowthChartDetailModal';
import MetricHistoryModal from './components/MetricHistoryModal';
import HealthReportModal from './components/HealthReportModal';
import FoodLogModal from './components/FoodLogModal';
import RulerIcon from './components/icons/RulerIcon';
import BookOpenIcon from './components/icons/BookOpenIcon';
import PrintReport from './components/PrintReport';
import ExportIcon from './components/icons/ExportIcon';
import FileTextIcon from './components/icons/FileTextIcon';
import ForkKnifeIcon from './components/icons/ForkKnifeIcon';

const LOCAL_USER_ID = 'local-user';

const App: React.FC = () => {
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);

  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [symptomLogs, setSymptomLogs] = useState<SymptomLog[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [vaccineRecords, setVaccineRecords] = useState<VaccineRecord[]>([]);
  const [analysisHistory, setAnalysisHistory] = useState<AnalysisHistoryItem[]>([]);
  const [medicationLogs, setMedicationLogs] = useState<MedicationLog[]>([]);
  const [growthRecords, setGrowthRecords] = useState<GrowthRecord[]>([]);
  const [wellbeingLogs, setWellbeingLogs] = useState<WellbeingLog[]>([]);
  const [foodLogs, setFoodLogs] = useState<FoodLog[]>([]);
  
  const [isFormVisible, setIsFormVisible] = useState<boolean>(false);
  const [isSymptomModalOpen, setSymptomModalOpen] = useState(false);
  const [isAppointmentModalOpen, setAppointmentModalOpen] = useState(false);
  const [isVaccineModalOpen, setIsVaccineModalOpen] = useState(false);
  const [isGrowthModalOpen, setIsGrowthModalOpen] = useState(false);
  const [isWellbeingModalOpen, setIsWellbeingModalOpen] = useState(false);
  const [isFoodLogModalOpen, setIsFoodLogModalOpen] = useState(false);
  const [isGrowthChartOpen, setIsGrowthChartOpen] = useState(false);
  const [isMetricHistoryModalOpen, setIsMetricHistoryModalOpen] = useState(false);
  const [isHealthReportModalOpen, setIsHealthReportModalOpen] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);


  const [isProfileSidebarOpen, setProfileSidebarOpen] = useState<boolean>(false);
  const [selectedRecordIds, setSelectedRecordIds] = useState<Set<string>>(new Set());
  const [isComparisonModalOpen, setComparisonModalOpen] = useState<boolean>(false);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatSending, setIsChatSending] = useState<boolean>(false);
  const [isPrepModalOpen, setIsPrepModalOpen] = useState<boolean>(false);
  const [selectedAppointmentForPrep, setSelectedAppointmentForPrep] = useState<string | undefined>(undefined);
  const [modalInitialData, setModalInitialData] = useState<QuickAddData | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDoctorId, setFilterDoctorId] = useState('');
  
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isFabMenuOpen, setIsFabMenuOpen] = useState(false);
  const [installPromptEvent, setInstallPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  const reminderTimeoutIds = useRef<number[]>([]);
  
  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 4000);
  };
  
  // Effect for online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Effect for PWA Install Prompt
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPromptEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  // Effect to handle PWA shortcuts
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const action = urlParams.get('action');
    if (action) {
        switch (action) {
            case 'add-record': setIsFormVisible(true); break;
            case 'log-symptom': setSymptomModalOpen(true); break;
            case 'add-appointment': setAppointmentModalOpen(true); break;
            case 'add-vaccine': setIsVaccineModalOpen(true); break;
            case 'log-food': setIsFoodLogModalOpen(true); break;
        }
        // Clean up URL to avoid re-triggering on reload
        window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // Data Loading Effect
  useEffect(() => {
    const loadData = async () => {
        setIsDataLoaded(false);
        try {
            const [
                allProfiles, allRecords, allDoctors, allMedications, allSymptoms, allAppointments, allHistory, allVaccines, allMedLogs, allGrowth, allWellbeing, allFood,
                activeIdSetting, darkModeSetting
            ] = await Promise.all([
                dbService.getAll<UserProfile>('profiles'), dbService.getAll<HealthRecord>('healthRecords'),
                dbService.getAll<Doctor>('doctors'), dbService.getAll<Medication>('medications'),
                dbService.getAll<SymptomLog>('symptomLogs'), dbService.getAll<Appointment>('appointments'),
                dbService.getAll<AnalysisHistoryItem>('analysisHistory'), dbService.getAll<VaccineRecord>('vaccineRecords'),
                dbService.getAll<MedicationLog>('medicationLogs'), dbService.getAll<GrowthRecord>('growthRecords'),
                dbService.getAll<WellbeingLog>('wellbeingLogs'),
                dbService.getAll<FoodLog>('foodLogs'),
                dbService.getSetting('activeProfileId'), dbService.getSetting('isDarkMode')
            ]);
            
            let userProfiles = allProfiles.filter(p => p.googleUserId === LOCAL_USER_ID);

            // First time use: create a default profile
            if (userProfiles.length === 0) {
                 const defaultProfileId = `profile-${Date.now()}`;
                 const defaultProfile: UserProfile = { 
                     id: defaultProfileId, googleUserId: LOCAL_USER_ID, name: 'Meu Perfil', profileType: ProfileType.Human, 
                     age: '', sex: '', height: '', bloodType: '', species: '', breed: '', dateOfBirth: '', 
                     weight: '', allergies: '', continuousMedication: '',
                     lastPeriodDate: '', cycleLength: 28,
                     lastFleaTreatment: '', fleaTreatmentFrequency: 1,
                     lastWormTreatment: '', wormTreatmentFrequency: 3,
                 };
                 await dbService.add('profiles', defaultProfile);
                 await dbService.setSetting('activeProfileId', defaultProfile.id);
                 userProfiles = [defaultProfile];
                 setProfiles(userProfiles); 
                 setActiveProfileId(defaultProfile.id);
            } else {
                 setProfiles(userProfiles);
                 const currentActive = userProfiles.find(p => p.id === activeIdSetting);
                 setActiveProfileId(currentActive ? currentActive.id : userProfiles[0].id);
            }
            
            const filterByUser = <T extends { googleUserId?: string }>(data: T[]): T[] => data.filter(item => item.googleUserId === LOCAL_USER_ID);

            setHealthRecords(filterByUser(allRecords)); setDoctors(filterByUser(allDoctors)); setMedications(filterByUser(allMedications));
            setSymptomLogs(filterByUser(allSymptoms)); setAppointments(filterByUser(allAppointments)); setAnalysisHistory(filterByUser(allHistory));
            setVaccineRecords(filterByUser(allVaccines)); setMedicationLogs(filterByUser(allMedLogs)); setIsDarkMode(!!darkModeSetting);
            setGrowthRecords(filterByUser(allGrowth)); setWellbeingLogs(filterByUser(allWellbeing)); setFoodLogs(filterByUser(allFood));

        } catch (error) {
            console.error("Failed to load data", error);
        } finally {
            setIsDataLoaded(true);
        }
    };
    
    loadData();
  }, []);
  
  // Sync logic and SW listener
  const handleSync = useCallback(async () => {
    if (!navigator.onLine) return;
    console.log("App: Processing sync...");
    const actions = await offlineSyncService.getAndClearActions();
    if (actions.length > 0) {
      showToast(`✅ ${actions.length} alteraç${actions.length > 1 ? 'ões' : 'ão'} salvas offline foram sincronizadas.`);
    }
  }, []);

  useEffect(() => {
    const handleSWMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'SYNC_DATA') {
        console.log('App: Received SYNC_DATA message from service worker.');
        handleSync();
      }
    };
    navigator.serviceWorker.addEventListener('message', handleSWMessage);
    if (isOnline) handleSync();
    return () => { navigator.serviceWorker.removeEventListener('message', handleSWMessage); };
  }, [isOnline, handleSync]);

  const activeProfile = useMemo(() => profiles.find(p => p.id === activeProfileId), [profiles, activeProfileId]);
  const getActiveData = useCallback(<T extends { profileId: string }>(data: T[]): T[] => {
    if (!activeProfileId) return [];
    return data.filter(item => item.profileId === activeProfileId);
  }, [activeProfileId]);
  
  const activeRecords = useMemo(() => getActiveData(healthRecords), [healthRecords, getActiveData]);
  const activeDoctors = useMemo(() => getActiveData(doctors), [doctors, getActiveData]);
  const activeMedications = useMemo(() => getActiveData(medications), [medications, getActiveData]);
  const activeSymptoms = useMemo(() => getActiveData(symptomLogs), [symptomLogs, getActiveData]);
  const activeAppointments = useMemo(() => getActiveData(appointments), [appointments, getActiveData]);
  const activeVaccines = useMemo(() => getActiveData(vaccineRecords), [vaccineRecords, getActiveData]);
  const activeMedicationLogs = useMemo(() => getActiveData(medicationLogs), [medicationLogs, getActiveData]);
  const activeGrowthRecords = useMemo(() => getActiveData(growthRecords), [growthRecords, getActiveData]);
  const activeWellbeingLogs = useMemo(() => getActiveData(wellbeingLogs), [wellbeingLogs, getActiveData]);
  const activeFoodLogs = useMemo(() => getActiveData(foodLogs), [foodLogs, getActiveData]);

  useEffect(() => {
    const applyDarkMode = async () => {
        if (isDarkMode) document.documentElement.classList.add('dark');
        else document.documentElement.classList.remove('dark');
        if (isDataLoaded) await dbService.setSetting('isDarkMode', isDarkMode);
    }
    applyDarkMode();
  }, [isDarkMode, isDataLoaded]);

  useEffect(() => {
    reminderTimeoutIds.current.forEach(clearTimeout);
    reminderTimeoutIds.current = [];
    if (Notification.permission === 'granted' && isDataLoaded) {
      const now = new Date();
      getActiveData(medications).filter(m => m.isActive).forEach(med => {
        med.times.forEach(time => {
          const [hours, minutes] = time.split(':').map(Number);
          const reminderTime = new Date();
          reminderTime.setHours(hours, minutes, 0, 0);
          if (reminderTime > now) {
            const timeout = reminderTime.getTime() - now.getTime();
            const timeoutId = window.setTimeout(() => { new Notification(`Hora de tomar seu remédio!`, { body: `${med.name} - ${med.dosage}`, icon: '/icon.svg', vibrate: [200, 100, 200] } as any); }, timeout);
            reminderTimeoutIds.current.push(timeoutId);
          }
        });
      });
    }
     return () => reminderTimeoutIds.current.forEach(clearTimeout);
  }, [medications, isProfileSidebarOpen, getActiveData, isDataLoaded]);

  const dispatchAndPersist = useCallback(async (action: { type: string; payload: any; }) => {
      if (action.type.startsWith('ADD_')) {
          action.payload.googleUserId = LOCAL_USER_ID;
      }
      
      if (!isOnline) {
          await offlineSyncService.queueAction(action);
          await offlineSyncService.registerSync();
          showToast('📡 Você está offline. Suas alterações serão salvas quando a conexão voltar.');
      }

      switch (action.type) {
          case 'ADD_RECORD': await dbService.add('healthRecords', action.payload); setHealthRecords(prev => [action.payload, ...prev]); break;
          case 'UPDATE_RECORD_ANALYSIS': await dbService.put('healthRecords', action.payload); setHealthRecords(prev => prev.map(r => r.id === action.payload.id ? action.payload : r)); break;
          case 'DELETE_RECORD': await dbService.remove('healthRecords', action.payload.id); setHealthRecords(prev => prev.filter(r => r.id !== action.payload.id)); break;
          
          case 'ADD_SYMPTOM': await dbService.add('symptomLogs', action.payload); setSymptomLogs(prev => [action.payload, ...prev]); break;
          case 'ADD_APPOINTMENT': await dbService.add('appointments', action.payload); setAppointments(prev => [action.payload, ...prev]); break;
          
          case 'ADD_VACCINE': await dbService.add('vaccineRecords', action.payload); setVaccineRecords(prev => [action.payload, ...prev]); break;
          case 'DELETE_VACCINE': await dbService.remove('vaccineRecords', action.payload.id); setVaccineRecords(prev => prev.filter(v => v.id !== action.payload.id)); break;

          case 'ADD_DOCTOR': await dbService.add('doctors', action.payload); setDoctors(prev => [...prev, action.payload]); break;
          case 'DELETE_DOCTOR': await dbService.remove('doctors', action.payload.id); setDoctors(prev => prev.filter(d => d.id !== action.payload.id)); break;
          
          case 'ADD_MEDICATION': await dbService.add('medications', action.payload); setMedications(prev => [...prev, action.payload]); break;
          case 'UPDATE_MEDICATION': await dbService.put('medications', action.payload); setMedications(prev => prev.map(m => m.id === action.payload.id ? action.payload : m)); break;
          case 'DELETE_MEDICATION': await dbService.remove('medications', action.payload.id); setMedications(prev => prev.filter(m => m.id !== action.payload.id)); break;
          
          case 'ADD_MEDICATION_LOG': await dbService.put('medicationLogs', action.payload); setMedicationLogs(prev => [...prev.filter(l => l.id !== action.payload.id), action.payload]); break;

          case 'ADD_GROWTH_RECORD': await dbService.add('growthRecords', action.payload); setGrowthRecords(prev => [action.payload, ...prev]); break;
          case 'SAVE_WELLBEING_LOG': await dbService.put('wellbeingLogs', action.payload); setWellbeingLogs(prev => [...prev.filter(l => l.id !== action.payload.id), action.payload]); break;
          
          case 'ADD_FOOD_LOG': await dbService.add('foodLogs', action.payload); setFoodLogs(prev => [action.payload, ...prev]); break;

          case 'SAVE_PROFILE': await dbService.put('profiles', action.payload); setProfiles(prev => prev.map(p => p.id === action.payload.id ? action.payload : p)); break;
          case 'ADD_PROFILE': await dbService.add('profiles', action.payload); setProfiles(prev => [...prev, action.payload]); break;
          case 'DELETE_PROFILE': await dbService.remove('profiles', action.payload.id); setProfiles(prev => prev.filter(p => p.id !== action.payload.id)); break;

          case 'ADD_ANALYSIS_HISTORY': await dbService.add('analysisHistory', action.payload); setAnalysisHistory(prev => [action.payload, ...prev.filter(item => item.recordId !== action.payload.recordId)]); break;
          case 'DELETE_ANALYSIS_HISTORY': await dbService.remove('analysisHistory', action.payload.recordId); setAnalysisHistory(prev => prev.filter(item => item.recordId !== action.payload.recordId)); break;
      }
  }, [isOnline]);

  const handleAddRecord = useCallback((newRecord: Omit<HealthRecord, 'id' | 'profileId'>) => {
    if (!activeProfileId) return;
    const recordWithId: HealthRecord = { ...newRecord, id: new Date().toISOString() + Math.random(), profileId: activeProfileId, dataSource: 'manual' };
    dispatchAndPersist({ type: 'ADD_RECORD', payload: recordWithId });
    setIsFormVisible(false);
  }, [activeProfileId, dispatchAndPersist]);
  
  const handleAddSymptomLog = useCallback((log: Omit<SymptomLog, 'id' | 'profileId'>) => {
    if (!activeProfileId) return;
    const newLog: SymptomLog = { ...log, id: new Date().toISOString(), profileId: activeProfileId };
    dispatchAndPersist({ type: 'ADD_SYMPTOM', payload: newLog });
    setSymptomModalOpen(false);
  }, [activeProfileId, dispatchAndPersist]);
  
  const handleAddAppointment = useCallback((appointment: Omit<Appointment, 'id' | 'profileId'>) => {
    if (!activeProfileId) return;
    const newAppt: Appointment = { ...appointment, id: new Date().toISOString(), profileId: activeProfileId };
    dispatchAndPersist({ type: 'ADD_APPOINTMENT', payload: newAppt });
    setAppointmentModalOpen(false);
  }, [activeProfileId, dispatchAndPersist]);

  const handleAddVaccine = useCallback((vaccine: Omit<VaccineRecord, 'id' | 'profileId'>) => {
    if (!activeProfileId) return;
    const newVaccine: VaccineRecord = { ...vaccine, id: new Date().toISOString(), profileId: activeProfileId };
    dispatchAndPersist({ type: 'ADD_VACCINE', payload: newVaccine });
    setIsVaccineModalOpen(false);
  }, [activeProfileId, dispatchAndPersist]);

  const handleDeleteVaccine = useCallback((id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este registro de vacina?')) {
        dispatchAndPersist({ type: 'DELETE_VACCINE', payload: { id } });
    }
  }, [dispatchAndPersist]);

  const handleLogMedication = useCallback((medication: Medication, scheduledTime: string, status: MedicationLogStatus) => {
      if (!activeProfileId) return;
      const today = new Date().toISOString().split('T')[0];
      const log: MedicationLog = {
          id: `${medication.id}-${today}-${scheduledTime}`,
          profileId: activeProfileId,
          medicationId: medication.id,
          medicationName: medication.name,
          status,
          timestamp: new Date().toISOString(),
          scheduledDate: today,
          scheduledTime,
      };
      dispatchAndPersist({ type: 'ADD_MEDICATION_LOG', payload: log });
  }, [activeProfileId, dispatchAndPersist]);
  
  const handleAddGrowthRecord = useCallback((record: Omit<GrowthRecord, 'id' | 'profileId'>) => {
    if (!activeProfileId) return;
    const newRecord: GrowthRecord = { ...record, id: new Date().toISOString(), profileId: activeProfileId };
    dispatchAndPersist({ type: 'ADD_GROWTH_RECORD', payload: newRecord });
    setIsGrowthModalOpen(false);
  }, [activeProfileId, dispatchAndPersist]);

  const handleSaveWellbeingLog = useCallback((log: WellbeingLog) => {
      if (!activeProfileId) return;
      const logWithProfile = { ...log, profileId: activeProfileId, googleUserId: LOCAL_USER_ID };
      dispatchAndPersist({ type: 'SAVE_WELLBEING_LOG', payload: logWithProfile });
  }, [activeProfileId, dispatchAndPersist]);

  const handleAddFoodLog = useCallback((log: Omit<FoodLog, 'id' | 'profileId' | 'googleUserId'>) => {
    if (!activeProfileId) return;
    const newLog: FoodLog = { ...log, id: new Date().toISOString(), profileId: activeProfileId };
    dispatchAndPersist({ type: 'ADD_FOOD_LOG', payload: newLog });
    setIsFoodLogModalOpen(false);
  }, [activeProfileId, dispatchAndPersist]);


  const handleAnalyzeRecord = useCallback(async (id: string) => {
    if (!isOnline) return showToast('A análise com IA requer conexão com a internet.');
    const recordToAnalyze = healthRecords.find(r => r.id === id);
    if (!recordToAnalyze || !recordToAnalyze.files || recordToAnalyze.files.length === 0) return;
    
    setHealthRecords(prev => prev.map(r => r.id === id ? { ...r, isAnalyzing: true } : r));
    try {
      const firstFile = recordToAnalyze.files[0];
      const { summary, results } = await analyzeExamFile(firstFile.base64, firstFile.type);
      const updatedRecord = { ...recordToAnalyze, analysis: summary, structuredAnalysis: results, isAnalyzing: false };
      dispatchAndPersist({ type: 'UPDATE_RECORD_ANALYSIS', payload: updatedRecord });
      const newHistoryItem: AnalysisHistoryItem = { recordId: id, recordTitle: recordToAnalyze.title, analysisDate: new Date().toISOString() };
      dispatchAndPersist({ type: 'ADD_ANALYSIS_HISTORY', payload: newHistoryItem });
    } catch (error) {
      console.error("Error analyzing record:", error);
      const updatedRecord = { ...recordToAnalyze, isAnalyzing: false, analysis: "Ocorreu um erro ao analisar o arquivo." };
      dispatchAndPersist({ type: 'UPDATE_RECORD_ANALYSIS', payload: updatedRecord });
    }
  }, [healthRecords, isOnline, dispatchAndPersist]);

  const handleDeleteRecord = useCallback(async (id: string) => {
    await dispatchAndPersist({ type: 'DELETE_RECORD', payload: { id }});
    await dispatchAndPersist({ type: 'DELETE_ANALYSIS_HISTORY', payload: { recordId: id }});
    setSelectedRecordIds(prev => { const newSet = new Set(prev); newSet.delete(id); return newSet; });
  }, [dispatchAndPersist]);
  
  const handleSaveProfile = useCallback((updatedProfile: UserProfile) => {
    dispatchAndPersist({ type: 'SAVE_PROFILE', payload: updatedProfile });
    setProfileSidebarOpen(false);
  }, [dispatchAndPersist]);
  
  const handleAddProfile = useCallback(async (newProfile: Omit<UserProfile, 'id'>) => {
    const profileWithId = { ...newProfile, id: new Date().toISOString() };
    await dispatchAndPersist({ type: 'ADD_PROFILE', payload: profileWithId });
    setActiveProfileId(profileWithId.id);
    await dbService.setSetting('activeProfileId', profileWithId.id);
  }, [dispatchAndPersist]);
  
  const handleDeleteProfile = useCallback(async (id: string) => {
    if (profiles.length <= 1) { showToast("Não é possível excluir o único perfil."); return; }
    if (window.confirm("Tem certeza que deseja excluir este perfil e todos os seus dados?")) {
      await dispatchAndPersist({ type: 'DELETE_PROFILE', payload: { id }});
      
      const toDelete = [
        { state: healthRecords, setState: setHealthRecords, store: 'healthRecords' },
        { state: doctors, setState: setDoctors, store: 'doctors' },
        { state: medications, setState: setMedications, store: 'medications' },
        { state: symptomLogs, setState: setSymptomLogs, store: 'symptomLogs' },
        { state: appointments, setState: setAppointments, store: 'appointments' },
        { state: vaccineRecords, setState: setVaccineRecords, store: 'vaccineRecords' },
        { state: growthRecords, setState: setGrowthRecords, store: 'growthRecords' },
        { state: wellbeingLogs, setState: setWellbeingLogs, store: 'wellbeingLogs' },
        { state: foodLogs, setState: setFoodLogs, store: 'foodLogs' },
      ];

      for (const item of toDelete) {
        const related = item.state.filter(r => r.profileId === id);
        await Promise.all(related.map(r => dbService.remove(item.store, r.id)));
        item.setState((prev: any[]) => prev.filter(r => r.profileId !== id));
      }
      
      if (activeProfileId === id) {
          const nextProfile = profiles.find(p => p.id !== id);
          const nextProfileId = nextProfile ? nextProfile.id : null;
          setActiveProfileId(nextProfileId);
          if (nextProfileId) await dbService.setSetting('activeProfileId', nextProfileId);
      }
    }
  }, [dispatchAndPersist, profiles, activeProfileId, healthRecords, doctors, medications, symptomLogs, appointments, vaccineRecords, growthRecords, wellbeingLogs, foodLogs]);

  const handleSwitchProfile = async (id: string) => { setActiveProfileId(id); await dbService.setSetting('activeProfileId', id); setSelectedRecordIds(new Set()); };
  const handleAddDoctor = useCallback((doctor: Omit<Doctor, 'id' | 'profileId'>) => { if (!activeProfileId) return; const newDoctor = { ...doctor, id: new Date().toISOString(), profileId: activeProfileId }; dispatchAndPersist({ type: 'ADD_DOCTOR', payload: newDoctor }); }, [activeProfileId, dispatchAndPersist]);
  const handleDeleteDoctor = useCallback((id: string) => dispatchAndPersist({ type: 'DELETE_DOCTOR', payload: { id }}), [dispatchAndPersist]);
  const handleAddMedication = useCallback((medication: Omit<Medication, 'id'|'profileId'>) => { if (!activeProfileId) return; const newMed = { ...medication, id: new Date().toISOString(), profileId: activeProfileId }; dispatchAndPersist({ type: 'ADD_MEDICATION', payload: newMed }); }, [activeProfileId, dispatchAndPersist]);
  const handleUpdateMedication = useCallback((updatedMed: Medication) => dispatchAndPersist({ type: 'UPDATE_MEDICATION', payload: updatedMed }), [dispatchAndPersist]);
  const handleDeleteMedication = useCallback((id: string) => dispatchAndPersist({ type: 'DELETE_MEDICATION', payload: { id }}), [dispatchAndPersist]);
  
  const handleGoToRecord = useCallback((recordId: string) => { setProfileSidebarOpen(false); setTimeout(() => { const element = document.getElementById(`record-${recordId}`); if (element) { element.scrollIntoView({ behavior: 'smooth', block: 'center' }); element.classList.add('highlight-record'); setTimeout(() => element.classList.remove('highlight-record'), 2500); } }, 300); }, []);
  const handleToggleRecordSelection = useCallback((id: string) => setSelectedRecordIds(prev => { const newSet = new Set(prev); if (newSet.has(id)) newSet.delete(id); else newSet.add(id); return newSet; }), []);

  const handleNetworkRequiredAction = async <T,>(action: () => Promise<T>, featureName: string): Promise<T | string> => {
    if (!isOnline) { showToast(`${featureName} requer uma conexão com a internet.`); return `Recurso indisponível offline: ${featureName}`; }
    return await action();
  };
  const handleGenerateComparison = useCallback(async (recordsToCompare: HealthRecord[]) => handleNetworkRequiredAction(() => analyzeComparison(recordsToCompare), 'Comparação de IA'), [isOnline]);
  const handleGenerateTrends = useCallback(async () => handleNetworkRequiredAction(() => analyzeTrends(activeProfile!, activeRecords, activeSymptoms, activeAppointments), 'Análise de Tendências IA'), [activeProfile, activeRecords, activeSymptoms, activeAppointments, isOnline]);
  const handlePrepareForConsultation = useCallback(async (appointment: Appointment) => handleNetworkRequiredAction(() => prepareForConsultation(appointment, activeProfile!, activeRecords, activeSymptoms, activeMedications, activeDoctors), 'Preparação para Consulta IA'), [activeProfile, activeRecords, activeSymptoms, activeMedications, activeDoctors, isOnline]);
  const handleAnalyzeAdherence = useCallback(async () => handleNetworkRequiredAction(() => analyzeMedicationAdherence(activeMedications, activeMedicationLogs), 'Análise de Adesão IA'), [activeMedications, activeMedicationLogs, isOnline]);
  const handleAnalyzeGrowth = useCallback(async () => handleNetworkRequiredAction(() => analyzeGrowth(activeProfile!, activeGrowthRecords), 'Análise de Crescimento IA'), [activeProfile, activeGrowthRecords, isOnline]);
  const handleAnalyzeWellbeing = useCallback(async () => handleNetworkRequiredAction(() => analyzeWellbeing(activeProfile!, activeWellbeingLogs), 'Análise de Bem-Estar IA'), [activeProfile, activeWellbeingLogs, isOnline]);
  const handleAnalyzeMetricTrend = useCallback(async (metricName: string, dataPoints: { date: string; value: string }[]) => handleNetworkRequiredAction(() => analyzeMetricTrend(activeProfile!, metricName, dataPoints), 'Análise de Métrica IA'), [activeProfile, isOnline]);
  const handleAnalyzeFood = useCallback(async (base64: string, mimeType: string) => handleNetworkRequiredAction(() => analyzeFoodImage(base64, mimeType), 'Análise Nutricional IA'), [isOnline]);

  const handleSendMessage = useCallback(async (message: string) => {
    setChatMessages(prev => [...prev, { role: 'user', content: message }]);
    setIsChatSending(true);
    try { const response = await handleNetworkRequiredAction(() => sendMessageToChat(message), 'Chat com IA'); if (typeof response === 'string' && !response.startsWith('Recurso indisponível')) setChatMessages(prev => [...prev, { role: 'model', content: response}]); else setChatMessages(prev => [...prev, { role: 'error', content: 'O chat com IA está indisponível offline.' }]); }
    catch (error) { const errorMessage = error instanceof Error ? error.message : "Ocorreu um erro desconhecido."; setChatMessages(prev => [...prev, { role: 'error', content: `Desculpe, não consegui processar sua pergunta. ${errorMessage}` }]); }
    finally { setIsChatSending(false); }
  }, [isOnline]);

  const handleQuickAdd = useCallback(async (text: string) => {
    const result = await handleNetworkRequiredAction(() => parseQuickAddText(text), 'Adicionar Inteligente com IA');
    if (typeof result === 'string') return; // Error or offline message was shown

    if (!result || !result.intent || result.intent === 'UNKNOWN') {
      showToast("Não consegui entender o seu pedido. Por favor, tente ser mais específico.");
      return;
    }
    
    setModalInitialData(result.data);
    switch (result.intent) {
      case 'ADD_SYMPTOM':
        setSymptomModalOpen(true);
        break;
      case 'ADD_APPOINTMENT':
        setAppointmentModalOpen(true);
        break;
      case 'ADD_RECORD':
        setIsFormVisible(true);
        break;
      default:
        setModalInitialData(null);
        showToast("Não consegui identificar o tipo de registro. Por favor, use os botões específicos.");
    }
  }, [isOnline]);

  const handleOpenChat = useCallback(() => {
    if (!activeProfile) return;
    setIsChatOpen(true);
    setChatMessages([{ role: 'model', content: `Olá! Sou seu assistente de saúde IA. 😊\n\nEu posso ajudar a responder perguntas sobre o histórico de saúde de ${activeProfile.name}. O que você gostaria de saber?` }]);
    if (isOnline) startChatSession(activeProfile, activeRecords);
  }, [activeProfile, activeRecords, isOnline]);

  const handleOpenPrepModal = useCallback((appointmentId?: string) => { setSelectedAppointmentForPrep(appointmentId); setIsPrepModalOpen(true); }, []);
  const selectedRecords = useMemo(() => activeRecords.filter(r => selectedRecordIds.has(r.id)), [activeRecords, selectedRecordIds]);

  const handleInstallClick = async () => {
    if (!installPromptEvent) return;
    await installPromptEvent.prompt();
    const { outcome } = await installPromptEvent.userChoice;
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    } else {
      console.log('User dismissed the install prompt');
    }
    setInstallPromptEvent(null);
  };
  
  const handleOpenMetricHistoryModal = (metric: string) => {
    setSelectedMetric(metric);
    setIsMetricHistoryModalOpen(true);
  };

  const handleExportPDF = () => {
    if (!activeProfile) return;
    const reportWindow = window.open('', '_blank');
    if (reportWindow) {
      reportWindow.document.write('<html><head><title>Relatório de Saúde</title></head><body><div id="print-root"></div></body></html>');
      reportWindow.document.close();
      const printRoot = reportWindow.document.getElementById('print-root');
      if (printRoot) {
        // This is a temporary workaround. Proper PDF export in a real app would use a library
        // that handles styles correctly. We'll use a simple rendering for now.
        const root = document.createElement('div');
        root.innerHTML = '<h1>Relatório em Manutenção</h1><p>A funcionalidade de exportação para PDF está sendo aprimorada.</p>';
        printRoot.appendChild(root);
        
        setTimeout(() => {
          reportWindow.print();
          reportWindow.close();
        }, 500);
      }
    }
  };

  const filteredRecords = useMemo(() => {
    const query = searchQuery.toLowerCase();
    
    const filtered = activeRecords
        .filter(record => {
            const doctorFilterMatch = !filterDoctorId || record.doctorId === filterDoctorId;
            if (!doctorFilterMatch) return false;

            if (!searchQuery) return true;
            
            const recordDoctor = activeDoctors.find(d => d.id === record.doctorId);

            return (
                record.title.toLowerCase().includes(query) ||
                record.description.toLowerCase().includes(query) ||
                (record.tags && record.tags.some(t => t.toLowerCase().includes(query))) ||
                (recordDoctor && recordDoctor.name.toLowerCase().includes(query))
            );
        });
    
    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [activeRecords, searchQuery, filterDoctorId, activeDoctors]);


  if (!isDataLoaded || !activeProfile) {
      return (
          <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-900">
              <div className="flex items-center space-x-3 text-slate-600 dark:text-slate-300">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600 animate-spin" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                  </svg>
                  <span className="text-lg font-semibold">Carregando seus dados...</span>
              </div>
          </div>
      );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 dark:bg-slate-900 dark:text-slate-200">
      <Header 
        onProfileClick={() => setProfileSidebarOpen(true)}
        profiles={profiles}
        activeProfile={activeProfile}
        onSwitchProfile={handleSwitchProfile}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(prev => !prev)}
        isOnline={isOnline}
      />

      {isFormVisible && <NewRecordForm onAddRecord={handleAddRecord} onClose={() => { setIsFormVisible(false); setModalInitialData(null); }} doctors={activeDoctors} initialData={modalInitialData}/>}
      {isSymptomModalOpen && <SymptomLogModal onAddLog={handleAddSymptomLog} onClose={() => { setSymptomModalOpen(false); setModalInitialData(null); }} initialData={modalInitialData}/>}
      {isAppointmentModalOpen && <AppointmentModal onAddAppointment={handleAddAppointment} onClose={() => { setAppointmentModalOpen(false); setModalInitialData(null); }} doctors={activeDoctors} initialData={modalInitialData}/>}
      {isVaccineModalOpen && <VaccineModal onAddVaccine={handleAddVaccine} onClose={() => setIsVaccineModalOpen(false)} />}
      {isGrowthModalOpen && <GrowthRecordModal onAddRecord={handleAddGrowthRecord} onClose={() => setIsGrowthModalOpen(false)} profile={activeProfile} />}
      {isWellbeingModalOpen && <WellbeingLogModal isOpen={isWellbeingModalOpen} onClose={() => setIsWellbeingModalOpen(false)} logs={activeWellbeingLogs} profile={activeProfile} onSave={handleSaveWellbeingLog} onAnalyze={handleAnalyzeWellbeing} isOnline={isOnline} />}
      {isFoodLogModalOpen && <FoodLogModal isOpen={isFoodLogModalOpen} onClose={() => setIsFoodLogModalOpen(false)} onAddLog={handleAddFoodLog} onAnalyze={handleAnalyzeFood} isOnline={isOnline} />}
      {isGrowthChartOpen && <GrowthChartDetailModal isOpen={isGrowthChartOpen} onClose={() => setIsGrowthChartOpen(false)} records={activeGrowthRecords} profile={activeProfile} onAnalyze={handleAnalyzeGrowth} isOnline={isOnline} />}
      {isComparisonModalOpen && <ComparisonModal isOpen={isComparisonModalOpen} onClose={() => setComparisonModalOpen(false)} records={selectedRecords} onGenerateAnalysis={handleGenerateComparison} />}
      {isMetricHistoryModalOpen && selectedMetric && <MetricHistoryModal isOpen={isMetricHistoryModalOpen} onClose={() => setIsMetricHistoryModalOpen(false)} metricName={selectedMetric} records={activeRecords} onAnalyze={handleAnalyzeMetricTrend} />}
      {isHealthReportModalOpen && <HealthReportModal isOpen={isHealthReportModalOpen} onClose={() => setIsHealthReportModalOpen(false)} onGenerate={handleGenerateTrends} />}


      {isPrepModalOpen && activeProfile && <ConsultationPrepModal 
          isOpen={isPrepModalOpen} onClose={() => setIsPrepModalOpen(false)} appointments={activeAppointments}
          onGenerateSummary={handlePrepareForConsultation} initialAppointmentId={selectedAppointmentForPrep}
      />}

      {activeProfile && <ProfileSidebar
        profile={activeProfile} isOpen={isProfileSidebarOpen} onClose={() => setProfileSidebarOpen(false)} onSave={handleSaveProfile}
        allProfiles={profiles} activeProfileId={activeProfileId}
        onAddProfile={handleAddProfile} onDeleteProfile={handleDeleteProfile} analysisHistory={analysisHistory} onGoToRecord={handleGoToRecord}
        doctors={activeDoctors} onAddDoctor={handleAddDoctor} onDeleteDoctor={handleDeleteDoctor}
        medications={activeMedications} onAddMedication={handleAddMedication} onUpdateMedication={handleUpdateMedication} onDeleteMedication={handleDeleteMedication}
        vaccines={activeVaccines} onDeleteVaccine={handleDeleteVaccine}
        allRecords={activeRecords} isOnline={isOnline}
        onShowToast={showToast}
        medicationLogs={activeMedicationLogs}
        onAnalyzeAdherence={handleAnalyzeAdherence}
        onExportPDF={handleExportPDF}
      />}
      
      <main className="container mx-auto p-4 md:p-8">
        <Dashboard 
          activeProfile={activeProfile}
          onProfileClick={() => setProfileSidebarOpen(true)}
          onOpenHealthReport={() => setIsHealthReportModalOpen(true)} 
          onOpenPrepModal={handleOpenPrepModal} appointments={activeAppointments}
          medications={activeMedications} records={activeRecords} symptoms={activeSymptoms} isOnline={isOnline}
          onQuickAdd={handleQuickAdd} medicationLogs={activeMedicationLogs} onLogMedication={handleLogMedication}
          growthRecords={activeGrowthRecords} onOpenGrowthChart={() => setIsGrowthChartOpen(true)}
          wellbeingLogs={activeWellbeingLogs} onSaveWellbeingLog={handleSaveWellbeingLog} onOpenWellbeingLog={() => setIsWellbeingModalOpen(true)}
          onOpenMetricHistory={handleOpenMetricHistoryModal}
        />

        <div className="mt-12">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-6">Linha do Tempo da Saúde</h2>
            
             <div className="mb-8 p-4 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative">
                    <label htmlFor="search" className="sr-only">Buscar registros</label>
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"> <SearchIcon className="h-5 w-5 text-slate-400" /> </div>
                    <input type="text" id="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="block w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 pl-10 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" placeholder="Buscar por título, tag, médico..." />
                  </div>
                  <div>
                    <label htmlFor="doctor-filter" className="sr-only">Filtrar por médico</label>
                    <select id="doctor-filter" value={filterDoctorId} onChange={(e) => setFilterDoctorId(e.target.value)} className="block w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
                      <option value="">Todos os Médicos</option>
                      {activeDoctors.map(doc => (<option key={doc.id} value={doc.id}>{doc.name}</option>))}
                    </select>
                  </div>
                </div>
            </div>
            
            <HealthTimeline 
                records={activeRecords}
                appointments={activeAppointments}
                symptoms={activeSymptoms}
                medications={activeMedications}
                foodLogs={activeFoodLogs}
                doctors={activeDoctors}
                searchQuery={searchQuery}
                filterDoctorId={filterDoctorId}
            />

            <div className="mt-8 space-y-6">
                 {filteredRecords.length > 0 ? (
                    filteredRecords.map(record => (
                        <HealthRecordCard 
                            key={record.id}
                            record={record}
                            doctor={activeDoctors.find(d => d.id === record.doctorId)}
                            onAnalyze={handleAnalyzeRecord}
                            onDelete={handleDeleteRecord}
                            isSelected={selectedRecordIds.has(record.id)}
                            onSelect={handleToggleRecordSelection}
                            isSelectable={!!record.structuredAnalysis && record.structuredAnalysis.length > 0}
                            isOnline={isOnline}
                        />
                    ))
                 ) : (
                    <div className="text-center py-10 px-6 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
                        <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-200">Nenhum Registro Encontrado</h3>
                        <p className="mt-2 text-slate-500 dark:text-slate-400">
                            {searchQuery || filterDoctorId ? 'Tente ajustar sua busca ou filtros.' : 'Adicione um novo registro de saúde para começar.'}
                        </p>
                    </div>
                 )}
             </div>
        </div>
      </main>
      
       <div className="fixed bottom-6 right-6 md:bottom-8 md:right-8 z-30 flex flex-col items-end space-y-4">
          {selectedRecordIds.size >= 2 && ( 
            <button onClick={() => setComparisonModalOpen(true)} className="relative flex items-center justify-center w-16 h-16 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 transition-all transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2" aria-label="Comparar registros" title="Comparar Registros">
              <CompareIcon className="w-8 h-8" />
              <span className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-800 text-xs font-bold">{selectedRecordIds.size}</span> 
            </button> 
          )}
          <button onClick={handleOpenChat} className="flex items-center justify-center w-16 h-16 bg-purple-600 text-white rounded-full shadow-lg hover:bg-purple-700 transition-all transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2" aria-label="Abrir assistente IA" title="Assistente de Saúde IA"> <ChatAssistantIcon className="w-8 h-8" /> </button>
          
          <div className="flex flex-col-reverse items-end gap-4">
              <button 
                onClick={() => setIsFabMenuOpen(prev => !prev)} 
                className="flex items-center justify-center w-16 h-16 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-all transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                aria-haspopup="true"
                aria-expanded={isFabMenuOpen}
                aria-label="Adicionar novo item"
              >
                <PlusIcon className={`w-8 h-8 transition-transform duration-300 ${isFabMenuOpen ? 'rotate-45' : ''}`} />
              </button>
              
              {isFabMenuOpen && (
                 <div className="flex flex-col items-end gap-4">
                    <button onClick={() => { handleOpenPrepModal(); setIsFabMenuOpen(false); }} className="flex items-center gap-3 pl-4 pr-3 py-2 bg-white dark:bg-slate-700 rounded-full shadow-md hover:bg-slate-100 dark:hover:bg-slate-600" title="Preparar para Consulta">
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Preparar Consulta</span>
                        <FileTextIcon className="w-6 h-6 text-indigo-600"/>
                    </button>
                    <button onClick={() => { handleExportPDF(); setIsFabMenuOpen(false); }} className="flex items-center gap-3 pl-4 pr-3 py-2 bg-white dark:bg-slate-700 rounded-full shadow-md hover:bg-slate-100 dark:hover:bg-slate-600" title="Exportar Relatório">
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Exportar Relatório</span>
                        <ExportIcon className="w-6 h-6 text-slate-600 dark:text-slate-300"/>
                    </button>
                    {activeProfile.profileType === ProfileType.Human && (
                      <button onClick={() => { setIsFoodLogModalOpen(true); setIsFabMenuOpen(false); }} className="flex items-center gap-3 pl-4 pr-3 py-2 bg-white dark:bg-slate-700 rounded-full shadow-md hover:bg-slate-100 dark:hover:bg-slate-600" title="Registrar Refeição">
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Registrar Refeição</span>
                        <ForkKnifeIcon className="w-6 h-6 text-orange-600"/>
                    </button>
                    )}
                    <button onClick={() => { setIsWellbeingModalOpen(true); setIsFabMenuOpen(false); }} className="flex items-center gap-3 pl-4 pr-3 py-2 bg-white dark:bg-slate-700 rounded-full shadow-md hover:bg-slate-100 dark:hover:bg-slate-600" title="Diário de Bem-Estar">
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Diário</span>
                        <BookOpenIcon className="w-6 h-6 text-teal-600"/>
                    </button>
                    <button onClick={() => { setIsGrowthModalOpen(true); setIsFabMenuOpen(false); }} className="flex items-center gap-3 pl-4 pr-3 py-2 bg-white dark:bg-slate-700 rounded-full shadow-md hover:bg-slate-100 dark:hover:bg-slate-600" title="Registrar Crescimento">
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Crescimento</span>
                        <RulerIcon className="w-6 h-6 text-yellow-600"/>
                    </button>
                    <button onClick={() => { setIsVaccineModalOpen(true); setIsFabMenuOpen(false); }} className="flex items-center gap-3 pl-4 pr-3 py-2 bg-white dark:bg-slate-700 rounded-full shadow-md hover:bg-slate-100 dark:hover:bg-slate-600" title="Adicionar Vacina">
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Vacina</span>
                        <VaccineIcon className="w-6 h-6 text-cyan-600"/>
                    </button>
                    <button onClick={() => { setAppointmentModalOpen(true); setIsFabMenuOpen(false); }} className="flex items-center gap-3 pl-4 pr-3 py-2 bg-white dark:bg-slate-700 rounded-full shadow-md hover:bg-slate-100 dark:hover:bg-slate-600" title="Adicionar Consulta">
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Consulta</span>
                        <CalendarIcon className="w-6 h-6 text-red-600"/>
                    </button>
                    <button onClick={() => { setSymptomModalOpen(true); setIsFabMenuOpen(false); }} className="flex items-center gap-3 pl-4 pr-3 py-2 bg-white dark:bg-slate-700 rounded-full shadow-md hover:bg-slate-100 dark:hover:bg-slate-600" title="Registrar Sintoma">
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Sintoma</span>
                        <SymptomsIcon className="w-6 h-6 text-purple-600"/>
                    </button>
                    <button onClick={() => { setIsFormVisible(true); setIsFabMenuOpen(false); }} className="flex items-center gap-3 pl-4 pr-3 py-2 bg-white dark:bg-slate-700 rounded-full shadow-md hover:bg-slate-100 dark:hover:bg-slate-600" title="Adicionar Registro">
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Registro</span>
                        <PlusIcon className="w-6 h-6 text-blue-600"/>
                    </button>
                 </div>
              )}
            </div>
       </div>

      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white px-6 py-3 rounded-full shadow-lg z-50 animate-slide-up">
            {toastMessage}
        </div>
      )}
      {installPromptEvent && (
        <div className="fixed bottom-0 left-0 right-0 bg-blue-600 text-white p-4 flex items-center justify-between shadow-lg animate-slide-up z-50">
            <p className="font-semibold">Instale o app para uma melhor experiência!</p>
            <div className="flex items-center gap-4">
                <button onClick={handleInstallClick} className="flex items-center gap-2 bg-white text-blue-700 font-bold py-2 px-4 rounded-md hover:bg-blue-100">
                    <InstallIcon className="w-5 h-5" /> Instalar
                </button>
                <button onClick={() => setInstallPromptEvent(null)} className="p-2 rounded-full hover:bg-blue-700">
                    <CloseIcon className="w-5 h-5"/>
                </button>
            </div>
        </div>
      )}

      {isChatOpen && (
        <ChatAssistantModal 
            isOpen={isChatOpen}
            onClose={() => setIsChatOpen(false)}
            messages={chatMessages}
            onSendMessage={handleSendMessage}
            isSending={isChatSending}
        />
      )}
    </div>
  );
}

export default App;