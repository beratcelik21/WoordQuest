import { create } from 'zustand';
import data from '../data/words.json';
import type { Model, Word } from '../types';
import { emptyModel } from './engine';
import { readModel, saveModel } from './storage';
export const starter = data as Word[];
type Store = { model:Model; remoteWords:Word[]; ready:boolean; storageError:boolean; update:(fn:(old:Model)=>Model)=>void; initialize:()=>Promise<void> };
export const useQuest = create<Store>((set,get)=>({
  model:emptyModel(),remoteWords:[], ready:false,storageError:false,
  update(fn) {
    if(!get().ready) return;
    const model=fn(get().model);
    if(model===get().model) return;
    set({model}); void saveModel(model,()=>set({storageError:true}));
  },
  async initialize() {
    const model=await readModel(); set({model:model??emptyModel(),ready:true});
    try {
      const response=await fetch('/api/words',{headers:{Accept:'application/json'},signal:AbortSignal.timeout(2500)});
      if(response.ok && response.headers.get('content-type')?.includes('application/json')){
        const result=await response.json() as {words?:Word[]};
        if(Array.isArray(result.words))set({remoteWords:result.words.filter(w=>w && ['A2','B1'].includes(w.level) && typeof w.dutch==='string' && typeof w.turkish==='string')});
      }
    }catch{ /* Tek cihazlık çevrimdışı sürümde API gerekmiyor. */ }
  }
}));
export const allWords = (m:Model,remote:Word[]=[]) => {
  const found=new Map<string,Word>();
  for(const w of [...starter,...remote,...m.customWords])found.set(w.level+'|'+w.dutch.toLocaleLowerCase('nl'),w);
  return [...found.values()];
};