/* RUG RUN • The Flooded Mint | Original procedural score and foley */
(() => {
  'use strict';
  const env = window, doc = document, key = 'rr-flooded-mint-muted';
  const nap = .00001, recent = new Map();
  let muted = false, ac, main, musicBus, fx, noisePCM, timer, zone=0, layer=0, beat=0, next=0, finished=false;
  try { muted=localStorage.getItem(key)==='1'; } catch {}
  const hz = n => 440 * 2**((n-69)/12);
  const hidden = () => doc.hidden;
  function bell(f,t,d,v,b=musicBus) {
    tone('sine',f,t,d,v,b);
    tone('sine',f*3.97,t,d*.42,v*.22,b);
    tone('sine',f*8.15,t,d*.24,v*.052,b);
  }
  function tone(kind,f,t,d,v,b=musicBus,end=f) {
    const o=ac.createOscillator(), g=ac.createGain();
    o.type=kind;
    o.frequency.setValueAtTime(Math.max(15,f),t);
    if(end!==f) o.frequency.exponentialRampToValueAtTime(Math.max(15,end),t+d*.83);
    g.gain.setValueAtTime(nap,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.011,d*.20));
    g.gain.exponentialRampToValueAtTime(nap,t+d);
    o.connect(g);g.connect(b);o.start(t);o.stop(t+d+.016);
    o.onended=()=>{o.disconnect();g.disconnect();};
  }
  function soundAir(t,d,v,f,type='bandpass',b=musicBus,q=.9) {
    const s=ac.createBufferSource(),bp=ac.createBiquadFilter(),g=ac.createGain();
    s.buffer=noisePCM;bp.type=type;bp.frequency.value=f;bp.Q.value=q;
    g.gain.setValueAtTime(nap,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.016,d*.27));
    g.gain.exponentialRampToValueAtTime(nap,t+d);
    s.connect(bp);bp.connect(g);g.connect(b);
    s.start(t,Math.random()*.11);s.stop(t+d+.01);
    s.onended=()=>{s.disconnect();bp.disconnect();g.disconnect();};
  }
  // 16-bar score: four related phrases over Dm9, G6, Cmaj7 and A sus.
  // Phrases answer instead of repeating verbatim, but late chambers share the same motif.
  const chords=[[38,53,57,60,64],[43,55,59,62,64],[36,55,59,62,67],[45,55,57,62,64],
                [38,53,57,60,65],[43,55,59,62,69],[46,53,57,60,62],[45,55,57,62,64],
                [38,53,57,60,64],[41,53,57,60,67],[43,55,59,62,64],[45,55,57,62,69],
                [38,53,57,60,65],[43,55,59,62,64],[36,55,59,62,67],[45,55,57,62,64]];
  const motif=[
    [74,0,0,0,77,0,79,0,0,0,81,0,79,0,77,0],
    [0,0,74,0,0,0,0,76,0,0,79,0,0,0,76,0],
    [79,0,0,0,76,0,74,0,0,0,72,0,0,0,74,0],
    [76,0,0,0,0,0,0,0,74,0,0,0,69,0,0,0],
    [74,0,0,0,77,0,79,0,0,0,84,0,81,0,79,0],
    [0,0,83,0,0,0,79,0,81,0,0,0,76,0,0,0],
    [77,0,0,0,81,0,0,0,84,0,81,0,79,0,77,0],
    [76,0,0,0,79,0,0,0,81,0,0,0,76,0,72,0]
  ];
  function tick(b,t) {
    const i=b%16, bar=Math.floor(b/16), p=chords[bar%16], pattern=motif[bar%8];
    const chase=layer>=3, cave=layer===1, tide=layer===2, intro=layer===0;
    if(i===0 || i===7 || (i===10&&!cave) || (chase&&i===14)) {
      const bass=hz(p[0]+(i===7?12:i===14?7:0));
      tone('sine',bass,t,i===0?.34:.22,chase?.19:.16);
      tone('triangle',bass*2,t,.14,.026);
    }
    if (i===0||i===8) {
      for(let j=1;j<=4;j++) tone('sine',hz(p[j]),t,.8,(i===0?.055:.035)/(1+(j-1)*.20));
    }
    const n=pattern[i];
    if(n && (!cave||i%4===0||i===10)) {
      const bend=chase&&bar%4===3&&n===76?-1:0;
      const f=hz(n+bend-(cave?12:0));
      bell(f,t,.39,i===0?.185:.145);
      if (cave || tide) bell(f/2,t+.183,.49,.028);
    }
    if((i+bar)%4===2||i===15) soundAir(t,.046,.054,6200,'highpass');
    if(i===0||i===9||chase&&i===12) tone('sine',chase?109:94,t,.13,chase?.21:.14,musicBus,43);
    if(i===4||i===12) {
      soundAir(t,.11,chase?.14:.093,1800);
      tone('sine',i===4?186:203,t,.065,.09,musicBus,102);
    }
    if(cave&&i===15&&bar%4===2) tone('sine',580,t,.32,.034,musicBus,830);
    if(tide&&i===10) bell(hz(p[3]+12),t+.050,.51,.076);
    if(chase&&(i%4===3||i===6)) bell(hz(p[(i%3)+1]+12),t,.13,.106);
    if((intro||tide)&&bar%4===2&&i===13) {
      tone('sine',1750,t,.088,.032,musicBus,2140);
      tone('sine',2120,t+.114,.083,.012,musicBus,1370);
    }
  }
  const pace=()=>[102,92,109,137][layer];
  function schedule() {
    if (!ac || ac.state!=='running' || muted || hidden() || finished) return;
    if(next<ac.currentTime-.07) next=ac.currentTime+.035;
    let limit=5;
    while (next < ac.currentTime+.11 && limit--) {
      // Switch arrangement only at the beginning of a bar; downbeat stays readable.
      if(beat%16===0) layer=zone;
      tick(beat,next);
      next += 60/pace()/4 * (beat%2===0 ? 1.046 : .954);
      beat=(beat+1)%256;
    }
  }
  function setLevel() {
    if(!ac) return;
    const t=ac.currentTime, p=main.gain;
    p.cancelScheduledValues(t);p.setTargetAtTime(muted||hidden()?nap:.34,t,.031);
  }
  function setup() {
    const Engine=env.AudioContext||env.webkitAudioContext;
    if(!Engine) return false;
    ac=new Engine();
    main=ac.createGain();musicBus=ac.createGain();fx=ac.createGain();
    main.gain.value=nap;musicBus.gain.value=.29;fx.gain.value=.54;
    const limiter=ac.createDynamicsCompressor();
    limiter.threshold.value=-12;limiter.knee.value=16;limiter.ratio.value=5;
    limiter.attack.value=.008;limiter.release.value=.24;
    main.connect(limiter);limiter.connect(ac.destination);musicBus.connect(main);fx.connect(main);
    noisePCM=ac.createBuffer(1,Math.floor(ac.sampleRate*.75),ac.sampleRate);
    const samples=noisePCM.getChannelData(0);
    let prng=40823;
    for(let i=0;i<samples.length;i++){
      prng=(Math.imul(prng,1664525)+1013904223)|0;samples[i]=prng/2147483648;
    }
    timer=setInterval(schedule,35);
    return true;
  }
  function start() {
    if(muted||hidden())return Promise.resolve(false);
    try {
      if(!ac&&!setup())return Promise.resolve(false);
      // resume() is executed synchronously inside the invoking user gesture.
      const res=ac.state==='running'?Promise.resolve():ac.resume();
      return Promise.resolve(res).then(()=>{
        if(beat===0||next<ac.currentTime-.07)next=ac.currentTime+.036;
        setLevel();schedule();
        return ac.state==='running';
      }).catch(()=>false);
    } catch {return Promise.resolve(false);}
  }
  function flip() {
    muted=!muted;
    try{localStorage.setItem(key,muted?'1':'0');}catch{}
    setLevel();
    if(!muted)start();
    return muted;
  }
  function setZone(n) {
    const requested=Number(n);
    const clamped=Number.isFinite(requested)?Math.max(0,Math.min(3,Math.floor(requested))):0;
    if(clamped===0&&finished){finished=false;beat=0;layer=0;if(ac)next=ac.currentTime+.065;}
    zone=clamped;
  }
  const sfxTone=(f,t,d,v,end=f,type='sine')=>tone(type,f,t,d,v,fx,end);
  const sfxAir=(t,d,v,f,type,q)=>soundAir(t,d,v,f,type,fx,q);
  function stack(t,notes,gap=.067,d=.36,v=.138) {
    for(let i=0;i<notes.length;i++) bell(hz(notes[i]),t+i*gap,d,v,fx);
  }
  const cues={
    jump(t){sfxTone(176,t,.13,.20,557,'triangle');sfxAir(t,.12,.064,651,'bandpass');},
    land(t){sfxTone(112,t,.10,.118,62);sfxAir(t,.10,.17,530,'lowpass');},
    mint(t){sfxAir(t,.13,.21,1590,'bandpass');stack(t+.03,[74,81,86],.050,.44,.126);},
    rug(t){sfxAir(t,.19,.23,745,'bandpass');sfxTone(173,t,.21,.23,48,'triangle');sfxTone(320,t+.086,.18,.10,185,'triangle');},
    hit(t){sfxAir(t,.15,.18,450,'bandpass');sfxTone(174,t,.27,.25,47,'triangle');sfxTone(224,t+.065,.12,.11,199);},
    spin(t){sfxAir(t,.245,.21,1000,'bandpass',.72);sfxTone(150,t,.12,.12,385,'triangle');sfxTone(423,t+.075,.20,.092,180,'triangle');},
    collect(t){stack(t,[81,86,89],.053,.39,.148);},
    checkpoint(t){stack(t,[62,69,74,78,81],.071,.55,.105);},
    secret(t){stack(t,[76,79,83,88,91],.084,.58,.128);},
    gate(t){sfxAir(t,.54,.11,247,'lowpass');sfxTone(110,t,.30,.15,55,'triangle');stack(t+.24,[62,69,76],.117,.60,.115);},
    escape(t){sfxTone(223,t,.21,.17,420,'triangle');sfxTone(223,t+.228,.21,.17,420,'triangle');stack(t+.36,[62,65,68,74],.067,.33,.13);},
    win(t){
      finished=true;
      stack(t,[62,69,74,77,81,86,89,93,98],.088,.68,.135);
      sfxTone(73,t,.71,.12);sfxTone(110,t+.27,.64,.121);
      sfxTone(146,t+.65,.7,.123);
    },
    drown(t){
      sfxAir(t,.37,.22,800,'lowpass',1.0);sfxTone(232,t,.31,.22,46,'triangle');
      for(let i=0;i<5;i++)sfxTone(350+((i*179)%320),t+.046*i,.091,.065,110+((i*38)%119));
    },
    enemy(t){sfxAir(t,.13,.159,1200,'bandpass');sfxTone(341,t,.19,.151,107,'triangle');sfxTone(563,t+.042,.093,.092,248);}
  };
  function cue(n) {
    if (n==='win') finished=true;
    if (!ac||muted||hidden()||ac.state!=='running'||!Object.hasOwn(cues,n))return;
    const t=ac.currentTime+.012;
    if(t-(recent.get(n)??-Infinity)<(n==='land'?.17:.07))return;
    recent.set(n,t);cues[n](t);
  }
  doc.addEventListener('visibilitychange',()=>{
    setLevel(); if(ac&&!hidden()) {next=ac.currentTime+.04; schedule();}
  });
  env.addEventListener('pagehide',()=>{
    if(timer){clearInterval(timer);timer=undefined;}
    if(ac){void ac.suspend().catch(()=>{});}
  });
  env.addEventListener('pageshow',()=>{
    if(ac&&!timer){timer=setInterval(schedule,35);}
  });
  env.RugAudio=Object.freeze({start,toggle:flip,get muted(){return muted;},cue,setZone});
})();
