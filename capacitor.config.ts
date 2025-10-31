import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'dev.aistudio.healthhistoryai',
  appName: 'Historico de Saude com IA',
  webDir: 'www',
  server: {
    androidScheme: 'https'
  }
};

export default config;