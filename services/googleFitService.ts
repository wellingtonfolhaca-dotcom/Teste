// Fix: Add type declarations for the 'google' object to resolve namespace errors.
// These types are provided by the Google Identity Services library script.
declare namespace google {
  namespace accounts {
    namespace oauth2 {
      interface TokenResponse {
        access_token: string;
        [key: string]: any;
      }
      interface TokenClient {
        requestAccessToken: (options?: { prompt?: string }) => void;
      }
      interface TokenClientConfig {
        client_id: string;
        scope: string;
        callback: (tokenResponse: TokenResponse) => void;
      }
      function initTokenClient(config: TokenClientConfig): TokenClient;
      function revoke(token: string, callback: () => void): void;
    }
  }
}

import { HealthRecord } from '../types';

// ATENÇÃO: Substitua pelo seu próprio ID de Cliente OAuth 2.0 do Google Cloud.
// Obtenha em: https://console.cloud.google.com/apis/credentials
export const GOOGLE_CLIENT_ID = 'SEU_CLIENT_ID_DO_GOOGLE_AQUI.apps.googleusercontent.com';

const SCOPES = 'https://www.googleapis.com/auth/fitness.activity.read https://www.googleapis.com/auth/fitness.heart_rate.read';

let tokenClient: google.accounts.oauth2.TokenClient;
let gisInited = false;
let accessToken: string | null = null; // Store the access token here

export const initTokenClient = (callback: (token: google.accounts.oauth2.TokenResponse) => void): google.accounts.oauth2.TokenClient => {
  tokenClient = google.accounts.oauth2.initTokenClient({
    client_id: GOOGLE_CLIENT_ID,
    scope: SCOPES,
    callback: (tokenResponse) => {
      if (tokenResponse && tokenResponse.access_token) {
        accessToken = tokenResponse.access_token;
      } else {
        accessToken = null;
        console.error("Google Fit authorization failed.", tokenResponse);
      }
      callback(tokenResponse);
    },
  });
  gisInited = true;
  return tokenClient;
};

export const connect = (client: google.accounts.oauth2.TokenClient) => {
  client.requestAccessToken({ prompt: 'consent' });
};

export const disconnect = () => {
  if (accessToken) {
    // Revoke the token and clear the local storage
    google.accounts.oauth2.revoke(accessToken, () => {
      console.log('Access token revoked');
    });
    accessToken = null;
  }
};

const getSevenDaysAgo = (): { startTimeMillis: number, endTimeMillis: number } => {
    const endTime = new Date();
    const startTime = new Date();
    startTime.setDate(startTime.getDate() - 7);
    startTime.setHours(0, 0, 0, 0);
    endTime.setHours(23, 59, 59, 999);
    return {
        startTimeMillis: startTime.getTime(),
        endTimeMillis: endTime.getTime()
    };
}

const fetchData = async (profileId: string, dataTypeName: string, dataTypeNameShort: string, titlePrefix: string, descriptionFormatter: (value: number) => string): Promise<HealthRecord[]> => {
    if (accessToken === null) {
        throw new Error("User not authenticated for Google Fit. Please connect first.");
    }

    const { startTimeMillis, endTimeMillis } = getSevenDaysAgo();
    
    try {
        const response = await fetch('https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                "aggregateBy": [{
                    "dataTypeName": dataTypeName,
                    "dataSourceId": `derived:${dataTypeName}:com.google.android.gms:aggregated`
                }],
                "bucketByTime": { "durationMillis": 86400000 }, // 1 day in milliseconds
                "startTimeMillis": startTimeMillis,
                "endTimeMillis": endTimeMillis
            })
        });

        if (!response.ok) {
            if (response.status === 401) {
                // Token might have expired or been revoked.
                accessToken = null;
                throw new Error(`Google Fit authorization failed. Please disconnect and reconnect.`);
            }
            throw new Error(`Google Fit API error: ${response.statusText}`);
        }

        const data = await response.json();
        const records: HealthRecord[] = [];

        data.bucket.forEach((bucket: any) => {
            const date = new Date(parseInt(bucket.startTimeMillis));
            const point = bucket.dataset[0].point;
            if (point && point.length > 0) {
                const value = point[0].value[0].intVal || point[0].value[0].fpVal;
                 if (value > 0) {
                    const recordDate = date.toISOString().split('T')[0];
                    records.push({
                        id: `google-fit-${dataTypeNameShort}-${recordDate}`,
                        profileId,
                        title: `${titlePrefix} - ${date.toLocaleDateString('pt-BR')}`,
                        date: recordDate,
                        description: descriptionFormatter(Math.round(value)),
                        files: [],
                        dataSource: 'google-fit'
                    });
                }
            }
        });

        return records;
    } catch (error) {
        console.error(`Error fetching ${dataTypeNameShort}:`, error);
        // Re-throw the error so the UI can catch it and display a message.
        throw error;
    }
};

export const fetchSteps = async (profileId: string): Promise<HealthRecord[]> => {
    return fetchData(
        profileId,
        'com.google.step_count.delta',
        'steps',
        'Google Fit: Passos Diários',
        (value) => `Total de passos: ${value}`
    );
};

export const fetchHeartRate = async (profileId: string): Promise<HealthRecord[]> => {
    return fetchData(
        profileId,
        'com.google.heart_rate.summary',
        'heart_rate',
        'Google Fit: Frequência Cardíaca Média',
        (value) => `Média de batimentos por minuto: ${value} bpm`
    );
};
