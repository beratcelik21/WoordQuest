import type { Model } from '../types';
import { normalizeModel } from './engine';
const key = 'woordquest-v1';
let database: Promise<IDBDatabase> | undefined;
function db() {
  if (!database) database = new Promise((resolve,reject) => {
    if (!globalThis.indexedDB) {reject(new Error('IndexedDB kullanılamıyor.')); return;}
    const r = indexedDB.open('WoordQuest',1);
    r.onupgradeneeded = () => r.result.createObjectStore('state');
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  return database;
}
type Entry = { stamp: number; model: Model };
let clock = Date.now();
let queue = Promise.resolve();
async function diskWrite(item: Entry) {
  const data = await db();
  await new Promise<void>((resolve,reject)=>{
    const transaction=data.transaction('state','readwrite');
    transaction.objectStore('state').put(item,key);
    transaction.oncomplete=()=>resolve();
    transaction.onerror=transaction.onabort=()=>reject(transaction.error);
  });
}
export async function readModel(): Promise<Model | null> {
  let snapshot: Entry | null = null;
  try {const raw=localStorage.getItem(key); if(raw)snapshot=JSON.parse(raw);} catch { /* IndexedDB is the other copy. */ }
  let disk: Entry | null = null;
  try {const data=await db(); disk=await new Promise((resolve,reject)=>{
    const request=data.transaction('state','readonly').objectStore('state').get(key);
    request.onsuccess=()=>resolve(request.result ?? null); request.onerror=()=>reject(request.error);
  });} catch { /* Local storage also supports private browsing where available. */ }
  const newest=[snapshot,disk].filter((e):e is Entry=>Boolean(e && e.model?.version===1)).sort((a,b)=>b.stamp-a.stamp)[0];
  clock = Math.max(clock, newest?.stamp ?? 0);
  return newest?.model ? normalizeModel(newest.model) : null;
}
export function saveModel(model: Model, onError: () => void) {
  const item = {stamp:clock=Math.max(clock+1,Date.now()),model};
  let mirrored = false;
  try {localStorage.setItem(key,JSON.stringify(item)); mirrored=true;} catch { /* Large collections remain in IndexedDB. */ }
  queue=queue.then(()=>diskWrite(item)).catch(()=>{if(!mirrored)onError();});
  return queue;
}
export function flushStorage(){return queue;}