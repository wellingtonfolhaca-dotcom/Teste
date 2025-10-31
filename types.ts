export enum ProfileType {
  Human = 'Humano',
  Pet = 'Pet',
}

export interface UserProfile {
  id: string;
  googleUserId?: string; // Added for Google Sign-In
  name: string;
  profileType: ProfileType;
  // Human fields
  age: string;
  sex: string;
  height: string;
  bloodType: string;
  lastPeriodDate?: string; // New: For menstrual cycle tracking
  cycleLength?: number;     // New: For menstrual cycle tracking
  // Pet fields
  species: string;
  breed: string;
  dateOfBirth: string;
  weight: string;
  lastFleaTreatment?: string; // New: For pet parasite control
  fleaTreatmentFrequency?: number; // New: In months
  lastWormTreatment?: string; // New: For pet parasite control
  wormTreatmentFrequency?: number; // New: In months
  // Common fields
  allergies: string;
  continuousMedication: string;
}

export interface FileInfo {
  name: string;
  type: string;
  base64: string;
  previewUrl: string;
}

export interface RecordResult {
  key: string;
  value: string;
}

export interface Doctor {
  id: string;
  googleUserId?: string; // Added for Google Sign-In
  profileId: string;
  name: string;
  specialty: string;
}

export interface HealthRecord {
  id: string;
  googleUserId?: string; // Added for Google Sign-In
  profileId: string;
  title: string;
  date: string;
  description: string;
  files: FileInfo[];
  tags?: string[]; // Added for categorization
  doctorId?: string;
  analysis?: string;
  structuredAnalysis?: RecordResult[];
  isAnalyzing?: boolean;
  dataSource?: 'manual' | 'google-fit';
  reminderDate?: string;
}

export interface AnalysisHistoryItem {
  recordId: string;
  googleUserId?: string; // Added for Google Sign-In
  recordTitle: string;
  analysisDate: string;
}

export interface ChatMessage {
  role: 'user' | 'model' | 'error';
  content: string;
}

export interface Medication {
  id: string;
  googleUserId?: string; // Added for Google Sign-In
  profileId: string;
  name: string;
  dosage: string;
  frequency: string;
  times: string[];
  isActive: boolean;
}

// New type for Symptom Logging
export interface Symptom {
  name: string;
  intensity: number; // e.g., 1 to 5
}

export interface SymptomLog {
  id: string;
  googleUserId?: string; // Added for Google Sign-In
  profileId: string;
  date: string;
  symptoms: Symptom[];
  notes?: string;
}

// New type for Appointments
export interface Appointment {
  id: string;
  googleUserId?: string; // Added for Google Sign-In
  profileId: string;
  title: string;
  doctorId?: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  notes?: string;
}

export interface VaccineRecord {
  id: string;
  googleUserId?: string; // Added for Google Sign-In
  profileId: string;
  vaccineName: string;
  date: string;
  batchNumber: string;
}

export interface QuickAddData {
  title?: string;
  date?: string;
  notes?: string;
  time?: string;
  symptoms?: Symptom[];
}

export enum MedicationLogStatus {
  Taken = 'TAKEN',
  Skipped = 'SKIPPED',
}

export interface MedicationLog {
  id: string; // Composite key: `${medicationId}-${scheduledDate}-${scheduledTime}`
  googleUserId?: string;
  profileId: string;
  medicationId: string;
  medicationName: string;
  status: MedicationLogStatus;
  timestamp: string; // ISO string of when it was logged
  scheduledTime: string; // HH:MM
  scheduledDate: string; // YYYY-MM-DD
}

// New type for Growth Tracking
export interface GrowthRecord {
  id: string;
  googleUserId?: string;
  profileId: string;
  date: string;
  weight?: number; // in kg
  height?: number; // in cm
  headCircumference?: number; // in cm, for babies
}

// New types for Wellbeing Journal
export enum Mood {
  VerySad = 1,
  Sad = 2,
  Neutral = 3,
  Happy = 4,
  VeryHappy = 5,
}

export interface WellbeingLog {
  id: string; // YYYY-MM-DD
  googleUserId?: string;
  profileId: string;
  date: string; // YYYY-MM-DD
  mood?: Mood;
  stressLevel?: number; // 1-5
  sleepHours?: number;
  journalEntry?: string;
}

// New types for Food Logging
export interface NutritionalInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  ingredients: string[];
}

export interface FoodLog {
  id: string;
  googleUserId?: string;
  profileId: string;
  date: string;
  mealType: 'Café da Manhã' | 'Almoço' | 'Jantar' | 'Lanche';
  photo: FileInfo;
  notes?: string;
  analysis?: NutritionalInfo;
}