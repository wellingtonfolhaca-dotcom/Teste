import React, { useState, useMemo, useEffect } from 'react';
import { HealthRecord, UserProfile, RecordResult } from '../types';
import CloseIcon from './icons/CloseIcon';
import AnalyzeIcon from './icons/AnalyzeIcon';
import LineChart from './LineChart';
import ChartIcon from './icons/ChartIcon';
import TableIcon from './icons/TableIcon';
import TrendingUpIcon from './icons/TrendingUpIcon';

interface MetricHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  metricName: string;
  records: HealthRecord[];
  onAnalyze: (metricName: string, dataPoints: { date: string, value: string }[]) => Promise<string | any>;
}

const MetricHistoryModal: React.FC<MetricHistoryModalProps> = ({ isOpen, onClose, metricName, records, onAnalyze }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [view, setView] = useState<'chart' | 'table'>('chart');
  
  useEffect(() => {
    if (isOpen) {
        setAnalysis(null);
        setIsAnalyzing(false);
        setView('chart');
    }
  }, [isOpen, metricName]);

  const dataPoints = useMemo(() => {
    return records
        .map(record => {
            const result = record.structuredAnalysis?.find(r => r.key === metricName);
            const value = result ? parseFloat(result.value.replace(',', '.')) : NaN;
            if (!isNaN(value)) {
                return { 
                    date: record.date, 
                    value: value, 
                    valueString: result?.value || 'N/A', 
                    recordTitle: record.title 
                };
            }
            return null;
        })
        .filter((item): item is { date: string; value: number; valueString: string; recordTitle: string } => item !== null)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [records, metricName]);
  
  const chartData = useMemo(() => {
    return dataPoints.map(dp => ({
        date: new Date(dp.date + 'T00:00:00'),
        value: dp.value,
        label: dp.valueString
    }));
  }, [dataPoints]);

  const handleAnalysis = async () => {
    if (dataPoints.length === 0) return;
    setIsAnalyzing(true); 
    setAnalysis(null);
    try { 
        const analysisData = dataPoints.map(dp => ({ date: dp.date, value: dp.valueString }));
        const result = await onAnalyze(metricName, analysisData);
        if (typeof result === 'string' && !result.startsWith('Recurso indisponível')) {
            setAnalysis(result);
        } else {
             setAnalysis('A análise IA requer uma conexão com a internet.');
        }
    }
    catch (error) { setAnalysis('Ocorreu um erro ao gerar a análise. Tente novamente.'); }
    finally { setIsAnalyzing(false); }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4" role="dialog">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center sticky top-0 bg-white dark:bg-slate-800 z-10">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <TrendingUpIcon className="w-6 h-6 text-blue-500" /> Histórico de: {metricName}
          </h2>
          <div className="flex items-center gap-4">
             <div className="flex items-center rounded-md bg-slate-100 dark:bg-slate-700 p-1">
                 <button onClick={() => setView('chart')} className={`px-3 py-1 text-sm rounded-md flex items-center gap-2 ${view === 'chart' ? 'bg-white dark:bg-slate-600 shadow' : 'text-slate-600 dark:text-slate-300'}`}><ChartIcon className="w-4 h-4" />Gráfico</button>
                 <button onClick={() => setView('table')} className={`px-3 py-1 text-sm rounded-md flex items-center gap-2 ${view === 'table' ? 'bg-white dark:bg-slate-600 shadow' : 'text-slate-600 dark:text-slate-300'}`}><TableIcon className="w-4 h-4" />Tabela</button>
             </div>
            <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200" aria-label="Fechar"><CloseIcon className="w-6 h-6" /></button>
          </div>
        </header>
        
        <div className="flex-1 overflow-y-auto p-6">
          {view === 'chart' && (
             <div>
                 {chartData.length >= 2 ? (
                    <LineChart data={chartData} />
                 ) : (
                    <div className="text-center py-10 px-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg h-64 flex items-center justify-center">
                        <p className="text-slate-500 dark:text-slate-400">Adicione pelo menos dois registros com "{metricName}" para visualizar o gráfico.</p>
                    </div>
                 )}
             </div>
          )}

          {view === 'table' && (
             <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                    <thead className="bg-slate-50 dark:bg-slate-700">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Data</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Valor</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Origem do Registro</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                        {dataPoints.map((dp, index) => (
                            <tr key={index}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-slate-100">{new Date(dp.date + 'T00:00:00').toLocaleDateString('pt-BR')}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">{dp.valueString}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">{dp.recordTitle}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
          )}

          <div className="mt-8">
            <button onClick={handleAnalysis} disabled={isAnalyzing || dataPoints.length < 2} className="inline-flex items-center px-4 py-2 bg-emerald-500 text-white rounded-md shadow-sm hover:bg-emerald-600 disabled:bg-slate-400">
                <AnalyzeIcon className="w-5 h-5 mr-2" /> {isAnalyzing ? 'Analisando...' : `Analisar Tendência de ${metricName}`}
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

export default MetricHistoryModal;

// Simple Table Icon for the view switcher
const TableIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125v-1.5c0-.621.504-1.125 1.125-1.125H6.75m13.5 0a1.125 1.125 0 00-1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375m1.125 0c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-1.125 0a1.125 1.125 0 01-1.125-1.125v-1.5c0-.621.504-1.125 1.125-1.125m1.125 0h14.25m-14.25 0c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125-1.125m1.125 0H6.75m13.5 0v-1.5c0-.621-.504-1.125-1.125-1.125M3.375 4.5c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-1.125 0a1.125 1.125 0 01-1.125-1.125v-1.5c0-.621.504-1.125 1.125-1.125m1.125 0h14.25m-14.25 0c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504-1.125-1.125-1.125M3.375 4.5H6.75m13.5 0H12m6.75 0v1.5c0 .621-.504 1.125-1.125 1.125M12 4.5v1.5c0 .621-.504 1.125-1.125 1.125M12 4.5c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125" />
    </svg>
);
