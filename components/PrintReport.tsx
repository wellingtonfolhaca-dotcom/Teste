import React from 'react';
import { UserProfile, HealthRecord, Doctor, Medication, ProfileType, VaccineRecord } from '../types';

interface PrintReportProps {
  profile: UserProfile;
  records: HealthRecord[];
  doctors: Doctor[];
  medications: Medication[];
  vaccines: VaccineRecord[];
}

const PrintReport: React.FC<PrintReportProps> = ({ profile, records, doctors, medications, vaccines }) => {

  const getDoctorName = (id?: string) => doctors.find(d => d.id === id)?.name || 'N/A';
  
  return (
    <div className="print-container p-8 font-sans text-gray-800">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap');
        body { font-family: 'Roboto', sans-serif; }
        .print-header { border-bottom: 2px solid #3b82f6; padding-bottom: 1rem; margin-bottom: 2rem; }
        .section { margin-top: 2rem; page-break-inside: avoid; }
        .section-title { font-size: 1.25rem; font-weight: bold; color: #1e3a8a; border-bottom: 1px solid #93c5fd; padding-bottom: 0.5rem; margin-bottom: 1rem; }
        .grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
        .record-card { border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1rem; margin-bottom: 1rem; page-break-inside: avoid; }
        .record-title { font-size: 1.125rem; font-weight: bold; }
        .record-meta { color: #64748b; font-size: 0.875rem; }
        .analysis-box { background-color: #eff6ff; border-left: 4px solid #60a5fa; padding: 1rem; margin-top: 1rem; border-radius: 0 0.5rem 0.5rem 0; }
        ul { list-style-position: inside; padding-left: 0; }
        li { margin-bottom: 0.25rem; }
      `}</style>
      
      <header className="print-header text-center">
        <h1 className="text-3xl font-bold text-blue-700">Relatório de Saúde</h1>
        <p className="text-xl">{profile.name}</p>
      </header>
      
      <main>
        <section className="section">
          <h2 className="section-title">Informações do Perfil</h2>
            {profile.profileType === ProfileType.Human ? (
                <div className="grid-2">
                    <div><strong>Idade:</strong> {profile.age}</div>
                    <div><strong>Sexo:</strong> {profile.sex}</div>
                    <div><strong>Altura:</strong> {profile.height}</div>
                    <div><strong>Tipo Sanguíneo:</strong> {profile.bloodType}</div>
                </div>
            ) : (
                <div className="grid-2">
                    <div><strong>Espécie:</strong> {profile.species}</div>
                    <div><strong>Raça:</strong> {profile.breed}</div>
                    <div><strong>Data de Nascimento:</strong> {profile.dateOfBirth ? new Date(profile.dateOfBirth + 'T00:00:00').toLocaleDateString('pt-BR') : 'N/A'}</div>
                    <div><strong>Peso:</strong> {profile.weight}</div>
                </div>
            )}
          <div className="mt-4">
            <p><strong>Alergias:</strong> {profile.allergies || 'Nenhuma informada'}</p>
            <p><strong>Medicação Contínua:</strong> {profile.continuousMedication || 'Nenhuma informada'}</p>
          </div>
        </section>

        {medications.length > 0 && (
          <section className="section">
            <h2 className="section-title">Medicamentos Ativos</h2>
            <ul>
              {medications.filter(m => m.isActive).map(med => (
                <li key={med.id}><strong>{med.name} ({med.dosage}):</strong> {med.frequency}, horários: {med.times.join(', ')}</li>
              ))}
            </ul>
          </section>
        )}

        {vaccines.length > 0 && (
          <section className="section">
            <h2 className="section-title">Histórico de Vacinação</h2>
            <ul>
              {vaccines.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(vac => (
                <li key={vac.id}>
                    <strong>{vac.vaccineName}</strong> em {new Date(vac.date + 'T00:00:00').toLocaleDateString('pt-BR')}
                    {vac.batchNumber && ` (Lote: ${vac.batchNumber})`}
                </li>
              ))}
            </ul>
          </section>
        )}

        {records.length > 0 && (
          <section className="section">
            <h2 className="section-title">Registros de Saúde</h2>
            {records.map(record => (
              <div key={record.id} className="record-card">
                <h3 className="record-title">{record.title}</h3>
                <p className="record-meta">
                  Data: {new Date(record.date + 'T00:00:00').toLocaleDateString('pt-BR')} | Médico/Vet: {getDoctorName(record.doctorId)}
                </p>
                {record.description && <p className="mt-2 text-sm">{record.description}</p>}
                {record.analysis && (
                  <div className="analysis-box">
                    <h4 className="font-bold text-blue-800">Análise da IA</h4>
                    <div className="text-sm mt-1 whitespace-pre-wrap">{record.analysis}</div>
                  </div>
                )}
              </div>
            ))}
          </section>
        )}
      </main>

      <footer className="mt-8 pt-4 text-center text-xs text-gray-500 border-t">
        Relatório gerado em {new Date().toLocaleString('pt-BR')}. Este não é um documento médico ou veterinário oficial.
      </footer>
    </div>
  );
};

export default PrintReport;
