import type { CapacitorConfig } from '@capacitor/cli';

/** Local, offline-first Android shell for the existing WoordQuest 3.1 web app. */
const config: CapacitorConfig = {
  appId: 'com.woordquest.app',
  appName: 'WoordQuest',
  webDir: 'dist',
  android: {
    backgroundColor: '#f6f7fb',
  },
};

export default config;