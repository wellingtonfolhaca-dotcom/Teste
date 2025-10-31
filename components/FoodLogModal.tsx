import React, { useState, useCallback } from 'react';
import { FoodLog, FileInfo, NutritionalInfo } from '../types';
import { fileToBase64 } from '../utils/fileUtils';
import CloseIcon from './icons/CloseIcon';
import CameraIcon from './icons/CameraIcon';
import UploadIcon from './icons/UploadIcon';
import CameraScanner from './CameraScanner';
import AnalyzeIcon from './icons/AnalyzeIcon';

type MealType = 'Café da Manhã' | 'Almoço' | 'Jantar' | 'Lanche';

interface FoodLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddLog: (log: Omit<FoodLog, 'id' | 'profileId' | 'googleUserId'>) => void;
  onAnalyze: (base64: string, mimeType: string) => Promise<NutritionalInfo | string>;
  isOnline: boolean;
}

const FoodLogModal: React.FC<FoodLogModalProps> = ({ isOpen, onClose, onAddLog, onAnalyze, isOnline }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [mealType, setMealType] = useState<MealType>('Almoço');
  const [photo, setPhoto] = useState<FileInfo | null>(null);
  const [notes, setNotes] = useState('');
  const [analysis, setAnalysis] = useState<NutritionalInfo | null>(null);
  
  const [error, setError] = useState('');
  const [isScannerOpen, setScannerOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const resetState = () => {
    setDate(new Date().toISOString().split('T')[0]);
    setMealType('Almoço');
    setPhoto(null);
    setNotes('');
    setAnalysis(null);
    setError('');
    setIsAnalyzing(false);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleFileSelect = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      setError('A imagem não pode exceder 5MB.');
      return;
    }
    setError('');
    const base64 = await fileToBase64(file);
    const previewUrl = URL.createObjectURL(file);
    setPhoto({ name: file.name, type: file.type, base64, previewUrl });
    setAnalysis(null); // Reset analysis if photo changes
  };
  
  const handleCapture = (imageDataUrl: string) => {
    fetch(imageDataUrl)
      .then(res => res.blob())
      .then(blob => {
        const file = new File([blob], `scan-${new Date().toISOString()}.jpg`, { type: 'image/jpeg' });
        handleFileSelect(file);
      });
    setScannerOpen(false);
  };

  const handleAnalyzeClick = async () => {
    if (!photo || !isOnline) return;
    setIsAnalyzing(true);
    setAnalysis(null);
    setError('');
    try {
      const result = await onAnalyze(photo.base64, photo.type);
      if (typeof result === 'string') {
          setError(result);
      } else {
          setAnalysis(result);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ocorreu um erro desconhecido.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photo) {
      setError('Por favor, adicione uma foto da sua refeição.');
      return;
    }
    onAddLog({ date, mealType, photo, notes, analysis: analysis || undefined });
    handleClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {isScannerOpen && <CameraScanner onCapture={handleCapture} onClose={() => setScannerOpen(false)} />}
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 no-print">
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
          <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Registrar Refeição</h2>
            <button onClick={handleClose}><CloseIcon className="w-6 h-6 text-slate-500"/></button>
          </header>
          
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-6">
            {error && <p className="text-red-500 bg-red-100 dark:bg-red-900/50 p-3 rounded-md">{error}</p>}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="food-date" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Data</label>
                <input type="date" id="food-date" value={date} onChange={e => setDate(e.target.value)} className="mt-1 block w-full input-style" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Tipo de Refeição</label>
                <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['Café da Manhã', 'Almoço', 'Jantar', 'Lanche'] as MealType[]).map(type => (
                    <button key={type} type="button" onClick={() => setMealType(type)} className={`px-2 py-2 text-sm rounded-md transition-colors ${mealType === type ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600'}`}>
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Foto da Refeição</label>
              {photo ? (
                <div className="mt-2 relative">
                  <img src={photo.previewUrl} alt="Prévia da refeição" className="w-full max-h-60 object-cover rounded-lg" />
                  <button type="button" onClick={() => setPhoto(null)} className="absolute top-2 right-2 bg-black bg-opacity-50 text-white rounded-full p-1">&times;</button>
                </div>
              ) : (
                <div className="mt-2 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 dark:border-slate-600 border-dashed rounded-md">
                  <div className="space-y-1 text-center">
                    <UploadIcon className="mx-auto h-12 w-12 text-slate-400" />
                    <div className="flex text-sm text-slate-600 dark:text-slate-400">
                        <label htmlFor="file-upload" className="relative cursor-pointer bg-white dark:bg-slate-800 rounded-md font-medium text-blue-600 hover:text-blue-500">
                          <span>Carregar arquivo</span>
                          <input id="file-upload" type="file" className="sr-only" onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])} accept="image/*"/>
                        </label>
                        <p className="pl-1">ou</p>
                         <button type="button" onClick={() => setScannerOpen(true)} className="ml-1 font-medium text-blue-600 hover:text-blue-500">usar a câmera</button>
                    </div>
                     <p className="text-xs text-slate-500 dark:text-slate-400">PNG, JPG, HEIC até 5MB</p>
                  </div>
                </div>
              )}
            </div>

            {photo && (
              <div className="pt-6 border-t border-slate-200 dark:border-slate-700">
                <button type="button" onClick={handleAnalyzeClick} disabled={!isOnline || isAnalyzing} className="w-full inline-flex items-center justify-center px-4 py-2 bg-emerald-500 text-white rounded-md shadow-sm hover:bg-emerald-600 disabled:bg-slate-400">
                  <AnalyzeIcon className="w-5 h-5 mr-2" />
                  {isAnalyzing ? 'Analisando...' : 'Analisar Nutrientes com IA'}
                </button>
                {!isOnline && <p className="text-xs text-center text-amber-600 dark:text-amber-400 mt-2">A análise com IA requer conexão com a internet.</p>}
              </div>
            )}
            
            {analysis && (
              <div className="p-4 bg-blue-50 dark:bg-slate-900/50 rounded-lg">
                <h3 className="text-lg font-bold text-blue-800 dark:text-blue-300">Análise Nutricional Estimada</h3>
                <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div> <p className="text-2xl font-bold">{analysis.calories}<span className="text-sm font-normal"> kcal</span></p> <p className="text-xs text-slate-500">Calorias</p> </div>
                    <div> <p className="text-2xl font-bold">{analysis.protein}<span className="text-sm font-normal"> g</span></p> <p className="text-xs text-slate-500">Proteínas</p> </div>
                    <div> <p className="text-2xl font-bold">{analysis.carbs}<span className="text-sm font-normal"> g</span></p> <p className="text-xs text-slate-500">Carboidratos</p> </div>
                    <div> <p className="text-2xl font-bold">{analysis.fat}<span className="text-sm font-normal"> g</span></p> <p className="text-xs text-slate-500">Gorduras</p> </div>
                </div>
                <div className="mt-4">
                    <p className="text-sm font-semibold">Ingredientes Identificados:</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                        {analysis.ingredients.map(ing => <span key={ing} className="text-xs bg-slate-200 dark:bg-slate-700 px-2 py-1 rounded-full">{ing}</span>)}
                    </div>
                </div>
                <p className="mt-4 text-xs text-slate-500 dark:text-slate-400 italic">Aviso: Esta análise é uma estimativa gerada por IA e não substitui uma avaliação nutricional profissional.</p>
              </div>
            )}

            <div>
              <label htmlFor="food-notes" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Notas</label>
              <textarea id="food-notes" value={notes} onChange={e => setNotes(e.target.value)} rows={2} className="mt-1 block w-full input-style" placeholder="Como se sentiu após a refeição? Onde comeu?" />
            </div>

          </form>

          <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-4">
            <button type="button" onClick={handleClose} className="px-4 py-2 bg-slate-100 dark:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-md hover:bg-slate-200 dark:hover:bg-slate-500">Cancelar</button>
            <button type="submit" onClick={handleSubmit} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Salvar Registro</button>
          </footer>
        </div>
      </div>
    </>
  );
};

export default FoodLogModal;
