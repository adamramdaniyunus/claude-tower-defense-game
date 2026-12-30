/* =====================================================================
   MUSIK PENJAGA LEMBAH: semua suara dibuat lewat kode (Web Audio), tanpa file.
   Tiap lagu punya 16 birama: akor, melodi, pola iringan, bas, dan drum.
   Melodi ditulis "NADA:panjang", panjang dalam 1/16 ketukan (16 = satu birama).
   Lapisan drum dan melodi menguat saat gelombang berjalan, mereda saat jeda.
   ===================================================================== */
const MUSIK=(()=>{
const LAGU={
  menu:{bpm:92,akor:'Dm Bb F C Gm Dm A A Dm Bb F C Gm A Dm Dm',
    melodi:['D5:12 A4:4','F5:8 D5:8','C5:12 F5:4','E5:16','G5:8 Bb5:8','A5:12 F5:4','E5:8 C#5:8','A4:16','D5:6 E5:2 F5:8','F5:6 G5:2 Bb5:8','A5:12 C6:4','G5:8 E5:8','D5:6 E5:2 G5:8','A5:8 C#6:8','D6:16','-:16'],
    osti:[0,-1,2,-1,3,-1,2,-1,4,-1,2,-1,3,-1,2,-1],bas:'x.......x.......',kick:'x.........x.....',snare:'................',tom:'x..x..x.........',hat:'................',warna:'agung'},
  lembah:{bpm:132,akor:'Dm Bb F C Dm Bb Gm A Bb C Dm Dm Gm Dm A A',
    melodi:['D5:6 A4:2 D5:4 F5:4','F5:6 D5:2 Bb4:8','C5:6 A4:2 C5:4 F5:4','E5:8 G5:4 E5:4','A5:6 G5:2 F5:4 D5:4','F5:4 D5:4 Bb4:4 D5:4','G5:6 F5:2 D5:4 Bb4:4','A4:4 C#5:4 E5:8','D5:12 F5:4','E5:12 G5:4','A5:8 F5:8','D5:16','Bb5:8 A5:4 G5:4','A5:8 F5:4 D5:4','C#5:8 E5:8','A5:12 -:4'],
    osti:[0,0,2,0,3,0,2,0,0,0,2,0,3,2,1,2],bas:'x.x.x.x.x.x.x.x.',kick:'x.....x.x.......',snare:'....x.......x...',tom:'...........x..xx',hat:'x.x.x.x.x.x.x.x.',warna:'agung'},
  gurun:{bpm:126,akor:'E F E E Am F E E Am G F E Dm Am F E',
    melodi:['E5:4 F5:2 G#5:2 A5:4 G#5:4','A5:4 G#5:2 F5:2 C5:8','B4:4 E5:2 F5:2 G#5:4 F5:4','E5:12 -:4','C6:4 B5:2 A5:2 E5:8','A5:4 F5:4 C5:4 F5:4','G#5:4 F5:2 E5:2 B4:8','E5:12 -:4','A5:8 C6:4 B5:4','B5:8 D6:4 B5:4','A5:8 C6:4 A5:4','G#5:16','F5:6 E5:2 D5:4 F5:4','E5:6 D5:2 C5:4 E5:4','F5:4 A5:4 C6:8','B5:4 G#5:4 E5:8'],
    osti:[0,-1,0,2,-1,0,3,-1,0,2,-1,0,3,-1,2,1],bas:'x..x..x.x..x..x.',kick:'x.....x...x.....',snare:'...x..x....x..x.',tom:'x.......x.......',hat:'x.xxx.xxx.xxx.xx',warna:'suling'},
  salju:{bpm:112,akor:'Bm G D A Em G F# F# G A Bm D Em Bm F# F#',
    melodi:['F#5:8 D5:4 B4:4','D5:12 B4:4','A5:8 F#5:4 D5:4','E5:12 C#5:4','G5:6 F#5:2 E5:8','D5:4 B4:4 G5:8','F#5:8 C#5:8','A#4:8 C#5:8','B5:8 G5:8','C#6:8 A5:8','D6:12 C#6:4','A5:16','G5:4 B5:4 E6:8','D6:8 B5:8','C#6:8 A#5:8','F#5:16'],
    osti:[3,-1,4,-1,5,-1,4,-1,3,-1,4,-1,5,4,3,2],bas:'x.....x.x.......',kick:'x.......x.x.....',snare:'....x.......x...',tom:'..............xx',hat:'..x...x...x...x.',warna:'lonceng'},
  bos:{bpm:152,akor:'Cm Cm Ab Bb Cm Cm Db G Fm Cm Ab G Fm Ab G G',
    melodi:['C5:3 C5:3 Eb5:2 G5:8','F#5:4 G5:4 C5:8','Ab5:6 G5:2 Eb5:8','F5:4 D5:4 Bb4:8','C5:3 C5:3 Eb5:2 G5:4 C6:4','B5:4 C6:4 G5:8','Ab5:4 F5:4 Db5:8','D5:4 F5:4 B5:8','C6:8 Ab5:4 F5:4','G5:8 Eb5:8','C6:8 Eb5:4 Ab5:4','B5:12 G5:4','F5:4 Ab5:4 C6:8','Eb6:8 C6:8','D6:8 B5:8','G5:8 F5:4 D5:4'],
    osti:[0,0,3,0,0,2,0,1,0,0,3,0,2,0,1,0],bas:'xxx.xxx.xxx.xxx.',kick:'x..x..x.x..x..x.',snare:'....x.......x..x',tom:'x.......x.x.....',hat:'xxxxxxxxxxxxxxxx',warna:'agung'}};

const N={C:0,D:2,E:4,F:5,G:7,A:9,B:11},hz=m=>440*2**((m-69)/12);
const kelas=s=>(N[s[0]]+(s[1]==='#'?1:s[1]==='b'?-1:0)+12)%12;
const nadaKe=s=>{const m=s.match(/^([A-G][#b]?)(\d)$/);return kelas(m[1])+12*(+m[2]+1)};
function akorKe(s){const minor=s.endsWith('m'),r=kelas(s),b=r<9?48+r+12:48+r;return{bas:r<4?36+r:24+r,nada:[b,b+(minor?3:4),b+7,b+12,b+12+(minor?3:4),b+19]}}
// ubah tulisan lagu jadi daftar kejadian per langkah 1/16
for(const n in LAGU){const L=LAGU[n];L.A=L.akor.split(' ').map(akorKe);L.M=L.melodi.map(b=>{let p=0;const o={};b.split(' ').forEach(x=>{const [a,d]=x.split(':');if(a!=='-')o[p]=[nadaKe(a),+d];p+=+d});if(p!==16)console.warn('birama tidak pas',n,b);return o})}

/* ---- mesin suara: dipakai untuk memainkan langsung maupun merekam ---- */
function mesin(ctx,keluar){
  const G=(v,to)=>{const g=ctx.createGain();g.gain.value=v;g.connect(to);return g},utama=G(1,keluar);
  const komp=ctx.createDynamicsCompressor();komp.threshold.value=-16;komp.ratio.value=5;komp.attack.value=.003;komp.connect(utama);
  const lapis={pad:G(1,komp),bas:G(1,komp),osti:G(1,komp),lead:G(1,komp),drum:G(1,komp)};
  // gema untuk melodi dan iringan
  const d=ctx.createDelay(1),fb=G(.34,d),lp=ctx.createBiquadFilter();d.delayTime.value=.27;lp.type='lowpass';lp.frequency.value=2200;d.connect(lp);lp.connect(fb);const gema=G(.3,komp);lp.connect(gema);lapis.lead.connect(G(.5,d));lapis.osti.connect(G(.22,d));
  const pulsa=q=>{const n=24,re=new Float32Array(n),im=new Float32Array(n);for(let i=1;i<n;i++)im[i]=2/(i*Math.PI)*Math.sin(i*Math.PI*q);return ctx.createPeriodicWave(re,im)},P25=pulsa(.25),P12=pulsa(.125);
  const buf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),bd=buf.getChannelData(0);for(let i=0;i<bd.length;i++)bd[i]=Math.random()*2-1;
  function suara(t,f,dur,o){const a=ctx.createGain(),q=o.atk||.005,r=o.rel||.06;let out=a;a.gain.setValueAtTime(0.0001,t);a.gain.linearRampToValueAtTime(o.v,t+q);a.gain.setTargetAtTime(o.v*(o.sus??.7),t+q,o.dec||.08);a.gain.setTargetAtTime(0,t+dur,r);
    if(o.lp){const l=ctx.createBiquadFilter();l.type='lowpass';l.frequency.setValueAtTime(o.lp*(o.buka||1),t);l.frequency.exponentialRampToValueAtTime(o.lp,t+.18);l.Q.value=o.Q||.8;a.connect(l);out=l}out.connect(o.to);
    for(const [mul,det,w] of o.osc){const s=ctx.createOscillator();typeof w==='string'?s.type=w:s.setPeriodicWave(w);s.frequency.setValueAtTime(f*mul,t);s.detune.value=det;
      if(o.vib&&dur>.25){const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=5.4;lg.gain.setValueAtTime(0,t+.16);lg.gain.linearRampToValueAtTime(o.vib,t+.4);l.connect(lg);lg.connect(s.detune);l.start(t);l.stop(t+dur+r*5)}
      s.connect(a);s.start(t);s.stop(t+dur+r*5)}}
  function pukul(t,o){const g=ctx.createGain();g.gain.setValueAtTime(o.v,t);g.gain.exponentialRampToValueAtTime(.0008,t+o.d);g.connect(o.to||lapis.drum);
    if(o.f){const s=ctx.createOscillator();s.type=o.w||'sine';s.frequency.setValueAtTime(o.f,t);s.frequency.exponentialRampToValueAtTime(o.f2,t+o.d*.6);s.connect(g);s.start(t);s.stop(t+o.d+.02)}
    if(o.n){const s=ctx.createBufferSource(),b=ctx.createBiquadFilter();s.buffer=buf;b.type=o.n;b.frequency.setValueAtTime(o.nf,t);if(o.nf2)b.frequency.exponentialRampToValueAtTime(o.nf2,t+o.d);b.Q.value=o.q||.7;s.connect(b);b.connect(g);s.start(t,Math.random()*.5,o.d+.02)}}
  const W={agung:t=>[[1,-6,'sawtooth'],[1,7,P25],[.5,0,'sawtooth']],suling:()=>[[1,0,P12],[1,5,'triangle'],[2,-4,'sine']],lonceng:()=>[[1,0,'triangle'],[2,3,'sine'],[.5,-5,'sawtooth']]};
  function langkah(L,i,t){const bar=(i>>4)%16,s=i&15,sp=15/L.bpm,A=L.A[bar],putaran=i>>8;
    if(s===0){const pd=sp*16;[0,1,2].forEach(k=>suara(t,hz(A.nada[k]-(k===2?12:0)),pd*.96,{v:.036,atk:.12,rel:.18,sus:1,lp:1100,to:lapis.pad,osc:[[1,-9,'sawtooth'],[1,9,'sawtooth']]}))}
    if(L.bas[s]==='x'){const n=L===LAGU.bos?0:s%8===6?12:0;suara(t,hz(A.bas+n),sp*(L.bas[(s+1)&15]==='x'?.8:1.6),{v:.2,sus:.75,rel:.03,lp:420,buka:2.4,Q:2,to:lapis.bas,osc:[[1,0,'sawtooth'],[1,0,'triangle'],[.5,0,'sine']]})}
    const o=L.osti[s];if(o>=0){const lon=L.warna==='lonceng';suara(t,hz(A.nada[o]+(putaran%2&&!lon&&s%4===0?12:0)),sp*(lon?1.6:.55),{v:(s%4?.034:.05)*(lon?1.3:1),sus:lon?.25:.5,dec:.06,rel:lon?.16:.025,lp:lon?5200:2600,buka:1.8,to:lapis.osti,osc:lon?[[1,0,'triangle'],[3,4,'sine']]:[[1,0,P25],[1,8,P12]]})}
    const m=L.M[bar][s];if(m){suara(t,hz(m[0]),sp*m[1]*.94,{v:L.warna==='agung'?.062:.085,atk:.016,sus:.78,dec:.14,rel:.07,lp:3000,buka:1.6,vib:13,to:lapis.lead,osc:W[L.warna]()});
      if(putaran%2)suara(t,hz(A.nada.map(n=>n+12).filter(n=>n<m[0]-2).pop()||m[0]-12),sp*m[1]*.9,{v:.026,atk:.02,rel:.07,lp:2400,to:lapis.lead,osc:[[1,-5,P25]]})}
    const isi=bar%8===7&&s>=8;
    if(L.kick[s]==='x')pukul(t,{v:.62,d:.24,f:150,f2:42});
    if(L.snare[s]==='x')pukul(t,{v:.24,d:.17,f:210,f2:130,w:'triangle',n:'highpass',nf:1500});
    if(L.tom[s]==='x'||(isi&&s%2===0&&L.kick!=='x.........x.....'))pukul(t,{v:.46,d:.4,f:isi?170-(s-8)*9:104,f2:isi?80-(s-8)*4:52,n:'lowpass',nf:420});
    if(L.hat[s]==='x')pukul(t,{v:s%4===2?.05:.028,d:s%4===2?.07:.035,n:'highpass',nf:7500});
    if(bar%8===0&&s===0&&i>0)pukul(t,{v:.13,d:1.1,n:'highpass',nf:4200,nf2:2600})}
  function jingle(menang,t){const n=menang?[['D5',0,2],['D5',2,1],['D5',3,1],['F#5',4,3],['E5',7,1],['F#5',8,2],['A5',10,2],['D6',12,10]]:[['D5',0,4],['C5',4,4],['Bb4',8,4],['A4',12,4],['F4',16,4],['D4',20,12]],sp=menang?.125:.17;
    n.forEach(([a,p,d])=>{const f=hz(nadaKe(a));suara(t+p*sp,f,d*sp*.92,{v:.1,sus:.8,rel:.12,lp:3000,buka:1.5,vib:12,to:lapis.lead,osc:W.agung()});suara(t+p*sp,f/2,d*sp*.92,{v:.06,rel:.12,lp:1600,to:lapis.lead,osc:[[1,-5,P25]]})});
    (menang?[[0,'D'],[4,'D'],[8,'G'],[12,'D']]:[[0,'Dm'],[8,'Gm'],[16,'A'],[20,'Dm']]).forEach(([p,c],k,a)=>{const A=akorKe(c),d=((a[k+1]?.[0]??(menang?22:32))-p)*sp;[0,1,2].forEach(j=>suara(t+p*sp,hz(A.nada[j]),d*.95,{v:.04,atk:.03,rel:.25,sus:1,lp:1300,to:lapis.pad,osc:[[1,-8,'sawtooth'],[1,8,'sawtooth']]}));suara(t+p*sp,hz(A.bas),d*.9,{v:.2,rel:.1,lp:420,to:lapis.bas,osc:[[1,0,'sawtooth'],[.5,0,'sine']]});pukul(t+p*sp,{v:.5,d:.5,f:110,f2:48,n:'lowpass',nf:420})})}
  return{utama,lapis,langkah,jingle,pukul,buf}}

/* ---- pemutar ---- */
let ctx,M,E,efek,nama=null,L=null,i=0,kapan=0,pewaktu,tegang=-1,redup=false,vm=1,ve=1,ganti=0;
const halus=(p,v,d=.4)=>{p.cancelScheduledValues(ctx.currentTime);p.setTargetAtTime(v,ctx.currentTime,d)};
const volume=()=>{if(ctx){halus(M.utama.gain,vm*(redup?.32:1)*.7,.12);halus(efek.gain,ve,.05)}};
function siap(){if(ctx)return ctx.resume();ctx=new (self.AudioContext||self.webkitAudioContext)();M=mesin(ctx,ctx.destination);
  const k=ctx.createDynamicsCompressor();k.threshold.value=-14;k.ratio.value=6;k.connect(ctx.destination);efek=ctx.createGain();efek.connect(k);volume();tegang=-1;
  pewaktu=setInterval(()=>{if(!L||ctx.state!=='running')return;const now=ctx.currentTime;if(kapan<now)kapan=now+.05;while(kapan<now+.28){if(vm>0)M.langkah(L,i,kapan);i++;kapan+=15/L.bpm}},70);
  if(nama){const n=nama;nama=null;lagu(n)}}
function lagu(n){if(n===nama)return;nama=n;if(!ctx)return;const g=++ganti;halus(M.utama.gain,0,.09);setTimeout(()=>{if(g!==ganti)return;L=n?LAGU[n]:null;i=0;kapan=ctx.currentTime+.06;volume()},L?330:0)}
// 0 = tenang di antara gelombang, 1 = bertempur
function intens(v){if(v===tegang||!ctx)return;tegang=v;const l=M.lapis;halus(l.drum.gain,v?1:.0001,v?.25:.9);halus(l.lead.gain,v?1:.42,.7);halus(l.osti.gain,v?1:.7,.6);halus(l.bas.gain,v?1:.7,.6);halus(l.pad.gain,v?1:1.25,.6)}
const akhir=new Map(),jarang=(k,ms)=>{const n=performance.now();if(n-(akhir.get(k)||0)<ms)return true;akhir.set(k,n)};
/* ---- efek suara ---- */
function nada(f,d,type,v,to){if(!ctx||!ve||jarang(f+type,38))return;const o=ctx.createOscillator(),g=ctx.createGain(),b=ctx.createBiquadFilter(),t=ctx.currentTime;b.type='lowpass';b.frequency.value=type==='square'||type==='sawtooth'?3200:9000;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,to),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(b);b.connect(g);g.connect(efek);o.start();o.stop(t+d+.02)}
const EFEK={ledak:[{v:.34,d:.5,f:120,f2:34,n:'lowpass',nf:1400,nf2:160}],tembak:[{v:.26,d:.22,f:95,f2:40,n:'lowpass',nf:900}],panah:[{v:.05,d:.09,n:'bandpass',nf:3200,nf2:1200,q:1.6}],tebas:[{v:.06,d:.08,n:'highpass',nf:3000},{v:.03,d:.12,f:2100,f2:1500,w:'triangle'}],angin:[{v:.16,d:1.3,n:'bandpass',nf:350,nf2:1500,q:1.4}],api:[{v:.14,d:.7,n:'lowpass',nf:2600,nf2:300}],petir:[{v:.12,d:.2,n:'highpass',nf:2400,nf2:5200},{v:.12,d:.35,f:90,f2:40}]};
function bunyi(k){if(!ctx||!ve||jarang(k,k==='panah'||k==='tebas'?55:90))return;EFEK[k].forEach(o=>M.pukul(ctx.currentTime,{...o,to:efek}))}
return{LAGU,mesin,siap,lagu,intens,nada,bunyi,redup(v){if(v!==redup){redup=v;volume()}},atur(m,e){vm=m;ve=e;volume()},
  selesai(menang){if(!ctx){nama=null;return}nama=null;ganti++;L=null;tegang=-1;for(const k in M.lapis)halus(M.lapis[k].gain,1,.02);volume();if(vm)M.jingle(menang,ctx.currentTime+.25)},
  diam(v){if(ctx)v?ctx.suspend():ctx.resume()}}})();
