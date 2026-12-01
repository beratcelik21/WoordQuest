let context: AudioContext | undefined;
export function chime(enabled:boolean, correct:boolean) {
  if(!enabled || !correct) return;
  try {
    context ??= new AudioContext();
    if(context.state==='suspended') void context.resume().catch(()=>{});
    const now=context.currentTime;
    [660,880].forEach((frequency,i)=>{
      const sound=context!.createOscillator(), gain=context!.createGain();sound.type='sine';sound.frequency.value=frequency;
      gain.gain.setValueAtTime(.0001,now+i*.09);gain.gain.exponentialRampToValueAtTime(.055,now+i*.09+.008);
      gain.gain.exponentialRampToValueAtTime(.0001,now+i*.09+.15);sound.connect(gain);gain.connect(context!.destination);
      sound.start(now+i*.09);sound.stop(now+i*.09+.16);
    });
  } catch { /* Visual feedback remains available. */ }
}
export function dutchVoices(): SpeechSynthesisVoice[] {
  return (window.speechSynthesis?.getVoices() ?? []).filter(v=>/^nl(?:-|_|$)/i.test(v.lang) && (navigator.onLine || v.localService))
    .sort((a,b)=>Number(b.lang.toLowerCase()==='nl-nl')-Number(a.lang.toLowerCase()==='nl-nl') || Number(b.localService)-Number(a.localService));
}
export function say(text:string, onError:(msg:string)=>void, slow=false) {
  if(!window.speechSynthesis || !window.SpeechSynthesisUtterance) {onError('Bu tarayıcı seslendirmeyi desteklemiyor.');return false;}
  const voice=dutchVoices()[0];
  if(!voice) {onError('Hollandaca ses bulunamadı. Cihazının konuşma ayarlarından Nederlands sesini yükleyebilirsin.');return false;}
  window.speechSynthesis.cancel();
  const speech=new SpeechSynthesisUtterance(text);speech.voice=voice;speech.lang='nl-NL';speech.rate=slow?.68:.88;
  speech.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))onError('Ses oynatılamadı. Hollandaca ses paketini kontrol et.');};
  window.speechSynthesis.speak(speech); return true;
}