import React, { useState, useMemo } from 'react';
import { GrowthRecord, UserProfile } from '../types';
import CloseIcon from './icons/CloseIcon';
import LineChart from './LineChart';
import AnalyzeIcon from './icons/AnalyzeIcon';
import RulerIcon from './icons/RulerIcon';

interface GrowthChartDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  records: GrowthRecord[];
  profile: UserProfile;
  onAnalyze: (profile: UserProfile, records: GrowthRecord[]) => Promise<string | any>;
  isOnline: boolean;
}

type Metric = 'weight' | 'height' | 'headCircumference';

const GrowthChartDetailModal: React.FC<GrowthChartDetailModalProps> = ({ isOpen, onClose, records, profile, onAnalyze, isOnline }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<Metric>('weight');

  const sortedRecords = useMemo(() => {
    return [...records].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [records]);
  
  const chartData = useMemo(() => {
    return sortedRecords
        .map(record => {
            const value = record[selectedMetric];
            if (value !== null && value !== undefined) {
                return { 
                    date: new Date(record.date + 'T00:00:00'), 
                    value: value, 
                    label: `${value} ${selectedMetric === 'weight' ? 'kg' : 'cm'}`
                };
            }
            return null;
        })
        .filter((item): item is { date: Date; value: number; label: string; } => item !== null);
  }, [sortedRecords, selectedMetric]);

  const handleAnalysis = async () => {
    setIsAnalyzing(true); 
    setAnalysis(null);
    try { 
        const result = await onAnalyze(profile, sortedRecords);
        if (typeof result === 'string' && !result.startsWith('Recurso indisponível')) {
            setAnalysis(result);
        }
    }
    catch (error) { setAnalysis('Ocorreu um erro ao gerar a análise. Tente novamente.'); }
    finally { setIsAnalyzing(false); }
  };

  const metricConfig = {
      weight: 'Peso (kg)',
      height: 'Altura (cm)',
      headCircumference: 'Circ. Cefálica (cm)'
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4" role="dialog">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <RulerIcon className="w-6 h-6 text-blue-500" /> Curva de Crescimento
          </h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200" aria-label="Fechar"><CloseIcon className="w-6 h-6" /></button>
        </header>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-center rounded-md bg-slate-100 dark:bg-slate-700 p-1 w-full md:w-auto">
                <button onClick={() => setSelectedMetric('weight')} className={`px-4 py-1.5 text-sm rounded-md flex-1 ${selectedMetric === 'weight' ? 'bg-white dark:bg-slate-600 shadow' : 'text-slate-600 dark:text-slate-300'}`}>Peso</button>
                <button onClick={() => setSelectedMetric('height')} className={`px-4 py-1.5 text-sm rounded-md flex-1 ${selectedMetric === 'height' ? 'bg-white dark:bg-slate-600 shadow' : 'text-slate-600 dark:text-slate-300'}`}>Altura</button>
                {sortedRecords.some(r => r.headCircumference) && (
                     <button onClick={() => setSelectedMetric('headCircumference')} className={`px-4 py-1.5 text-sm rounded-md flex-1 ${selectedMetric === 'headCircumference' ? 'bg-white dark:bg-slate-600 shadow' : 'text-slate-600 dark:text-slate-300'}`}>Circ. Cefálica</button>
                )}
            </div>
            
            <div>
                 <h3 className="text-lg font-semibold text-center mb-4 text-slate-700 dark:text-slate-200">{metricConfig[selectedMetric]}</h3>
                 {chartData.length >= 2 ? (
                    <LineChart data={chartData} />
                 ) : (
                    <div className="text-center py-10 px-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg h-64 flex items-center justify-center">
                        <p className="text-slate-500 dark:text-slate-400">Adicione pelo menos dois registros com "{metricConfig[selectedMetric]}" para visualizar o gráfico.</p>
                    </div>
                 )}
            </div>

          <div className="mt-8">
            <button onClick={handleAnalysis} disabled={isAnalyzing || !isOnline || sortedRecords.length < 2} className="inline-flex items-center px-4 py-2 bg-emerald-500 text-white rounded-md shadow-sm hover:bg-emerald-600 disabled:bg-slate-400">
                <AnalyzeIcon className="w-5 h-5 mr-2" /> {isAnalyzing ? 'Analisando...' : 'Analisar Crescimento com IA'}
            </button>
            {analysis && (
              <div className="mt-4 p-4 bg-blue-50 dark:bg-slate-900/50 border-l-4 border-blue-400 rounded-r-lg">
                <h4 className="flex items-center text-lg font-bold text-blue-800 dark:text-blue-300">Análise da IA</h4>
                <div className="mt-2 prose prose-sm max-w-none text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{analysis}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GrowthChartDetailModal;
