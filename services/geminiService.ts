import { GoogleGenAI, Type, Chat } from "@google/genai";
import { HealthRecord, UserProfile, SymptomLog, Appointment, Doctor, Medication, ProfileType, QuickAddData, MedicationLog, GrowthRecord, WellbeingLog, NutritionalInfo } from "../types";

// Helper function to initialize the AI client on demand, preventing app crash on start.
const getAiClient = () => {
  const API_KEY = process.env.API_KEY;
  if (!API_KEY) {
    // This will still throw, but only when an AI function is called, not on app load.
    // This allows the UI to render. A proper API key should be provided by the environment.
    throw new Error("A chave de API do Google não foi configurada no ambiente.");
  }
  return new GoogleGenAI({ apiKey: API_KEY });
};

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: "Um resumo das principais conclusões em termos simples para um leigo. Formate usando markdown."
    },
    results: {
      type: Type.ARRAY,
      description: "Uma lista dos principais resultados do exame como pares de chave e valor.",
      items: {
        type: Type.OBJECT,
        properties: {
          key: { type: Type.STRING, description: "O nome do resultado (ex: Glicose, Colesterol Total)." },
          value: { type: Type.STRING, description: "O valor e a unidade do resultado (ex: 99 mg/dL, 180 mg/dL)." },
        },
        required: ['key', 'value'],
      },
    },
  },
  required: ['summary', 'results'],
};

const foodAnalysisSchema = {
    type: Type.OBJECT,
    properties: {
        calories: { type: Type.NUMBER, description: "Estimativa total de calorias (kcal)." },
        protein: { type: Type.NUMBER, description: "Estimativa de proteína em gramas." },
        carbs: { type: Type.NUMBER, description: "Estimativa de carboidratos em gramas." },
        fat: { type: Type.NUMBER, description: "Estimativa de gordura em gramas." },
        ingredients: {
            type: Type.ARRAY,
            description: "Uma lista dos principais ingredientes identificados na refeição.",
            items: { type: Type.STRING },
        },
    },
    required: ['calories', 'protein', 'carbs', 'fat', 'ingredients'],
};


const cleanJsonString = (jsonString: string): string => {
    // Gemini may wrap the JSON in ```json ... ```, so we need to remove it.
    return jsonString.trim().replace(/^```json\s*|```$/g, '');
}

export const analyzeExamFile = async (base64Image: string, mimeType: string): Promise<{ summary: string; results: { key: string; value: string }[] }> => {
  try {
    const ai = getAiClient();
    const imagePart = { inlineData: { mimeType: mimeType, data: base64Image } };
    const textPart = { text: "Analise este documento de exame médico (pode ser humano ou veterinário). Extraia os principais resultados como pares de chave-valor (por exemplo, 'Glicose', '99 mg/dL'). Forneça também um resumo em termos simples para um leigo. Formate sua resposta como o JSON solicitado. Este resumo é apenas para fins informativos e não constitui um diagnóstico. Responda em português." };
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [imagePart, textPart] },
      config: { responseMimeType: "application/json", responseSchema: analysisSchema },
    });

    const parsed = JSON.parse(cleanJsonString(response.text));
    return parsed;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Falha ao se comunicar com o serviço de IA.");
  }
};

export const analyzeFoodImage = async (base64Image: string, mimeType: string): Promise<NutritionalInfo> => {
    try {
        const ai = getAiClient();
        const imagePart = { inlineData: { mimeType: mimeType, data: base64Image } };
        const textPart = { text: "Analise a comida nesta imagem. Identifique os ingredientes e forneça uma estimativa nutricional (calorias, proteína, carboidratos, gordura). Formate a resposta como JSON. As estimativas são para uma porção padrão. Responda em português." };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
            config: { responseMimeType: "application/json", responseSchema: foodAnalysisSchema },
        });

        const parsed = JSON.parse(cleanJsonString(response.text));
        return parsed;
    } catch (error) {
        console.error("Error calling Gemini API for food analysis:", error);
        throw new Error("Falha ao analisar a imagem da refeição com o serviço de IA.");
    }
};


export const analyzeComparison = async (records: HealthRecord[]): Promise<string> => {
  try {
    const ai = getAiClient();
    const recordsData = records.map(r => {
      const results = r.structuredAnalysis?.map(res => `${res.key}: ${res.value}`).join(', ');
      return `Exame: "${r.title}" em ${new Date(r.date + 'T00:00:00').toLocaleDateString('pt-BR')}\nResultados: ${results || 'N/A'}`;
    }).join('\n\n');
    const prompt = `Aqui estão os resultados de múltiplos exames para o mesmo paciente (humano ou pet):\n\n${recordsData}\n\nAnalise as tendências, compare os valores e destaque quaisquer mudanças significativas ao longo do tempo. Forneça uma análise comparativa em markdown, em português. Seja claro e objetivo.`;

    const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API for comparison:", error);
    throw new Error("Falha ao gerar a análise comparativa.");
  }
};

export const analyzeTrends = async (profile: UserProfile, records: HealthRecord[], symptoms: SymptomLog[], appointments: Appointment[]): Promise<string> => {
    try {
        const ai = getAiClient();
        const profileData = profile.profileType === ProfileType.Human
            ? `Perfil do Paciente: ${profile.name}, ${profile.age} anos.`
            : `Perfil do Pet: ${profile.name}, um(a) ${profile.species || 'não especificado'} da raça ${profile.breed || 'não especificada'}.`;
            
        const recordsData = records.map(r => {
          const results = r.structuredAnalysis?.map(res => `${res.key}: ${res.value}`).join(', ');
          return `Exame: "${r.title}" (${new Date(r.date + 'T00:00:00').toLocaleDateString('pt-BR')}) com resultados: ${results || 'N/A'}`;
        }).join('\n');
        
        const symptomsData = symptoms.map(s => {
            const details = s.symptoms.map(d => `${d.name} (intensidade ${d.intensity}/5)`).join(', ');
            return `Em ${new Date(s.date + 'T00:00:00').toLocaleDateString('pt-BR')}, relatou: ${details}. Notas: ${s.notes || 'Nenhuma'}`;
        }).join('\n');

        const professional = profile.profileType === ProfileType.Human ? 'médico' : 'veterinário';

        const prompt = `
          ${profileData}
          Abaixo está um histórico de saúde completo, incluindo exames, sintomas e consultas.
          
          Histórico de Exames:
          ${recordsData || 'Nenhum exame analisado.'}

          Diário de Sintomas:
          ${symptomsData || 'Nenhum sintoma registrado.'}

          Analise todos esses dados de forma integrada. Identifique tendências de saúde ao longo do tempo, possíveis correlações entre sintomas e resultados de exames, e quaisquer pontos que mereçam atenção. Forneça um resumo proativo em markdown, em português. Não dê diagnósticos, mas aponte áreas para discussão com um ${professional}.
        `;

        const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
        return response.text;
    } catch (error) {
        console.error("Error calling Gemini API for trend analysis:", error);
        throw new Error("Falha ao gerar a análise de tendências.");
    }
};

export const prepareForConsultation = async (
  appointment: Appointment,
  profile: UserProfile,
  allRecords: HealthRecord[],
  allSymptoms: SymptomLog[],
  allMedications: Medication[],
  allDoctors: Doctor[]
): Promise<string> => {
  try {
    const ai = getAiClient();
    const isPet = profile.profileType === ProfileType.Pet;
    const doctor = allDoctors.find(d => d.id === appointment.doctorId);
    const appointmentDate = new Date(`${appointment.date}T${appointment.time}`);

    const profileData = isPet
      ? `Paciente (Pet): ${profile.name}, um(a) ${profile.species || 'não especificado'} da raça ${profile.breed || 'não especificada'}.`
      : `Paciente: ${profile.name}, ${profile.age} anos.`;
    
    const appointmentData = `Consulta agendada para ${appointmentDate.toLocaleDateString('pt-BR')} às ${appointmentDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} com ${doctor ? `${doctor.name} (${doctor.specialty})` : (isPet ? 'veterinário não especificado' : 'médico não especificado')}.\nMotivo: ${appointment.title}.`;
    
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const relevantRecords = allRecords
      .filter(r => new Date(r.date) >= sixMonthsAgo && r.structuredAnalysis)
      .map(r => `- Exame "${r.title}" em ${new Date(r.date + 'T00:00:00').toLocaleDateString('pt-BR')}: ${r.structuredAnalysis?.map(res => `${res.key}: ${res.value}`).join(', ')}`)
      .join('\n');
      
    const relevantSymptoms = allSymptoms
      .filter(s => new Date(s.date) >= sixMonthsAgo)
      .map(s => `- Em ${new Date(s.date + 'T00:00:00').toLocaleDateString('pt-BR')}: ${s.symptoms.map(symp => `${symp.name} (intensidade ${symp.intensity}/5)`).join(', ')}. Notas: ${s.notes || 'Nenhuma.'}`)
      .join('\n');
      
    const activeMedications = allMedications
      .filter(m => m.isActive)
      .map(m => `- ${m.name} (${m.dosage}), ${m.frequency}`)
      .join('\n');

    const prompt = `
      Você é um assistente de saúde IA. Sua tarefa é preparar um resumo conciso para um ${isPet ? 'tutor de pet levar à consulta veterinária' : 'paciente levar à sua consulta médica'}.
      Analise os dados de saúde fornecidos e gere um relatório claro e estruturado em markdown. Responda em português do Brasil.

      **Dados do Paciente:**
      ${profileData}

      **Detalhes da Consulta:**
      ${appointmentData}

      **Histórico de Saúde Recente (Últimos 6 meses):**
      Exames Relevantes:
      ${relevantRecords || 'Nenhum exame recente com dados estruturados.'}
      
      Sintomas Registrados:
      ${relevantSymptoms || 'Nenhum sintoma registrado recentemente.'}

      **Medicamentos Atuais:**
      ${activeMedications || 'Nenhum medicamento ativo.'}

      **Sua Tarefa:**
      Com base em TODOS os dados acima, crie um resumo para a consulta com as seguintes seções:
      1.  **Resumo Rápido:** Um ou dois parágrafos sobre o estado de saúde geral recente, conectando o motivo da consulta com sintomas e exames recentes, se possível.
      2.  **Linha do Tempo de Eventos Importantes:** Uma lista com datas dos eventos de saúde mais relevantes (sintomas, resultados de exames anormais, etc.) que ocorreram.
      3.  **Pontos Chave para Discutir:** Uma lista de 3 a 5 pontos importantes para discutir com o ${isPet ? 'veterinário' : 'médico'}. Podem ser sobre mudanças nos resultados dos exames, sintomas persistentes ou novos, ou eficácia da medicação.
      4.  **Perguntas Sugeridas:** Uma lista de 3 a 5 perguntas que o ${isPet ? 'tutor' : 'paciente'} pode fazer ao ${isPet ? 'veterinário' : 'médico'} com base no histórico. (Ex: "O que a mudança no nível de Glicose significa?", "Devemos ajustar a medicação com base nos sintomas relatados?").

      **IMPORTANTE:** NÃO forneça diagnósticos, opiniões médicas ou conselhos de tratamento. O objetivo é capacitar o ${isPet ? 'tutor' : 'paciente'} para uma conversa produtiva com o profissional de saúde. Inicie o relatório com o título "# Preparação para Consulta".
    `;

    const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API for consultation prep:", error);
    throw new Error("Falha ao gerar o resumo para la consulta.");
  }
};

const quickAddSchema = {
  type: Type.OBJECT,
  properties: {
    intent: {
      type: Type.STRING,
      description: "A intenção do usuário. Deve ser um dos seguintes: 'ADD_APPOINTMENT', 'ADD_SYMPTOM', 'ADD_RECORD', ou 'UNKNOWN'.",
      enum: ['ADD_APPOINTMENT', 'ADD_SYMPTOM', 'ADD_RECORD', 'UNKNOWN']
    },
    data: {
      type: Type.OBJECT,
      description: "Os dados extraídos para a intenção.",
      properties: {
        title: { type: Type.STRING, description: "Um título curto para o evento. Para sintomas, pode ser 'Registro de Sintomas'. Para consultas, o motivo." },
        date: { type: Type.STRING, description: "A data do evento no formato AAAA-MM-DD. Use a data de hoje para termos como 'hoje' e datas relativas." },
        notes: { type: Type.STRING, description: "Quaisquer notas ou descrições adicionais fornecidas. Para um registro de saúde (ADD_RECORD), este campo corresponde à descrição." },
        time: { type: Type.STRING, description: "A hora da consulta no formato HH:MM de 24 horas." },
        symptoms: {
          type: Type.ARRAY,
          description: "Uma lista de sintomas registrados.",
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "O nome do sintoma (ex: 'dor de cabeça', 'febre')." },
              intensity: { type: Type.NUMBER, description: "A intensidade do sintoma em uma escala de 1 a 5. Inferir de palavras como 'forte' (4 ou 5), 'leve' (1 ou 2). Se não especificado, usar 3." }
            },
            required: ['name', 'intensity']
          }
        },
      }
    }
  },
  required: ['intent', 'data']
};

export const parseQuickAddText = async (text: string): Promise<{ intent: string; data: QuickAddData }> => {
    try {
        const ai = getAiClient();
        const today = new Date().toISOString().split('T')[0];
        const prompt = `
          Você é um assistente inteligente para um aplicativo de saúde. Analise o texto do usuário para determinar sua intenção e extrair os dados relevantes.
          A data de hoje é ${today}. Se uma data não for especificada, use a data de hoje. Interprete datas relativas como 'ontem' e 'amanhã'.
          Se a intensidade de um sintoma não for especificada, use 3 como padrão. Se a intenção não for clara, use 'UNKNOWN'.
          Formate a saída como JSON de acordo com o esquema fornecido. O idioma é português do Brasil.
          
          Texto do usuário: "${text}"
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { responseMimeType: "application/json", responseSchema: quickAddSchema },
        });

        const parsed = JSON.parse(cleanJsonString(response.text));
        return parsed;
    } catch (error) {
        console.error("Error calling Gemini API for quick add:", error);
        throw new Error("Falha ao analisar o texto com o serviço de IA.");
    }
}


let chat: Chat | null = null;

export const startChatSession = (profile: UserProfile, records: HealthRecord[]) => {
    const ai = getAiClient();
    const isPet = profile.profileType === ProfileType.Pet;
    
    const profileSummary = isPet
      ? `Nome do Pet: ${profile.name}, Espécie: ${profile.species || 'N/A'}, Raça: ${profile.breed || 'N/A'}`.trim()
      : `Nome: ${profile.name}, Idade: ${profile.age || 'N/A'}, Sexo: ${profile.sex || 'N/A'}`.trim();

    const recordsSummary = records.map(r => {
      const results = r.structuredAnalysis?.map(res => `${res.key}: ${res.value}`).join(', ');
      return `Exame: "${r.title}" em ${new Date(r.date + 'T00:00:00').toLocaleDateString('pt-BR')}, Resultados: ${results || 'Verificar anexos'}`.trim();
    }).join('\n');

    const context = isPet ? `o histórico de saúde do pet ${profile.name}` : 'seu histórico de saúde';
    const userRole = isPet ? 'tutor de um pet' : 'paciente';
    const professional = isPet ? 'veterinário' : 'médico';

    const systemInstruction = `
      Você é um assistente de saúde IA, amigável e prestativo. Seu objetivo é ajudar o usuário (${userRole}) a entender ${context} com base nos dados fornecidos.
      Não forneça diagnósticos ou conselhos médicos. Sempre lembre ao usuário para consultar um ${professional} para questões médicas sérias.
      Responda em português do Brasil.

      Dados do ${isPet ? 'pet' : 'usuário'}:
      Perfil: ${profileSummary}
      Registros de Saúde:
      ${recordsSummary || 'Nenhum registro de saúde com análise disponível ainda.'}
    `.trim();
    
    chat = ai.chats.create({ model: 'gemini-2.5-flash', config: { systemInstruction: systemInstruction } });
};

export const sendMessageToChat = async (message: string): Promise<string> => {
    if (!chat) throw new Error("Sessão de chat não iniciada.");
    try {
        const response = await chat.sendMessage({ message });
        return response.text;
    } catch (error) {
        console.error("Error sending message to Gemini chat:", error);
        throw new Error("Falha ao se comunicar com o assistente de IA.");
    }
};

export const analyzeMedicationAdherence = async (medications: Medication[], logs: MedicationLog[]): Promise<string> => {
    try {
        const ai = getAiClient();
        const activeMeds = medications.filter(m => m.isActive);
        const medicationData = activeMeds.map(med => ` - ${med.name} (${med.dosage}): ${med.frequency} nos horários [${med.times.join(', ')}]`).join('\n');
        
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const recentLogsData = logs
            .filter(log => new Date(log.timestamp) >= sevenDaysAgo)
            .map(log => ` - Em ${new Date(log.timestamp).toLocaleString('pt-BR')}, a dose de ${log.medicationName} das ${log.scheduledTime} foi marcada como: ${log.status === 'TAKEN' ? 'TOMADA' : 'PULADA'}`)
            .join('\n');

        const prompt = `
            Você é um assistente de saúde IA. Analise o histórico de adesão à medicação do usuário nos últimos 7 dias.
            
            **Medicamentos Prescritos Ativos:**
            ${medicationData || 'Nenhum medicamento ativo.'}

            **Registros de Doses (Últimos 7 dias):**
            ${recentLogsData || 'Nenhum registro nos últimos 7 dias.'}

            **Sua Tarefa:**
            1.  Identifique padrões. Existem horários do dia (manhã, tarde, noite) ou medicamentos específicos que são frequentemente pulados?
            2.  Forneça um resumo amigável e encorajador da adesão.
            3.  Ofereça 1 ou 2 sugestões práticas e gentis para melhorar a adesão, com base nos padrões que você encontrou. Por exemplo, se doses noturnas são esquecidas, sugira ajustar o horário do lembrete.
            4.  **IMPORTANTE:** NÃO dê conselhos médicos, não julgue o usuário e não sugira mudanças na dosagem. Apenas ofereça dicas sobre como lembrar de tomar a medicação. Use markdown para formatar a resposta em português.
        `;

        const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
        return response.text;

    } catch (error) {
        console.error("Error calling Gemini API for adherence analysis:", error);
        throw new Error("Falha ao gerar a análise de adesão.");
    }
};

export const analyzeGrowth = async (profile: UserProfile, records: GrowthRecord[]): Promise<string> => {
    try {
        const ai = getAiClient();
        const isPet = profile.profileType === ProfileType.Pet;
        const professional = isPet ? 'veterinário' : 'pediatra';

        const profileData = isPet 
            ? `Perfil do Pet: ${profile.name}, um(a) ${profile.species} da raça ${profile.breed}.`
            : `Perfil da Criança: ${profile.name}, ${profile.age} anos, sexo ${profile.sex}.`;

        const recordsData = records
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
            .map(r => {
                const parts = [
                    `Data: ${new Date(r.date + 'T00:00:00').toLocaleDateString('pt-BR')}`,
                    r.weight ? `Peso: ${r.weight} kg` : '',
                    r.height ? `Altura: ${r.height} cm` : '',
                    r.headCircumference ? `Circ. Cefálica: ${r.headCircumference} cm` : ''
                ].filter(Boolean).join(', ');
                return `- ${parts}`;
            }).join('\n');

        const prompt = `
            Você é um assistente de saúde IA. Analise os seguintes dados de crescimento.
            
            **Dados do Perfil:**
            ${profileData}

            **Registros de Crescimento:**
            ${recordsData || 'Nenhum registro de crescimento.'}

            **Sua Tarefa:**
            1.  Analise a evolução do peso e da altura ao longo do tempo.
            2.  Identifique a tendência geral (ganho de peso/altura estável, acelerado, lento).
            3.  Compare os dados com as curvas de crescimento esperadas para o perfil (considerando idade, sexo para humanos; espécie e raça para pets, se possível).
            4.  Destaque quaisquer pontos que possam ser interessantes para uma conversa com um ${professional}.
            5.  **IMPORTANTE:** NÃO forneça diagnósticos ou afirme que o crescimento é "normal" ou "anormal". Use uma linguagem cautelosa, como "sugere um padrão de...", "pode ser útil discutir com...". O objetivo é informar, não diagnosticar. Formate a resposta em markdown e em português.
        `;

        const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
        return response.text;

    } catch (error) {
        console.error("Error calling Gemini API for growth analysis:", error);
        throw new Error("Falha ao gerar a análise de crescimento.");
    }
};

export const analyzeWellbeing = async (profile: UserProfile, logs: WellbeingLog[]): Promise<string> => {
    try {
        const ai = getAiClient();
        const logsData = logs
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
            .map(log => {
                const moodMap = { 1: 'Muito Triste', 2: 'Triste', 3: 'Neutro', 4: 'Feliz', 5: 'Muito Feliz' };
                const parts = [
                    `Data: ${new Date(log.date + 'T00:00:00').toLocaleDateString('pt-BR')}`,
                    log.mood ? `Humor: ${moodMap[log.mood]}` : '',
                    log.stressLevel ? `Estresse: ${log.stressLevel}/5` : '',
                    log.sleepHours ? `Sono: ${log.sleepHours}h` : '',
                    log.journalEntry ? `Diário: "${log.journalEntry.substring(0, 80)}..."` : ''
                ].filter(Boolean).join(' | ');
                return `- ${parts}`;
            }).join('\n');

        const prompt = `
            Você é um assistente de bem-estar IA. Analise o diário de ${profile.name} para identificar padrões e insights para autoconhecimento.
            
            **Registros de Bem-Estar:**
            ${logsData || 'Nenhum registro no diário.'}

            **Sua Tarefa:**
            1.  Identifique padrões ou tendências no humor e níveis de estresse ao longo do tempo.
            2.  Procure por possíveis correlações. Por exemplo, o humor melhora após mais horas de sono? O estresse aumenta em dias de semana?
            3.  Analise as anotações do diário para identificar temas ou sentimentos recorrentes.
            4.  Forneça um resumo gentil e encorajador, destacando os padrões encontrados.
            5.  **IMPORTANTE:** NÃO dê conselhos médicos, diagnósticos de saúde mental ou sugestões de tratamento. O objetivo é estritamente o autoconhecimento. Use uma linguagem de apoio e não julgadora. Formate a resposta em markdown e em português.
        `;

        const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
        return response.text;

    } catch (error) {
        console.error("Error calling Gemini API for wellbeing analysis:", error);
        throw new Error("Falha ao gerar a análise de bem-estar.");
    }
};

export const analyzeMetricTrend = async (profile: UserProfile, metricName: string, dataPoints: { date: string; value: string }[]): Promise<string> => {
    try {
        const ai = getAiClient();
        const isPet = profile.profileType === ProfileType.Pet;
        const professional = isPet ? 'veterinário' : 'médico';

        const dataString = dataPoints
            .map(dp => `- Em ${new Date(dp.date + 'T00:00:00').toLocaleDateString('pt-BR')}: ${dp.value}`)
            .join('\n');

        const prompt = `
            Você é um assistente de análise de dados de saúde. Analise a tendência histórica para a métrica "${metricName}" para ${profile.name}.

            **Dados Históricos para ${metricName}:**
            ${dataString || 'Nenhum dado disponível.'}

            **Sua Tarefa:**
            1.  Descreva a tendência geral dos valores de "${metricName}" ao longo do tempo (ex: estável, aumentando, diminuindo, flutuando).
            2.  Forneça um breve resumo, em termos leigos, sobre o que a métrica "${metricName}" geralmente representa no contexto da saúde (humana ou animal, conforme o perfil).
            3.  Destaque quaisquer pontos ou mudanças significativas que possam ser interessantes para uma conversa com um ${professional}.
            4.  **IMPORTANTE:** NÃO forneça diagnósticos, não afirme que os valores são "normais" ou "anormais" e não dê conselhos médicos. O objetivo é estritamente informativo para ajudar o usuário a se preparar para uma conversa com um profissional. Use uma linguagem cautelosa e encorajadora. Formate a resposta em markdown e em português.
        `;
        
        const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
        return response.text;

    } catch (error) {
        console.error(`Error calling Gemini API for ${metricName} trend analysis:`, error);
        throw new Error(`Falha ao gerar a análise de tendência para ${metricName}.`);
    }
};