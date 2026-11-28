import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.cloudbox.app',
  appName: 'CloudBox 2TB',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1000,
      backgroundColor: '#0f172a'
    }
  },
  android: {
    allowMixedContent: true
  }
};

export default config;
