import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/nunito';
import { MotionConfig } from 'framer-motion';
import App from './App';
import './style.css';
import { useQuest } from './lib/store';
import { Capacitor } from '@capacitor/core';
void useQuest.getState().initialize();
createRoot(document.getElementById('root')!).render(<React.StrictMode><MotionConfig reducedMotion="user"><App/></MotionConfig></React.StrictMode>);
// Android bundles dist inside the APK; registering the PWA worker there can
// interfere with Capacitor's local asset server and is unnecessary offline.
if (import.meta.env.PROD && !Capacitor.isNativePlatform() && location.protocol==='https:' && 'serviceWorker' in navigator) {
  window.addEventListener('load',()=>{void navigator.serviceWorker.register('/sw.js').catch(()=>{});});
}