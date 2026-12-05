export class VideoPlayer {
  constructor(video) { this.video = video; }
  prepare(entry) {
    if (this.preparedId===entry.id && this.preparedPath===entry.path) return;
    this.release();
    this.preparedId=entry.id;
    this.preparedPath=entry.path;
    this.video.preload='metadata';
    this.video.poster=entry.thumbnail || '';
    this.video.src=entry.path;
    this.video.load();
  }

  async start(entry, audio, parent) {
    this.prepare(entry);
    const video=this.video;
    const controller = new AbortController();
    this.attempt = controller;
    const signal = AbortSignal.any([parent,controller.signal]);
    const playingSignal = AbortSignal.any([signal,AbortSignal.timeout(8000)]);
    video.muted=!(audio.enabled && entry.audio.enabled);
    video.volume=Math.min(1,Math.max(0,audio.volume*entry.audio.volume));
    let lastTime=video.currentTime;
    let lastProgress=performance.now();
    let resolve;
    this.finished=new Promise(done=>{ resolve=done; });
    const complete = reason => {
      clearInterval(watchdog);
      if (reason!=='ended') video.pause();
      resolve(reason);
    };
    video.addEventListener('ended',()=>complete('ended'),{signal,once:true});
    video.addEventListener('error',()=>complete('error'),{signal,once:true});
    signal.addEventListener('abort',()=>complete('abort'),{once:true});
    const watchdog=setInterval(()=>{
      if (Math.abs(video.currentTime-lastTime)>0.02) {
        lastProgress=performance.now();
        lastTime=video.currentTime;
      }
      if (performance.now()-lastProgress>10000) complete('stalled');
    },750);

    const startup = () => new Promise((resolve,reject)=>{
      if (playingSignal.aborted) return reject(playingSignal.reason);
      const abort = ()=>reject(playingSignal.reason);
      playingSignal.addEventListener('abort',abort,{once:true});
      video.play().then(resolve,reject).finally(()=>playingSignal.removeEventListener('abort',abort));
    });
    try {
      await startup();
    } catch(error) {
      if (error.name!=='NotAllowedError' || video.muted) throw error;
      video.muted=true;
      await startup();
    }
    if (typeof video.requestVideoFrameCallback==='function' && !video.ended) {
      await new Promise((resolve,reject)=>{
        if (playingSignal.aborted) return reject(playingSignal.reason);
        const frame = video.requestVideoFrameCallback(()=>{
          playingSignal.removeEventListener('abort',abort);
          resolve();
        });
        const abort = ()=>{
          video.cancelVideoFrameCallback(frame);
          reject(playingSignal.reason);
        };
        playingSignal.addEventListener('abort',abort,{once:true});
      });
    }
    return !signal.aborted && !video.error;
  }

  release() {
    this.attempt?.abort();
    this.attempt=null;
    const video=this.video;
    video.pause();
    if (video.hasAttribute('src')) {
      video.removeAttribute('src');
      video.removeAttribute('poster');
      video.preload='none';
      video.load();
    }
    this.preparedId=null;
    this.preparedPath=null;
  }
}
