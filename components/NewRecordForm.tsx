import React, { useState, useCallback, useEffect } from 'react';
import { HealthRecord, FileInfo, Doctor, QuickAddData } from '../types';
import { fileToBase64 } from '../utils/fileUtils';
import UploadIcon from './icons/UploadIcon';
import CameraIcon from './icons/CameraIcon';
import CameraScanner from './CameraScanner';

interface NewRecordFormProps {
  onAddRecord: (record: Omit<HealthRecord, 'id' | 'profileId'>) => void;
  onClose: () => void;
  doctors: Doctor[];
  initialData?: QuickAddData | null;
}

const NewRecordForm: React.FC<NewRecordFormProps> = ({ onAddRecord, onClose, doctors, initialData }) => {
  const [title, setTitle] = useState(initialData?.title || '');
  const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState(initialData?.notes || '');
  const [files, setFiles] = useState<File[]>([]);
  const [filePreviews, setFilePreviews] = useState<string[]>([]);
  const [tags, setTags] = useState('');
  const [doctorId, setDoctorId] = useState<string>('');
  const [reminderDate, setReminderDate] = useState('');
  const [error, setError] = useState<string>('');
  const [isScannerOpen, setScannerOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false); // New state for drag-and-drop UI

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setDate(initialData.date || new Date().toISOString().split('T')[0]);
      setDescription(initialData.notes || '');
    }
  }, [initialData]);
  
  const addFiles = useCallback((newFiles: File[]) => {
    setFiles(prevFiles => {
        const currentSize = prevFiles.reduce((acc, file) => acc + file.size, 0);
        const newSize = newFiles.reduce((acc, file) => acc + file.size, 0);

        if (currentSize + newSize > 10 * 1024 * 1024) { // 10MB total limit
            setError('O tamanho total dos arquivos excede 10MB.');
            return prevFiles;
        }

        setError('');
        const newPreviews = newFiles.map(file => URL.createObjectURL(file));
        setFilePreviews(prevPreviews => [...prevPreviews, ...newPreviews]);
        return [...prevFiles, ...newFiles];
    });
  }, []);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
        addFiles(Array.from(e.target.files));
    }
  }, [addFiles]);
  
  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(Array.from(e.dataTransfer.files));
      e.dataTransfer.clearData();
    }
  }, [addFiles]);

  const handleCapture = (imageDataUrl: string) => {
    fetch(imageDataUrl)
      .then(res => res.blob())
      .then(blob => {
        const file = new File([blob], `scan-${new Date().toISOString()}.jpg`, { type: 'image/jpeg' });
        addFiles([file]);
      });
    setScannerOpen(false);
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    setFilePreviews(prev => prev.filter((_, i) => i !== index));
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date) { setError('Título e Data são obrigatórios.'); return; }
    setError('');

    const filesData: FileInfo[] = await Promise.all(
        files.map(async (file, index) => ({
            name: file.name, type: file.type, base64: await fileToBase64(file), previewUrl: filePreviews[index],
        }))
    );

    onAddRecord({ 
        title, date, description, files: filesData, 
        tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        doctorId: doctorId || undefined, reminderDate: reminderDate || undefined,
    });
  };

  return (
    <>
      {isScannerOpen && <CameraScanner onCapture={handleCapture} onClose={() => setScannerOpen(false)} />}
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 no-print">
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl w-full max-w-lg max-h-full overflow-y-auto">
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Novo Registro de Saúde</h2>
            
            {error && <p className="text-red-500 bg-red-100 dark:bg-red-900 dark:text-red-200 p-3 rounded-md">{error}</p>}
            
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Título do Registro</label>
              <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" placeholder="Ex: Exame de Sangue Anual" required />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="date" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Data</label>
                <input type="date" id="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" required />
              </div>
               <div>
                  <label htmlFor="doctorId" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Médico (Opcional)</label>
                  <select id="doctorId" value={doctorId} onChange={(e) => setDoctorId(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                      <option value="">Nenhum</option>
                      {doctors.map(doc => (<option key={doc.id} value={doc.id}>{doc.name} - {doc.specialty}</option>))}
                  </select>
              </div>
            </div>
            
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Descrição / Notas</label>
              <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" placeholder="Qualquer observação relevante..." />
            </div>

             <div>
              <label htmlFor="tags" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Tags (separadas por vírgula)</label>
              <input type="text" id="tags" value={tags} onChange={(e) => setTags(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" placeholder="Ex: cardiologia, checkup, rotina" />
            </div>

            <div>
              <label htmlFor="reminderDate" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Lembrete de Acompanhamento (Opcional)</label>
              <input type="date" id="reminderDate" value={reminderDate} onChange={(e) => setReminderDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Anexar Exames</label>
              <div className="mt-2 flex space-x-2">
                <button type="button" onClick={() => setScannerOpen(true)} className="flex-1 inline-flex items-center justify-center px-4 py-2 text-sm font-medium bg-slate-100 dark:bg-slate-600 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-500 rounded-md shadow-sm hover:bg-slate-200 dark:hover:bg-slate-500">
                    <CameraIcon className="w-5 h-5 mr-2" /> Digitalizar com Câmera
                </button>
              </div>
              <div className="mt-2">
                  {filePreviews.length > 0 && (
                    <div className="mt-2 p-2 border border-slate-200 dark:border-slate-700 rounded-md">
                        <p className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">Arquivos selecionados:</p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                            {filePreviews.map((preview, index) => {
                                const file = files[index];
                                const isImage = file.type.startsWith('image/');
                                return (
                                    <div key={index} className="relative group aspect-square bg-slate-100 dark:bg-slate-700 rounded-md overflow-hidden">
                                        {isImage ? (
                                            <img src={preview} alt={file.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="flex flex-col items-center justify-center h-full p-2 text-center">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">{file.name}</p>
                                            </div>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => removeFile(index)}
                                            className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                                            aria-label={`Remover ${file.name}`}
                                        >
                                            &times;
                                        </button>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                  )}
                  <div 
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`mt-2 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-md transition-colors ${isDragging ? 'border-blue-500 bg-blue-50 dark:bg-slate-700' : 'border-slate-300 dark:border-slate-600'}`}>
                    <div className="space-y-1 text-center">
                      <UploadIcon className="mx-auto h-12 w-12 text-slate-400" />
                      <div className="flex text-sm text-slate-600 dark:text-slate-400">
                        <label htmlFor="file-upload" className="relative cursor-pointer bg-white dark:bg-slate-800 rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500">
                          <span>Carregar arquivos</span>
                          <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*,.pdf" multiple />
                        </label>
                        <p className="pl-1">ou arraste e solte</p>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">PNG, JPG, PDF. Limite total de 10MB</p>
                    </div>
                  </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-4 pt-4">
              <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-100 dark:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-md hover:bg-slate-200 dark:hover:bg-slate-500 focus:outline-none">Cancelar</button>
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">Salvar Registro</button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default NewRecordForm;