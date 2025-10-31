import React, { useState, useMemo } from 'react';
import { HealthRecord } from '../types';
import CloseIcon from './icons/CloseIcon';
import AnalyzeIcon from './icons/AnalyzeIcon';
import LineChart from './LineChart';
import BarChart from './BarChart';
import ChartIcon from './icons/ChartIcon';
import BarChartIcon from './icons/BarChartIcon';

interface ComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  records: HealthRecord[];
  onGenerateAnalysis: (records: HealthRecord[]) => Promise<string>;
}

const ComparisonModal: React.FC<ComparisonModalProps> = ({ isOpen, onClose, records, onGenerateAnalysis }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [view, setView] = useState<'table' | 'lineChart' | 'barChart'>('table');
  const [selectedMetric, setSelectedMetric] = useState<string>('');

  const sortedRecords = useMemo(() => {
    return [...records].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [records]);

  const allKeys = useMemo(() => {
    const keys = new Set<string>();
    sortedRecords.forEach(record => {
      record.structuredAnalysis?.forEach(result => {
        // Only add keys that have a numeric value for charting
        if (!isNaN(parseFloat(result.value.replace(',', '.')))) keys.add(result.key);
      });
    });
    const keyArray = Array.from(keys);
    if (keyArray.length > 0 && !selectedMetric) setSelectedMetric(keyArray[0]);
    return keyArray;
  }, [sortedRecords]);
  
  const allTableKeys = useMemo(() => {
    const keys = new Set<string>();
    sortedRecords.forEach(record => {
        record.structuredAnalysis?.forEach(result => keys.add(result.key));
    });
    return Array.from(keys);
  }, [sortedRecords]);


  const chartData = useMemo(() => {
    if (!selectedMetric) return [];
    return sortedRecords
        .map(record => {
            const result = record.structuredAnalysis?.find(r => r.key === selectedMetric);
            const value = result ? parseFloat(result.value.replace(',', '.')) : NaN;
            if (!isNaN(value)) {
                return { date: new Date(record.date + 'T00:00:00'), value: value, label: result?.value || 'N/A' };
            }
            return null;
        })
        .filter((item): item is { date: Date; value: number; label: string; } => item !== null);
  }, [sortedRecords, selectedMetric]);


  const handleAnalysis = async () => {
    setIsAnalyzing(true); setAnalysis(null);
    try { setAnalysis(await onGenerateAnalysis(sortedRecords)); }
    catch (error) { setAnalysis('Ocorreu um erro ao gerar a análise. Tente novamente.'); }
    finally { setIsAnalyzing(false); }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4" role="dialog">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center sticky top-0 bg-white dark:bg-slate-800 z-10">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Comparativo de Resultados</h2>
          <div className="flex items-center gap-4">
             <div className="flex items-center rounded-md bg-slate-100 dark:bg-slate-700 p-1">
                 <button onClick={() => setView('table')} className={`px-3 py-1 text-sm rounded-md ${view === 'table' ? 'bg-white dark:bg-slate-600 shadow' : 'text-slate-600 dark:text-slate-300'}`}>Tabela</button>
                 <button onClick={() => setView('lineChart')} className={`px-3 py-1 text-sm rounded-md flex items-center gap-2 ${view === 'lineChart' ? 'bg-white dark:bg-slate-600 shadow' : 'text-slate-600 dark:text-slate-300'}`}><ChartIcon className="w-4 h-4" />Linha</button>
                 <button onClick={() => setView('barChart')} className={`px-3 py-1 text-sm rounded-md flex items-center gap-2 ${view === 'barChart' ? 'bg-white dark:bg-slate-600 shadow' : 'text-slate-600 dark:text-slate-300'}`}><BarChartIcon className="w-4 h-4" />Barras</button>
             </div>
            <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200" aria-label="Fechar"><CloseIcon className="w-6 h-6" /></button>
          </div>
        </header>
        
        <div className="flex-1 overflow-y-auto p-6">
          {view === 'table' && (
             <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                    <thead className="bg-slate-50 dark:bg-slate-700">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider sticky left-0 bg-slate-50 dark:bg-slate-700">Métrica</th>
                            {sortedRecords.map(record => (
                                <th key={record.id} scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                    {record.title} <br/> <span className="font-normal normal-case">({new Date(record.date + 'T00:00:00').toLocaleDateString('pt-BR')})</span>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                        {allTableKeys.map(key => (
                            <tr key={key}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-slate-100 sticky left-0 bg-white dark:bg-slate-800">{key}</td>
                                {sortedRecords.map(record => {
                                    const result = record.structuredAnalysis?.find(r => r.key === key);
                                    return (
                                        <td key={record.id} className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">
                                            {result?.value || '-'}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
          )}
          {(view === 'lineChart' || view === 'barChart') && (
             <div>
                <div className="mb-4 max-w-xs">
                    <label htmlFor="metric-select" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Métrica do Gráfico</label>
                    <select id="metric-select" value={selectedMetric} onChange={e => setSelectedMetric(e.target.value)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-slate-600 dark:bg-slate-700 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md">
                        {allKeys.map(key => (<option key={key} value={key}>{key}</option>))}
                    </select>
                </div>
                {chartData.length > 1 ? (
                    view === 'lineChart' ? <LineChart data={chartData} /> : <BarChart data={chartData} />
                ) : (
                    <div className="text-center py-10 px-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                        <p className="text-slate-500 dark:text-slate-400">Selecione pelo menos dois registros com a métrica "{selectedMetric}" para visualizar o gráfico.</p>
                    </div>
                )}
             </div>
          )}

          <div className="mt-8">
            <button onClick={handleAnalysis} disabled={isAnalyzing} className="inline-flex items-center px-4 py-2 bg-emerald-500 text-white rounded-md shadow-sm hover:bg-emerald-600 disabled:bg-slate-400">
                <AnalyzeIcon className="w-5 h-5 mr-2" /> {isAnalyzing ? 'Analisando...' : 'Analisar Comparação com IA'}
            </button>
            {analysis && (
              <div className="mt-4 p-4 bg-blue-50 dark:bg-slate-900/50 border-l-4 border-blue-400 rounded-r-lg">
                <h4 className="flex items-center text-lg font-bold text-blue-800 dark:text-blue-300">Análise Comparativa da IA</h4>
                <div className="mt-2 prose prose-sm max-w-none text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{analysis}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComparisonModal;