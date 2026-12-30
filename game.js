/* =====================================================================
   PENJAGA LEMBAH: aturan permainan. Gambar ada di aset.js.
   ===================================================================== */
{
/* ============ 1. ANGKA PERMAINAN: ubah di sini ============ */
const T=16,COLS=30,ROWS=21,K=3;                // ukuran tile, ukuran peta, skala gambar
const START_LIVES=20;
const LEVEL_SULIT={mudah:{name:'Mudah',tanpaKombo:1,hp:1,gold:280},normal:{name:'Normal',hp:1.95,gold:230},sulit:{name:'Sulit',hp:2.9,gold:230}};
const TOWERS={
  pemanah:{name:'Pemanah',cost:70,desc:'Cepat, bisa kena kelelawar',range:62,rate:.8,dmg:[7,12,20]},
  barak:{name:'Barak',cost:70,desc:'3 prajurit menahan musuh',range:46,rate:1,dmg:[4,7,11],hp:[45,75,120]},
  penyihir:{name:'Penyihir',cost:100,desc:'Sakit, menembus zirah',range:58,rate:1.5,dmg:[20,36,60]},
  meriam:{name:'Meriam',cost:125,desc:'Ledakan area, hanya darat',range:60,rate:2.6,dmg:[20,34,55]}};
// Cabang tingkat 4: tiap menara memilih satu dari dua spesialisasi.
const CABANG={
  pemanah:[{id:'jitu',name:'Penembak Jitu',cost:260,desc:'Satu tembakan sangat sakit dari jauh. Mengincar musuh berdarah terbanyak dan menembus setengah zirah.',range:122,rate:2.4,dmg:95},
    {id:'hujan',name:'Pemanah Hujan',cost:240,desc:'Menembak sampai 4 musuh sekaligus.',range:84,rate:.75,dmg:15}],
  penyihir:[{id:'petir',name:'Penyihir Petir',cost:300,desc:'Petir menyambar sampai 4 musuh yang berdekatan.',range:80,rate:1.5,dmg:62},
    {id:'kutuk',name:'Penyihir Kutukan',cost:280,desc:'Musuh yang kena menerima damage 35% lebih besar dari semua serangan selama 4 detik.',range:88,rate:1.1,dmg:56}],
  meriam:[{id:'mortir',name:'Mortir Raksasa',cost:340,desc:'Ledakan sangat besar dari jauh, tapi lambat.',range:104,rate:3.4,dmg:112,r:38},
    {id:'beruntun',name:'Meriam Beruntun',cost:320,desc:'Menembak terus dengan ledakan kecil.',range:78,rate:.9,dmg:34,r:18}],
  barak:[{id:'paladin',name:'Paladin',cost:260,desc:'Sangat tahan dan menyembuhkan semua teman di dekatnya.',dmg:13,hp:230},
    {id:'barbar',name:'Barbar',cost:250,desc:'Kapaknya mengenai semua musuh di sekitarnya.',dmg:24,hp:145}]};
const FOES={ // armor: bagian damage fisik yang ditahan
  lendir:{hp:26,speed:25,gold:5,dmg:2,armor:0},
  orc:{hp:58,speed:19,gold:9,dmg:5,armor:0},
  serigala:{hp:44,speed:42,gold:8,dmg:5,armor:0},
  kelelawar:{hp:38,speed:31,gold:8,dmg:0,armor:0,fly:1},
  zirah:{hp:120,speed:15,gold:16,dmg:8,armor:.55},
  dukun:{hp:85,speed:16,gold:18,dmg:4,armor:0,heal:14},   // menyembuhkan teman di sekitarnya
  // monster dengan sifat khusus; tiap satu punya combo menara yang cocok melawannya
  tameng:{hp:70,speed:17,gold:13,dmg:6,armor:0,sh:75},          // tameng menahan panah, rapuh oleh ledakan
  kerangka:{hp:40,speed:23,gold:6,dmg:5,armor:0,bangkit:1},     // bangkit sekali, kecuali kena ledakan atau api
  goblin:{hp:46,speed:36,gold:9,dmg:55,armor:0,sc:.85,bom:1},   // meledak begitu ditahan prajurit
  hantu:{hp:75,speed:20,gold:14,dmg:0,armor:0,hantu:1},         // menembus prajurit, hanya kena sihir dan api
  troll:{hp:260,speed:15,gold:26,dmg:13,armor:0,sc:1.3,pulih:.025}, // darahnya pulih terus kecuali ditandai atau terbakar
  golem:{hp:330,speed:11,gold:34,dmg:18,armor:.75,sc:1.25,batu:1},  // sangat keras, retak kalau dibekukan
  bos:{hp:1100,speed:10,gold:120,dmg:26,armor:.25,big:1,lives:10}};
// Combo menara: dua menara berbeda jenis yang berdekatan saling terhubung.
const JARAK_COMBO=84;                          // sekitar 5 kotak
const COMBO={
  'pemanah+penyihir':{id:'sihir',name:'Panah Sihir',desc:'Panah menembus zirah dan mengenai hantu.',warna:'#d79cf5',lawan:'hantu'},
  'meriam+pemanah':{id:'ledak',name:'Panah Peledak',desc:'Setiap panah keempat meledak.',warna:'#ff9a5c',lawan:'tameng'},
  'barak+pemanah':{id:'tandai',name:'Tandai Sasaran',desc:'Musuh yang ditahan prajurit kena panah 2,2 kali lipat dan tidak bisa pulih.',warna:'#ff6b5c',lawan:'troll'},
  'meriam+penyihir':{id:'beku',name:'Bom Beku',desc:'Ledakan memperlambat musuh. Golem yang beku jadi retak.',warna:'#7fd4ff',lawan:'golem'},
  'barak+penyihir':{id:'perisai',name:'Perisai Sihir',desc:'Prajurit punya perisai yang pulih sendiri.',warna:'#8fa8ff',lawan:'goblin'},
  'barak+meriam':{id:'bom',name:'Prajurit Bom',desc:'Setiap tebasan ketiga meledak, begitu juga prajurit yang tumbang.',warna:'#ffd65c',lawan:'kerangka'}};
// Combo musuh: dua monster yang berjalan berdekatan saling menguatkan sampai salah satunya mati atau dipisahkan angin.
const JARAK_MUSUH=44;                          // jarak untuk terhubung; putus kalau lebih dari 70
const KOMBO_MUSUH={
  'dukun+tameng':{id:'benteng',name:'Benteng Roh',desc:'Tameng yang pecah pulih lagi, dan dukun terlindung di baliknya.',lawan:'Pecahkan tamengnya dengan ledakan, atau pisahkan dengan angin Raka.',warna:'#7be04f'},
  'goblin+serigala':{id:'penunggang',name:'Goblin Penunggang',desc:'Goblin menunggangi serigala dan melompati semua prajurit.',lawan:'Tembak serigalanya. Goblin jatuh dan bisa ditahan lagi.',warna:'#fff36b'},
  'hantu+kerangka':{id:'arwah',name:'Kutukan Arwah',desc:'Kerangka terus bangkit selama hantunya masih ada.',lawan:'Kalahkan hantunya dengan sihir, atau bakar tulangnya.',warna:'#c9d8ff'},
  'golem+troll':{id:'kulit',name:'Kulit Batu',desc:'Troll jadi sekeras batu, dan golem ikut pulih.',lawan:'Pisahkan dengan angin Raka, atau pakai Penyihir dan api.',warna:'#4fd0c0'},
  'kelelawar+lendir':{id:'hujan',name:'Hujan Lendir',desc:'Kelelawar mengangkut lendir. Menara yang dilewati menembak lebih lambat.',lawan:'Jatuhkan kelelawarnya dengan Pemanah atau Laras.',warna:'#58d0c0'},
  'orc+zirah':{id:'barisan',name:'Barisan Perang',desc:'Berjalan lebih cepat, memukul lebih keras, dan orc ikut terlindung.',lawan:'Bekukan atau tahan mereka, lalu serang dengan sihir.',warna:'#ff6b5c'}};
const kombo=(a,b)=>KOMBO_MUSUH[[a,b].sort().join('+')];
const comboOf=(a,b)=>COMBO[[a,b].sort().join('+')];
const BUKU={
  lendir:['Lemah, tapi datang bergerombol.','Meriam'],orc:['Prajurit biasa.','Menara apa saja'],serigala:['Lari sangat cepat.','Barak untuk menahannya'],
  kelelawar:['Terbang melewati prajurit.','Pemanah, Penyihir, Laras'],zirah:['Zirahnya menahan panah dan tebasan.','Penyihir atau combo Panah Sihir'],dukun:['Menyembuhkan teman di sekitarnya.','Bunuh lebih dulu dengan Penyihir'],
  tameng:['Tamengnya menahan panah.','Combo Panah Peledak'],kerangka:['Bangkit lagi sekali setelah mati.','Ledakan, api, atau combo Prajurit Bom'],goblin:['Meledak begitu ditahan prajurit.','Combo Perisai Sihir, atau tembak dari jauh'],
  hantu:['Menembus prajurit. Senjata biasa hampir tidak terasa.','Penyihir, api Laras, atau combo Panah Sihir'],troll:['Darahnya pulih terus.','Api Laras atau combo Tandai Sasaran'],golem:['Sangat keras dan lambat.','Combo Bom Beku, lalu serang bersama'],
  bos:['Darahnya sangat banyak. Kalau lolos, hilang 10 nyawa.','Badai Api dan semua combo']};
const HERO={xp:[0,8,22,45,80],spin:9,           // spin: jeda jurus putar otomatis Raka
  raka:{name:'Kapten Raka',art:'pahlawan',hp:[150,190,235,285,340],dmg:[12,16,21,27,34]},
  laras:{name:'Laras',art:'laras',hp:[95,120,150,185,225],dmg:[8,11,15,20,26],range:64}};
// Jurus pahlawan, keluar otomatis dari posisi mereka. Combo: angin yang menyentuh api berubah jadi Badai Api.
const JURUS={angin:{cd:14,jangkau:78,lama:3.2,laju:44,dorong:38,dmg:[10,13,17,22,28]},   // dmg per detik
  api:{cd:13,jangkau:84,lama:6,r:20,bakar:[6,8,11,14,18]},                                // bakar: damage per detik
  badai:{kali:2.2,lama:2}};                                                    // pengali damage dan tambahan detik
// Peta. paths: jalur musuh (satuan tile). plots: pojok kiri atas lahan 2x2.
// waves: tiap gelombang berisi [musuh, jumlah, jarak detik, mulai detik]
const MAPS=[
  {name:'Lembah Hijau',mood:'lembah',paths:[[[-1,4],[8,4],[8,9],[3,9],[3,15],[14,15],[14,4],[21,4],[21,14],[31,14]]],
   plots:[[1,5],[4,5],[9,3],[9,7],[5,10],[0,11],[6,12],[10,12],[11,8],[11,5],[15,1],[16,5],[15,10],[18,8],[18,12],[22,7],[24,11],[23,15],[8,16]],
   water:(c,r)=>(c>=25&&r<=6)||(c>=26&&r<=8),hero:[[8,7],[5,9]],
   waves:[[['lendir',9,1.2,0]],[['orc',8,1.5,0],['lendir',7,.9,8]],[['kerangka',10,1.1,0],['kelelawar',6,1.1,7]],[['lendir',12,1.1,0],['kelelawar',9,1.4,0],['tameng',4,2,8]],[['orc',12,1.1,0],['zirah',6,2.2,0]],[['goblin',8,1.5,0],['serigala',8,1.5,0],['dukun',2,3,8]],[['kerangka',18,.6,0],['hantu',5,2.1,0],['zirah',5,1.7,9]],[['tameng',9,1.5,0],['dukun',5,2.6,0],['kelelawar',12,.7,12]],[['hantu',6,1.6,0],['kerangka',14,.7,0],['goblin',9,1.2,10],['serigala',9,1.2,10]],[['orc',14,.8,0],['zirah',10,1.1,0],['bos',1,1,9],['tameng',7,1.4,11],['dukun',4,2.4,11],['lendir',14,.8,18],['kelelawar',14,.8,18]]]},
  {name:'Gurun Merah',keras:.9,mood:'gurun',paths:[[[-1,15],[5,15],[5,4],[12,4],[12,14],[19,14],[19,5],[26,5],[26,12],[31,12]]],
   plots:[[2,12],[2,8],[2,5],[6,5],[6,9],[6,13],[9,6],[9,10],[7,1],[13,6],[13,10],[16,7],[16,11],[14,15],[20,7],[20,11],[21,2],[23,7],[23,10],[27,8],[27,13]],
   water:(c,r)=>r>=17&&c<=9,hero:[[5,10],[5,7]],
   waves:[[['serigala',8,1.2,0]],[['kerangka',12,1,0],['serigala',7,.9,8]],[['goblin',9,1.3,0],['serigala',9,1.3,0]],[['troll',3,4,0],['orc',12,.9,3]],[['golem',3,4,0],['troll',3,4,0]],[['kelelawar',16,.8,0],['lendir',16,.8,0],['tameng',7,1.4,6],['dukun',4,2.4,6]],[['kerangka',24,.5,0],['hantu',7,1.7,0]],[['orc',14,.8,0],['zirah',9,1.2,0],['goblin',9,1.1,9],['serigala',9,1.1,9]],[['golem',5,3,0],['troll',5,3,0],['hantu',6,1.6,10],['kerangka',12,.8,10]],[['goblin',12,.9,0],['serigala',12,.9,0],['bos',1,1,8],['troll',4,3,10],['golem',4,3,10],['orc',12,.8,16],['zirah',7,1.4,16]]]},
  {name:'Puncak Salju',keras:.75,mood:'salju',paths:[[[-1,4],[9,4],[9,10],[16,10],[16,5],[23,5],[23,13],[31,13]],[[-1,16],[9,16],[9,10],[16,10],[16,5],[23,5],[23,13],[31,13]]],
   plots:[[2,5],[5,5],[2,13],[5,13],[6,8],[6,11],[10,3],[10,6],[13,6],[10,11],[13,11],[17,6],[17,9],[20,7],[20,10],[18,2],[24,9],[24,14],[27,10]],
   water:(c,r)=>c>=12&&c<=19&&r>=14&&r<=17,hero:[[11,10],[9,8]],
   waves:[[['kerangka',12,1,0]],[['serigala',14,.8,0],['lendir',12,.6,6]],[['hantu',7,1.6,0],['kerangka',12,.9,0]],[['golem',3,4,0],['kelelawar',12,.9,4],['lendir',12,.9,4]],[['tameng',12,1.1,0],['dukun',6,2.2,0]],[['troll',4,3,0],['golem',4,3,0],['goblin',8,1.1,8],['serigala',8,1.1,8]],[['hantu',12,1,0],['kerangka',22,.5,0]],[['orc',18,.7,0],['zirah',12,1,0],['kelelawar',14,.8,8],['lendir',14,.8,8]],[['troll',6,2.2,0],['golem',6,2.2,0],['tameng',10,1.1,8],['dukun',5,2.2,8]],[['zirah',10,1.1,0],['orc',12,.9,0],['bos',2,12,8],['golem',4,3,8],['troll',4,3,8],['hantu',8,1.2,14],['kerangka',14,.7,14],['goblin',10,1,18],['serigala',10,1,18]]]}];

const $=i=>document.getElementById(i),mk=ASET.mk;
const put=(c,img,...a)=>{const q=c.getContext('2d');q.clearRect(0,0,c.width,c.height);q.drawImage(img,...(a.length?a:[0,0]))};
const JEDA_GELOMBANG=20;                       // detik sebelum gelombang berikutnya datang sendiri

/* ============ 2. MENYUSUN PETA DARI TILE ============ */
let M;                                         // peta yang sedang aktif
function loadMap(id){
  const m=MAPS[id],B=ASET.SUASANA[m.mood];
  const onRoad=(c,r)=>m.paths.some(P=>P.some((p,i)=>{const q=P[i+1];if(!q)return false;const x=c+.5,y=r+.5;return x>Math.min(p[0],q[0])-1&&x<Math.max(p[0],q[0])+1&&y>Math.min(p[1],q[1])-1&&y<Math.max(p[1],q[1])+1}));
  const kind=(c,r)=>onRoad(c,r)?'road':m.water(c,r)?'water':'grass';
  // autotile: pilih potongan berdasarkan tetangga yang berbeda jenis
  const key=(c,r)=>{const k=kind(c,r);if(k==='grass'){const h=(c*73+r*151+c*r*31)%11;return 'grass'+(h<6?0:h<8?1:h<10?2:3)}
    const s=(a,b)=>kind(Math.max(0,Math.min(COLS-1,a)),Math.max(0,Math.min(ROWS-1,b)))===k,e=[s(c,r-1),s(c+1,r),s(c,r+1),s(c-1,r)],q=[s(c-1,r-1),s(c+1,r-1),s(c+1,r+1),s(c-1,r+1)];
    return k+e.map(v=>+!v).join('')+[e[0]&&e[3]&&!q[0],e[0]&&e[1]&&!q[1],e[2]&&e[1]&&!q[2],e[2]&&e[3]&&!q[3]].map(Number).join('')};
  const tiles=new Map(),cells=[];
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const k=key(c,r);if(!tiles.has(k))tiles.set(k,{img:ASET.tile(k,B),n:0});tiles.get(k).n++;cells.push(k)}
  const bg=mk(COLS*T,ROWS*T),bx=bg.getContext('2d');cells.forEach((k,i)=>bx.drawImage(tiles.get(k).img,i%COLS*T,(i/COLS|0)*T));
  const inPlot=(c,r)=>m.plots.some(p=>c>=p[0]&&c<=p[0]+1&&r>=p[1]-1&&r<=p[1]+2),decor=[];
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const h=(c*97+r*57+c*r*13)%100;
    if(kind(c,r)==='grass'&&!inPlot(c,r)&&!onRoad(c,r-1)&&!(c>COLS-4&&onRoad(c,r+1))&&h<(r===0||r>=ROWS-3?62:26))decor.push([c,r,ASET.DEKOR[B.dekor[h%3]]])}
  const px=m.paths.map(P=>P.map(p=>[p[0]*T,p[1]*T]));
  // sisa jarak dari tiap titik ke gerbang
  const rest=px.map(P=>{const L=Array(P.length).fill(0);for(let i=P.length-2;i>=0;i--)L[i]=L[i+1]+Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);return L});
  M={...m,id,B,tiles,cells,bg,decor,px,rest,exit:px[0].at(-1)[1]}}

/* ============ 3. KEADAAN PERMAINAN ============ */
let G,diff='normal',best={};
try{best=JSON.parse(localStorage.getItem('penjaga-lembah'))||{}}catch{}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function trooper(o){return{cd:0,t:0,foe:null,dead:0,left:false,x:o.hx,y:o.hy,...o,hp:o.max}}
function reset(demo=false){
  closeRing();
  G={gold:LEVEL_SULIT[diff].gold,lives:START_LIVES,wave:0,time:0,speed:G?.speed||1,paused:false,over:false,running:false,queue:[],foes:[],towers:[],troops:[],shots:[],fx:[],dead:[],sel:-1,aim:null,cdM:0,cdR:0,lane:0,demo,timer:null,prev:null};
  G.fires=[];G.winds=[];G.cdA=0;G.cdF=0;G.combo=0;
  G.heroes=['raka','laras'].map((k,i)=>trooper({...HERO[k],hx:M.hero[i][0]*T,hy:M.hero[i][1]*T,max:HERO[k].hp[0],hp:HERO[k].hp[0],dmg:HERO[k].dmg[0],key:k,hero:1,lv:0,xp:0,spin:3}));G.troops.push(...G.heroes)}
// suara: 0 mati, 1 pelan, 2 penuh. Musik dan efek diatur terpisah
let vol={m:2,e:2};try{const v=JSON.parse(localStorage.getItem('penjaga-lembah-suara'));if(v&&[0,1,2].includes(v.m)&&[0,1,2].includes(v.e))vol=v}catch{}
const aturSuara=()=>MUSIK.atur([0,.45,1][vol.m],[0,.45,1][vol.e]);aturSuara();
function putarSuara(k){vol[k]=(vol[k]+2)%3;aturSuara();try{localStorage.setItem('penjaga-lembah-suara',JSON.stringify(vol))}catch{}ui()}
function beep(f,d=.08,type='square',v=.03,to=f){if(!G.demo)MUSIK.nada(f,d,type,v,to)}
const bunyi=k=>{if(!G.demo)MUSIK.bunyi(k)};
// pilih lagu sesuai keadaan permainan
function pilihLagu(){if(G.over)return;MUSIK.lagu(G.demo?'menu':G.foes.some(e=>e.big)?'bos':M.mood);MUSIK.intens(G.demo||G.running?1:0);MUSIK.redup(!G.demo&&!!screen)}
let sayT=0;const say=(s,t=2.2)=>{if(G.demo)return;$('say').textContent=s;sayT=t};

function spawn(type,lane){kenalkan(type);const f=FOES[type],ox=(Math.random()-.5)*12,oy=(Math.random()-.5)*10,path=(lane??G.lane++)%M.px.length,hp=Math.round(f.hp*LEVEL_SULIT[diff].hp*(M.keras||1)),p=M.px[path][0];
  const sh=f.sh?Math.round(f.sh*LEVEL_SULIT[diff].hp*(M.keras||1)):0;
  G.foes.push({type,...f,sc:f.sc||(f.big?1.6:1),hp,max:hp,sh,shMax:sh,slow:0,mark:0,down:0,path,seg:1,ox,oy,x:p[0]+ox,y:p[1]+oy,left:false,t:Math.random()*9,hit:0,cd:0,hc:2,gone:0})}
const canCall=()=>!G.over&&G.wave<M.waves.length&&(!G.running||!G.queue.length);
function nextWave(){if(!canCall())return;
  const bonus=G.running?25:Math.ceil(G.timer||0);G.timer=null;if(bonus){G.gold+=bonus;puff(20,M.px[0][0][1],'#ffd65c',10)}
  M.waves[G.wave].forEach(([ty,n,gap,at])=>{for(let i=0;i<n;i++)G.queue.push({ty,at:G.time+at+i*gap,lane:i})});
  G.wave++;G.running=true;say(G.wave===M.waves.length?'Gelombang terakhir: Raja Orc datang!':bonus?'Dipanggil lebih awal, +'+bonus+' emas':'Gelombang '+G.wave);beep(220,.35,'sawtooth',.04,330);ui()}
function nearRoad(t){let best=null;for(const P of M.px)for(let i=0;i<P.length-1;i++){const [a,b]=P[i],[c,d]=P[i+1],L=(c-a)**2+(d-b)**2,u=Math.max(0,Math.min(1,((t.x-a)*(c-a)+(t.y-b)*(d-b))/L)),p={x:a+u*(c-a),y:b+u*(d-b)};if(!best||dist(p,t)<dist(best,t))best=p}return best}
const SLOT=[[-8,-3],[8,-3],[0,6]];              // posisi 3 prajurit di sekitar bendera
function setRally(t,x,y){let p=nearRoad({x,y});if(dist(p,t)>72){say('Terlalu jauh dari barak');return}t.rally=p;G.troops.filter(s=>s.home===t).forEach((s,i)=>{s.hx=p.x+SLOT[i][0];s.hy=p.y+SLOT[i][1];s.foe=null;s.march=true});G.fx.push({k:'ring',x:p.x,y:p.y,vx:0,vy:0,l:.6,m:.6});beep(600,.08,'triangle',.04,800)}
function build(i,type,free,lv=0,cab=0){const d=TOWERS[type];if(!free){if(G.gold<d.cost)return;G.gold-=d.cost;beep(160,.12,'square',.04,320)}
  const [c,r]=M.plots[i],t={i,type,lv,cab,x:(c+1)*T,y:(r+1)*T,cd:0};G.towers.push(t);
  if(type==='barak'){const p=t.rally=nearRoad(t);SLOT.forEach(([a,b])=>G.troops.push(trooper({art:'prajurit',home:t,hx:p.x+a,hy:p.y+b,max:1,dmg:1})));latih(t)}
  puff(t.x,t.y+8,'#e8dcc0',10);sambung(t,calon(type,t,t)[0],free);ui()}
// angka menara saat ini, sudah termasuk tingkat dan cabangnya
function stat(t){const d=TOWERS[t.type],c=t.lv>2&&CABANG[t.type][t.cab];return c?{...d,...c}:{...d,dmg:d.dmg[t.lv],hp:d.hp?.[t.lv],range:d.range+t.lv*6}}
const cabangId=t=>t.lv>2?CABANG[t.type][t.cab].id:null;
const gambar=t=>ASET.tower[t.type][t.lv>2?3+t.cab:t.lv];
const upCost=(t,cab=0)=>t.lv>1?CABANG[t.type][cab].cost:Math.round(TOWERS[t.type].cost*(t.lv?1.8:1.2)/5)*5;
const worth=t=>{let s=TOWERS[t.type].cost;for(let l=0;l<t.lv;l++)s+=upCost({type:t.type,lv:l},t.cab);return Math.round(s*.6)};
function latih(t){const s=stat(t);G.troops.forEach(p=>{if(p.home===t){p.max=s.hp;p.dmg=s.dmg;p.art=cabangId(t)||'prajurit';if(!p.dead)p.hp=p.max}})}
function upgrade(t,cab=0){const c=upCost(t,cab);if(t.lv>2||G.gold<c)return;G.gold-=c;t.lv++;if(t.lv>2){t.cab=cab;combo(CABANG[t.type][cab].name+'!',t.x,t.y,1);puff(t.x,t.y-10,'#ffffff',18)}
  beep(330,.2,'square',.04,t.lv>2?990:660);puff(t.x,t.y,'#ffd65c',14);latih(t);ui()}
function sell(t){const m=putus(t);G.gold+=worth(t);G.towers=G.towers.filter(a=>a!==t);G.troops=G.troops.filter(s=>s.home!==t);if(m)sambung(m,calon(m.type,m,m)[0]);puff(t.x,t.y,'#b9bcae',12);beep(300,.15,'square',.03,150);ui()}
function puff(x,y,col,n=6){for(let i=0;i<n;i++)G.fx.push({k:'dot',x,y,vx:(Math.random()-.5)*50,vy:-Math.random()*45,l:.5,m:.5,col})}
const text=(s,x,y,col='#ffd65c')=>G.fx.push({k:'txt',s,x,y,col,vx:0,vy:-14,l:.9,m:.9});
const corpse=(o,type)=>G.dead.push({type,x:o.x,y:o.y,left:o.left,l:1.1,sc:o.sc||1});
function hurt(e,dmg,o={}){if(e.hp<=0)return;
  const panas=o.boom||o.burn;
  if(e.down){if(e.kom==='arwah'?!o.burn:!panas)return;e.down=0;e.hp=0}                 // tulang yang tergeletak hancur oleh ledakan atau api
  else{
    if(e.kutuk>0)dmg*=1.35;
    if(e.hantu&&!o.magic)dmg*=.08;
    if(e.batu&&e.slow>0)dmg*=1.8;else if(!o.magic)dmg*=1-armorOf(e)*(o.tembus?.5:1);
    if(e.kom==='benteng'&&e.type==='dukun'&&e.mate.sh>0)dmg*=.35;
    if(e.sh>0&&!o.burn){e.sh-=dmg*(o.boom?3:o.arrow?.35:1);e.hit=.09;if(e.sh<=0){e.sh=0;text('Tameng pecah!',e.x,e.y-24,'#c3cedb');puff(e.x+6,e.y-8,'#9a6a3c',12)}return}
    e.hp-=dmg}
  if(e.hp<=0&&e.type==='kerangka'&&(e.kom==='arwah'?!o.burn:e.bangkit&&!panas)){e.bangkit=0;e.down=e.kom==='arwah'?1.5:2.2;e.hp=e.max*.5;e.burn=0;puff(e.x,e.y-4,'#fff8e8',8);return}
  if(!o.diam)e.hit=.09;
  if(e.hp<=0){G.gold+=e.gold;corpse(e,e.type);text('+'+e.gold,e.x,e.y-16);beep(180,.09,'triangle',.05,70);
    for(const h of G.heroes)if(o.hero===h||(!h.dead&&dist(h,e)<46)){h.xp+=o.hero===h?2:1;while(h.lv<4&&h.xp>=HERO.xp[h.lv+1])heroUp(h)}}}
function heroUp(h){h.lv++;h.max=HERO[h.key].hp[h.lv];h.dmg=HERO[h.key].dmg[h.lv];if(!h.dead)h.hp=h.max;text('Naik tingkat!',h.x,h.y-26,'#c8f6ff');puff(h.x,h.y-8,'#c8f6ff',16);beep(440,.35,'square',.04,990)}

/* --- jurus angin dan api --- */
const [raka,laras]=[()=>G.heroes[0],()=>G.heroes[1]];
function ignite(e,t=2.5){e.burn=Math.max(e.burn||0,t);e.bd=JURUS.api.bakar[laras().lv]}
function addFire(x,y,r=JURUS.api.r,l=JURUS.api.lama){if(G.fires.length<40)G.fires.push({x,y,r,l,m:l,t:Math.random()*9})}
function castFire(x,y){const h=laras(),p=nearRoad({x,y});if(h.dead)return;h.act=.4;h.left=p.x<h.x;G.cdF=JURUS.api.cd;
  [[0,0],[-9,3],[9,-3]].forEach(([a,b],i)=>G.shots.push({k:'api',sx:h.x,sy:h.y-12,x:h.x,y:h.y-12,tx:p.x+a,ty:p.y+b,t:-i*.12,main:!i}));bunyi('api')}
// angin puyuh muncul di jalan lalu berjalan melawan arah musuh
function castWind(x,y){const h=raka();if(h.dead)return;let b=null;M.px.forEach((P,pi)=>{for(let i=0;i<P.length-1;i++){const [a,c]=P[i],[d,f]=P[i+1],L=(d-a)**2+(f-c)**2,u=Math.max(0,Math.min(1,((x-a)*(d-a)+(y-c)*(f-c))/L)),q={x:a+u*(d-a),y:c+u*(f-c)},s=dist(q,{x,y});if(!b||s<b.s)b={...q,s,path:pi,seg:i}}});
  h.act=.4;h.left=b.x<h.x;G.cdA=JURUS.angin.cd;G.winds.push({x:b.x,y:b.y,path:b.path,seg:b.seg,l:JURUS.angin.lama,t:0,tick:0,drop:0,fire:false});puff(b.x,b.y,'#e8fbff',12);bunyi('angin')}
function pushBack(e,m){const P=M.px[e.path],p=P[e.seg-1],dx=p[0]+e.ox-e.x,dy=p[1]+e.oy-e.y,d=Math.hypot(dx,dy);if(d<=m){if(e.seg>1)e.seg--}else{e.x+=dx/d*m;e.y+=dy/d*m}}
function combo(s,x,y,menara){if(!menara)G.combo++;G.fx.push({k:'combo',s,x:Math.max(50,Math.min(COLS*T-50,x)),y:Math.max(52,y-34),vx:0,vy:-9,l:1.5,m:1.5});beep(330,.5,'sawtooth',.05,1200)}
// kapan pahlawan memakai jurusnya
function autoJurus(dt){const a=raka(),b=laras(),ground=G.foes.filter(e=>!e.fly&&e.x>6);
  // Laras membakar titik yang paling ramai di dalam jangkauannya
  if(!G.cdF&&!b.dead&&!b.march){let best=null,n=0;for(const e of ground){if(dist(e,b)>JURUS.api.jangkau)continue;const c=ground.reduce((s,o)=>s+(dist(o,e)<24?(o.big?4:1):0),0);if(c>n){n=c;best=e}}
    if(n>=3||(best&&(G.tF=(G.tF||0)+dt)>3)){G.tF=0;text('Hujan Api!',b.x,b.y-26,'#ffb08a');castFire(best.x,best.y)}}
  // Raka melepas angin saat musuh mendekat; kalau Laras hampir siap, ia menunggu apinya dulu supaya jadi combo
  if(!G.cdA&&!a.dead&&!a.march){const near=ground.filter(e=>dist(e,a)<JURUS.angin.jangkau),n=near.reduce((s,e)=>s+(e.big?4:1),0);
    if(n){G.tA=(G.tA||0)+dt;const fire=G.fires.some(f=>f.r>15&&dist(f,a)<JURUS.angin.jangkau+10),soon=!b.dead&&dist(a,b)<JURUS.api.jangkau+40&&(G.cdF<4||G.shots.some(s=>s.k==='api'));
      if(fire||(!soon&&n>=3)||G.tA>5){G.tA=0;text('Angin Puyuh!',a.x,a.y-26,'#c8f6ff');G.fx.push({k:'spin',x:a.x,y:a.y-6,vx:0,vy:0,l:.35,m:.35});castWind(a.x,a.y)}}}}
function stepJurus(dt){autoJurus(dt);
  G.cdA=Math.max(0,G.cdA-dt);G.cdF=Math.max(0,G.cdF-dt);
  for(const f of G.fires){f.l-=dt;f.t+=dt;for(const e of G.foes)if(!e.fly&&dist(e,f)<f.r+3)ignite(e)}
  G.fires=G.fires.filter(f=>f.l>0);
  for(const w of G.winds){w.l-=dt;w.t+=dt;const P=M.px[w.path],p=P[w.seg],dx=p[0]-w.x,dy=p[1]-w.y,d=Math.hypot(dx,dy),m=JURUS.angin.laju*dt;
    if(d<=m){if(w.seg>0)w.seg--;else w.l=0}else{w.x+=dx/d*m;w.y+=dy/d*m}
    if(!w.fire&&G.fires.some(f=>dist(f,w)<f.r+8)){w.fire=true;w.l+=JURUS.badai.lama;combo('Badai Api!',w.x,w.y);puff(w.x,w.y-10,'#ffd65c',18)}
    if(w.fire&&(w.drop-=dt)<=0){w.drop=.45;addFire(w.x,w.y,11,2.4)}
    w.tick-=dt;const hit=w.tick<=0;if(hit)w.tick=.25;
    for(const e of G.foes)if(dist(e,w)<(w.fire?23:17)){if(e.mate){text('Terpisah!',e.x,e.y-26,'#cfeefa');pisah(e,5)}pushBack(e,JURUS.angin.dorong*dt*(e.big?.35:1));
      if(hit)hurt(e,JURUS.angin.dmg[raka().lv]*.25*(w.fire?JURUS.badai.kali:1),{magic:1,hero:raka()});if(w.fire){ignite(e,3.5);if(e.down)hurt(e,1,{burn:1,hero:laras()})}}}
  G.winds=G.winds.filter(w=>w.l>0);
  for(const e of G.foes)if(e.burn>0){e.burn-=dt;e.bt=(e.bt||0)-dt;if(e.bt<=0){e.bt=.4;hurt(e,e.bd*.4,{magic:1,burn:1,hero:laras(),diam:1});G.fx.push({k:'dot',x:e.x+(Math.random()-.5)*8,y:e.y-8,vx:0,vy:-34,l:.4,m:.4,col:'#ff7a3d'})}}}
function boom(x,y,r,dmg,o={}){G.fx.push({k:'boom',x,y,r,l:.3,m:.3,vx:0,vy:0,es:o.beku});bunyi('ledak');G.foes.forEach(e=>{if(!e.fly&&dist(e,{x,y})<r+4){if(o.beku)e.slow=2.6;hurt(e,dmg,{boom:1,hero:o.hero})}})}
/* --- combo musuh: menghubungkan dan memisahkan monster --- */
function gabung(a,b){const k=kombo(a.type,b.type);a.mate=b;b.mate=a;a.kom=b.kom=k.id;a.komW=b.komW=k.warna;
  const z=t=>a.type===t?a:b;
  if(k.id==='penunggang'){z('goblin').bonceng=true;a.lompat=b.lompat=true}
  if(k.id==='hujan'){z('lendir').bonceng=true;z('lendir').fly=1}
  G.troops.forEach(s=>{if((s.foe===a||s.foe===b)&&(s.foe.lompat||s.foe.fly))s.foe=null});
  G.cap??={};if(!(G.time-G.cap[k.id]<7)){G.cap[k.id]=G.time;text(k.name+'!',a.x,a.y-28,k.warna)}
  kenalkan('c:'+k.id)}
function pisah(e,t=0){const o=e.mate;for(const a of[e,o]){if(!a)continue;if(a.kom==='hujan'&&a.type==='lendir')a.fly=0;a.mate=a.kom=null;a.bonceng=a.lompat=false;a.putus=t}}
function stepKombo(dt){
  for(const e of G.foes){if(e.putus>0)e.putus-=dt;const m=e.mate;if(m&&(m.hp<=0||m.gone||dist(e,m)>70))pisah(e,1)}
  if(LEVEL_SULIT[diff].tanpaKombo||(G.tK=(G.tK||0)-dt)>0)return;G.tK=.25;
  for(const e of G.foes){if(e.mate||e.putus>0||e.down||e.x<4||e.busy)continue;let b=null,bs=JARAK_MUSUH;
    for(const o of G.foes)if(!o.mate&&!(o.putus>0)&&!o.down&&o.x>=4&&!o.busy&&kombo(e.type,o.type)){const d=dist(e,o);if(d<bs){bs=d;b=o}}
    if(b)gabung(e,b)}}
const armorOf=e=>e.kom==='kulit'&&e.type==='troll'?.55:e.kom==='barisan'?Math.max(.35,e.armor):e.armor;
/* --- prajurit terluka, tumbang, dan efek combo barak --- */
function hitTroop(s,d){if(s.dead)return;s.hit=.09;s.shT=3;if(s.sh>0){const a=Math.min(s.sh,d);s.sh-=a;d-=a;if(s.sh<=0)puff(s.x,s.y-8,'#8fa8ff',8)}s.hp-=d;
  if(s.hp<=0){const bom=s.home?.combo?.id==='bom';s.dead=s.hero?16:bom?5:9;s.foe=null;s.march=false;corpse(s,s.art);if(s.hero)say(s.name+' tumbang, kembali 16 detik lagi');if(bom)boom(s.x,s.y,28,35+s.home.lv*25)}}
/* --- menghubungkan menara --- */
const calon=(type,p,self)=>G.towers.filter(o=>o!==self&&o.type!==type&&(!o.mate||o.mate===self)&&dist(o,p)<=JARAK_COMBO).sort((a,b)=>dist(a,p)-dist(b,p));
function putus(t){const m=t.mate;for(const a of[t,m])if(a){a.mate=null;a.combo=null}return m}
function sambung(a,b,diam){if(!b)return;a.mate=b;b.mate=a;a.combo=b.combo=comboOf(a.type,b.type);if(!diam)combo(a.combo.name+'!',(a.x+b.x)/2,(a.y+b.y)/2+26,1)}
function gantiPasangan(t){const c=calon(t.type,t,t),i=c.indexOf(t.mate);putus(t);sambung(t,c[i+1])}
// petir Penyihir Petir: melompat ke musuh terdekat, makin lemah tiap lompatan
function sambar(t,e,dmg){const kena=[];let a={x:t.x,y:t.y-34};while(e&&kena.length<4){const c={x:e.x,y:e.y-(e.fly?20:8)};G.fx.push({k:'petir',x:a.x,y:a.y,x2:c.x,y2:c.y,r:Math.random()*9,vx:0,vy:0,l:.22,m:.22});kena.push(e);const p=e;hurt(e,dmg*.78**(kena.length-1),{magic:1});puff(c.x,c.y,'#fff36b',4);a=c;e=G.foes.filter(o=>o.hp>0&&!o.down&&!kena.includes(o)&&dist(o,p)<50).sort((u,v)=>dist(u,p)-dist(v,p))[0]}bunyi('petir')}
function meteor(x,y){for(let i=0;i<5;i++)G.shots.push({k:'meteor',x:x+(Math.random()-.5)*34,y:y+(Math.random()-.5)*22,l:.5+i*.17});G.cdM=40}
function reinforce(x,y){[-7,7].forEach(a=>G.troops.push(trooper({art:'relawan',hx:x+a,hy:y,max:55,dmg:6,life:18})));puff(x,y,'#fff8e8',8);G.cdR=25}
function moveHero(h,x,y){const p=nearRoad({x,y});h.hx=Math.max(8,Math.min(COLS*T-20,p.x));h.hy=p.y;h.foe=null;h.march=true;G.fx.push({k:'ring',x:h.hx,y:h.hy,vx:0,vy:0,l:.6,m:.6});beep(600,.08,'triangle',.04,800)}

/* ============ 4. LOGIKA TIAP FRAME ============ */
function step(dt){
  G.time+=dt;G.cdM=Math.max(0,G.cdM-dt);G.cdR=Math.max(0,G.cdR-dt);stepJurus(dt);
  G.queue=G.queue.filter(q=>q.at>G.time||(spawn(q.ty,q.lane),false));
  stepKombo(dt);
  for(const e of G.foes){e.hit-=dt;e.cd-=dt;e.act=Math.max(0,(e.act||0)-dt);e.slow-=dt;e.mark-=dt;e.kutuk=(e.kutuk||0)-dt;
    if(e.down){e.down-=dt;if(e.down<=0){e.down=0;puff(e.x,e.y-6,'#fff8e8',6);text('Bangkit!',e.x,e.y-22,'#fff8e8')}continue}
    if(e.pulih&&e.hp<e.max&&!(e.burn>0)&&e.mark<=0){e.hp=Math.min(e.max,e.hp+e.max*e.pulih*dt);if((e.pt=(e.pt||0)-dt)<=0){e.pt=1;G.fx.push({k:'plus',x:e.x,y:e.y-26,vx:0,vy:-14,l:.6,m:.6})}}
    if(e.heal&&(e.hc-=dt)<=0){const f=G.foes.filter(o=>o!==e&&o.hp<o.max&&dist(o,e)<44);if(f.length){e.hc=3;e.act=.4;f.forEach(o=>{o.hp=Math.min(o.max,o.hp+e.heal);G.fx.push({k:'plus',x:o.x,y:o.y-14,vx:0,vy:-16,l:.7,m:.7})})}else e.hc=.5}
    // efek combo musuh yang berjalan terus
    if(e.kom==='benteng'&&e.shMax&&e.hp>0)e.sh=Math.min(e.shMax,e.sh+e.shMax*.09*dt);
    if(e.kom==='kulit'&&e.batu&&!(e.burn>0))e.hp=Math.min(e.max,e.hp+e.max*.015*dt);
    if(e.kom==='hujan'&&e.type==='kelelawar')for(const t of G.towers)if(dist(t,e)<46)t.lengket=1.5;
    if(e.bonceng){const m=e.mate;e.x=m.x;e.y=m.y;e.path=m.path;e.seg=Math.min(m.seg,M.px[m.path].length-1);e.left=m.left;e.t+=dt;e.busy=false;continue}
    const by=G.troops.filter(s=>s.foe===e&&!s.dead&&dist(s,e)<24);
    e.busy=by.length>0&&!e.fly;
    if(e.busy){const s=by[0];e.left=s.x<e.x;if(e.cd<=0&&dist(s,e)<19){e.cd=1.1;e.act=.4;if(e.bom){e.hp=0;corpse(e,e.type);G.fx.push({k:'boom',x:e.x,y:e.y,r:28,l:.3,m:.3,vx:0,vy:0});bunyi('ledak');G.troops.forEach(o=>{if(dist(o,e)<30)hitTroop(o,e.dmg)})}else hitTroop(s,e.dmg*(e.kom==='barisan'?1.5:1))}}
    else{e.t+=dt;const P=M.px[e.path],p=P[e.seg],dx=p[0]+e.ox-e.x,dy=p[1]+e.oy-e.y,d=Math.hypot(dx,dy),m=(e.mate&&!e.mate.down?Math.max(e.speed,e.mate.speed)*(e.kom==='barisan'?1.2:1):e.speed)*(e.slow>0?.45:1)*dt;
      if(Math.abs(dx)>1)e.left=dx<0;
      if(d<=m){e.seg++;if(e.seg>=P.length){e.gone=1;if(!G.demo)G.lives=Math.max(0,G.lives-(e.lives||1));beep(140,.3,'square',.05,60)}}else{e.x+=dx/d*m;e.y+=dy/d*m}}}
  G.foes=G.foes.filter(e=>e.hp>0&&!e.gone);
  for(const s of G.troops){s.cd-=dt;s.hit-=dt;s.act=Math.max(0,(s.act||0)-dt);s.moving=false;if(s.life)s.life-=dt;
    if(s.dead){s.dead-=dt;if(s.dead<=0&&!s.life){s.dead=0;s.hp=s.max;if(s.home){s.x=s.home.x;s.y=s.home.y+14}else{s.x=s.hx;s.y=s.hy}puff(s.x,s.y,'#fff8e8',6)}continue}
    if(s.key==='raka'){s.spin-=dt;if(s.spin<=0){const n=G.foes.filter(e=>!e.fly&&dist(e,s)<26);if(n.length>1||(n[0]&&n[0].big)){s.spin=HERO.spin;s.act=.4;G.fx.push({k:'spin',x:s.x,y:s.y-6,vx:0,vy:0,l:.35,m:.35});const bara=n.filter(e=>e.burn>0).slice(0,3);n.forEach(e=>hurt(e,s.dmg*2.2,{hero:s}));
      // combo kedua: jurus putar pada musuh yang terbakar meledakkan baranya
      if(bara.length){combo('Ledakan Bara!',s.x,s.y);bara.forEach(e=>{boom(e.x,e.y,24,s.dmg*1.2);G.foes.forEach(o=>{if(dist(o,e)<30)ignite(o)})})}beep(300,.2,'sawtooth',.04,900)}}}
    const post={x:s.hx,y:s.hy};
    if(s.home){const p=s.home.combo?.id==='perisai'?s.max*.55:0;s.shT=(s.shT||0)-dt;if(!p)s.sh=0;else if(s.shT<=0)s.sh=Math.min(p,(s.sh||0)+p*dt*.7)}
    if(s.foe&&(s.foe.down||s.foe.hp<=0||s.foe.gone||dist(s.foe,post)>60))s.foe=null;
    if(!s.foe&&!s.march){let b=null,bs=1e9;for(const e of G.foes){if(e.fly||e.hantu||e.lompat||e.down)continue;const d=dist(e,post);if(d<(s.range?20:TOWERS.barak.range)){const sc=d+60*G.troops.filter(o=>o.foe===e).length;if(sc<bs){bs=sc;b=e}}}s.foe=b}
    let gx=s.hx,gy=s.hy;if(s.foe){gx=s.foe.x+(s.x<s.foe.x?-14:14)*(s.foe.big?1.3:1);gy=s.foe.y+1}
    const dx=gx-s.x,dy=gy-s.y,d=Math.hypot(dx,dy);
    if(d>1.5){const m=Math.min(d,(s.hero?56:42)*dt);s.x+=dx/d*m;s.y+=dy/d*m;s.t+=dt;s.left=dx<0;s.moving=true}else s.march=false;
    if(s.art==='paladin'&&(s.hc=(s.hc||0)-dt)<=0){s.hc=1;let n=0;G.troops.forEach(o=>{if(!o.dead&&o.hp<o.max&&dist(o,s)<38){o.hp=Math.min(o.max,o.hp+(o===s?8:3));n++}});if(n)G.fx.push({k:'plus',x:s.x,y:s.y-24,vx:0,vy:-14,l:.6,m:.6})}
    if(s.foe){if(s.home?.combo?.id==='tandai')s.foe.mark=1.2;if(d<6){s.left=s.foe.x<s.x;if(s.cd<=0){s.cd=s.hero?.8:1;s.act=.4;{const f=s.foe;if(s.art==='barbar'){G.fx.push({k:'spin',x:s.x,y:s.y-5,vx:0,vy:0,l:.25,m:.25});G.foes.forEach(e=>{if(e!==f&&!e.fly&&!e.down&&dist(e,s)<27)hurt(e,s.dmg*.7)})}hurt(f,s.dmg*(s.range?.7:1),{hero:s.hero&&s});if(s.home?.combo?.id==='bom'&&(s.n=(s.n||0)+1)%3===0)boom(f.x,f.y,18,s.dmg*1.5)}bunyi('tebas')}}}
    else{s.hp=Math.min(s.max,s.hp+(s.hero?7:4)*dt);
      // Laras menembak dari jauh, termasuk musuh terbang
      if(s.range&&!s.moving&&s.cd<=0){let b=null,bs=1e9;for(const e of G.foes){if(e.down||dist(e,s)>s.range)continue;const p=M.px[e.path][e.seg],sc=M.rest[e.path][e.seg]+Math.hypot(p[0]-e.x,p[1]-e.y)+(e.burn>0?60:0);if(sc<bs){bs=sc;b=e}}
        if(b){s.cd=1.05;s.act=.4;s.left=b.x<s.x;G.shots.push({k:'panahapi',x:s.x,y:s.y-9,dmg:s.dmg,foe:b,by:s});bunyi('panah')}}}}
  G.troops=G.troops.filter(s=>s.art!=='relawan'||(s.life>0&&!s.dead));
  for(const t of G.towers){t.cd-=dt*(t.lengket>0?.5:1);t.lengket=(t.lengket||0)-dt;t.kick=Math.max(0,(t.kick||0)-dt);if(t.type==='barak'||t.cd>0)continue;const d=stat(t),cb=cabangId(t),ci=t.combo?.id,S=[];
    for(const e of G.foes){if(e.down||(t.type==='meriam'&&(e.fly||e.hantu))||(t.type==='pemanah'&&e.hantu&&ci!=='sihir')||dist(e,t)>d.range)continue;const p=M.px[e.path][e.seg];
      // makin kecil makin diutamakan: paling dekat gerbang, atau darah terbanyak untuk Penembak Jitu
      S.push([(cb==='jitu'?-e.hp*50:cb==='kutuk'&&e.kutuk>1?1e3:0)+M.rest[e.path][e.seg]+Math.hypot(p[0]-e.x,p[1]-e.y)-(ci==='tandai'&&e.mark>0?2e3:0),e])}
    if(!S.length)continue;S.sort((a,b)=>a[0]-b[0]);t.cd=d.rate;t.kick=.12;
    if(cb==='petir'){sambar(t,S[0][1],d.dmg);continue}
    for(const [,b] of S.slice(0,cb==='hujan'?4:1)){const o={k:t.type,x:t.x,y:t.y-(t.type==='penyihir'?30:20),dmg:d.dmg,foe:b};
      if(t.type==='pemanah'){o.sihir=ci==='sihir';o.led=ci==='ledak'&&(t.n=(t.n||0)+1)%4===0;o.tandai=ci==='tandai';o.jitu=cb==='jitu'}
      if(t.type==='penyihir')o.kutuk=cb==='kutuk';
      if(t.type==='meriam'){o.beku=ci==='beku';o.r=d.r||22;o.sx=o.x;o.sy=o.y;o.t=0;const p=M.px[b.path][b.seg],q=Math.hypot(p[0]-b.x,p[1]-b.y)||1,sp=b.busy?0:b.speed*.7;o.tx=b.x+(p[0]-b.x)/q*sp;o.ty=b.y+(p[1]-b.y)/q*sp}
      G.shots.push(o)}
    if(t.type==='meriam')bunyi('tembak');else if(t.type==='pemanah')bunyi('panah');else beep(700,.1,'sine',.035,300)}
  for(const s of G.shots){
    if(s.k==='meteor'){s.l-=dt;if(s.l<=0){s.done=1;boom(s.x,s.y,24,36)}}
    else if(s.k==='api'){s.t+=dt/.6;const u=Math.max(0,s.t);s.x=s.sx+(s.tx-s.sx)*u;s.y=s.sy+(s.ty-s.sy)*u-Math.sin(Math.PI*u)*46;if(s.t>=1){s.done=1;puff(s.tx,s.ty,'#ff7a3d',8);if(s.main){addFire(s.tx,s.ty);beep(140,.3,'sawtooth',.04,60)}}}
    else if(s.k==='meriam'){s.t+=dt/.7;s.x=s.sx+(s.tx-s.sx)*s.t;s.y=s.sy+(s.ty-s.sy)*s.t-Math.sin(Math.PI*s.t)*34;if(s.t>=1){s.done=1;boom(s.tx,s.ty,s.r||22,s.dmg,{beku:s.beku})}}
    else{const e=s.foe,ty=e.y-(e.fly?20:8),dx=e.x-s.x,dy=ty-s.y,d=Math.hypot(dx,dy),m=(s.k==='penyihir'?150:s.jitu?420:210)*dt;s.a=Math.atan2(dy,dx);
      if(d<=m+2){s.done=1;hurt(e,s.dmg*(s.tandai&&e.mark>0?2.2:1),{magic:s.k==='penyihir'||s.sihir,arrow:s.k!=='penyihir'&&!s.sihir,tembus:s.jitu,hero:s.by});if(s.kutuk)e.kutuk=4;if(s.led)boom(e.x,e.y,20,s.dmg*1.6);if(s.by&&e.hp>0)ignite(e,2);puff(s.x,s.y,s.kutuk?'#7be04f':s.k==='penyihir'?'#ff9cf0':s.by?'#ff7a3d':'#fff8e8',3)}else{s.x+=dx/d*m;s.y+=dy/d*m}}}
  G.shots=G.shots.filter(s=>!s.done);
  for(const f of G.fx){f.l-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.k==='dot')f.vy+=130*dt}G.fx=G.fx.filter(f=>f.l>0);
  for(const c of G.dead)c.l-=dt;G.dead=G.dead.filter(c=>c.l>0);
  if(G.demo){if(!G.queue.length&&G.foes.length<4)['lendir','orc','serigala','kelelawar','orc','zirah'].forEach((ty,i)=>G.queue.push({ty,at:G.time+i*1.6}));
    return}
  if(G.timer!==null&&!G.running&&!G.over&&(G.timer-=dt)<=0){G.timer=0;nextWave()}
  if(G.lives<=0&&!G.over)end(false);
  else if(G.running&&!G.queue.length&&!G.foes.length){G.running=false;if(G.wave>=M.waves.length)end(true);else{const b=20+G.wave*8;G.gold+=b;G.timer=JEDA_GELOMBANG;say('Gelombang selesai, bonus '+b+' emas');beep(520,.25,'triangle',.05,780)}ui()}
}
function end(win){G.over=true;const st=win?G.lives>=18?3:G.lives>=9?2:1:0,k=M.id+diff;
  if(st>(best[k]||0)){best[k]=st;try{localStorage.setItem('penjaga-lembah',JSON.stringify(best))}catch{}}
  $('mT').textContent=win?'Kemenangan!':'Lembah jatuh';
  $('mS').innerHTML=win?stars(st):'';$('mS').hidden=!win;
  $('mP').textContent=win?`${M.name} selamat dengan sisa ${G.lives} nyawa.`:`Bertahan sampai gelombang ${G.wave} dari ${M.waves.length}. Coba gabungkan api Laras dengan angin Raka.`;
  $('nextMap').hidden=!win||M.id>=MAPS.length-1;MUSIK.selesai(win);closeRing();G.aim=null;show('akhir')}

/* ============ 5. KAMERA DAN GAMBAR ============ */
// zoom memakai skala piksel bulat (3, 4, 5, 6) supaya pixel art tetap tajam
const cam={z:3,x:0,y:0},viewW=()=>cv.width/cam.z,viewH=()=>cv.height/cam.z;
const toScreen=(wx,wy)=>{const f=$('view').clientWidth/viewW();return[(wx-cam.x)*f,(wy-cam.y)*f]};
// titik sentuh ke koordinat kanvas; saat layar diputar lewat CSS, sumbunya ikut ditukar
let putar=false;
const lokal=(cx,cy)=>{const q=cv.getBoundingClientRect();return putar?[cy-q.top,q.right-cx]:[cx-q.left,cy-q.top]};
const toWorld=(cx,cy)=>{const f=viewW()/cv.clientWidth,[a,b]=lokal(cx,cy);return[cam.x+a*f,cam.y+b*f]};
function setCam(x,y,z=cam.z){cam.z=Math.max(3,Math.min(6,z));const r=v=>Math.round(v*cam.z)/cam.z;cam.x=r(Math.max(0,Math.min(COLS*T-viewW(),x)));cam.y=r(Math.max(0,Math.min(ROWS*T-viewH(),y)));
  if(!$('ring').hidden)closeRing();$('view').classList.toggle('dekat',cam.z>3);place()}
// zoom dengan titik (cx,cy) di layar tetap di tempatnya
function zoom(z,cx,cy){const w=cv.clientWidth,h=cv.clientHeight,[u,v]=cx===undefined?[w/2,h/2]:lokal(cx,cy),f=viewW()/w;z=Math.max(3,Math.min(6,z));const k=cv.width/z/w;setCam(cam.x+u*f-u*k,cam.y+v*f-v*k,z)}
// tempelkan tombol HTML ke posisi dunia
function place(){const W=$('view').clientWidth,H=$('view').clientHeight,f=W/viewW();
  document.querySelectorAll('.plot').forEach((b,i)=>{const [c,r]=M.plots[+b.dataset.i],[a,d]=toScreen(c*T,r*T);b.style.cssText=`left:${a}px;top:${d}px;width:${2*T*f}px;height:${2*T*f}px`});
  document.querySelectorAll('.gel').forEach(b=>{const h=b.offsetHeight/2+6;b.style.top=Math.max(h+W*.07,Math.min(H-h,toScreen(0,+b.dataset.y)[1]))+'px'})}

const cv=$('c'),x=cv.getContext('2d');
function bar(px,py,w,f,col){x.fillStyle='#1d1624';x.fillRect(px-w/2-.5,py-.5,w+1,3);x.fillStyle=col;x.fillRect(px-w/2,py,w*Math.max(0,f),2)}
function shadow(px,py,w){x.fillStyle='#0b241a50';x.beginPath();x.ellipse(px,py,w,w*.4,0,0,7);x.fill()}
function body(img,px,py,left,sc,hit){x.save();x.translate(px,py);x.scale(left?-sc:sc,sc);x.drawImage(hit>0?ASET.flash(img):img,-(img.cx||ASET.CX),-(img.kaki||30));x.restore()}
// pilih frame: menyerang, berjalan, atau diam
const frame=(A,o,moving,fps)=>{const n=o.act>0?A.attack:moving?A.walk:A.idle,k=n.length;return o.act>0?n[Math.min(k-1,Math.max(0,(.4-o.act)/.4*k|0))]:moving?n[(o.t*fps*k/4|0)%k]:n[((G.time*2.5+o.x)*k/2|0)%k]};
function draw(){
  x.setTransform(cam.z,0,0,cam.z,-cam.x*cam.z,-cam.y*cam.z);x.imageSmoothingEnabled=false;x.drawImage(M.bg,0,0);
  M.plots.forEach(([c,r],i)=>{if(G.towers.some(t=>t.i===i))return;const a=c*T,b=r*T;x.fillStyle=M.B.d;x.fillRect(a+2,b+6,28,22);x.fillStyle=G.sel===i?'#ffd65c':'#7a5636';x.fillRect(a+3,b+5,26,21);x.fillStyle='#c79d5e';x.fillRect(a+5,b+7,22,17);x.fillStyle='#b58a4c';x.fillRect(a+7,b+20,5,1);x.fillRect(a+20,b+17,4,1);x.fillStyle='#8a5530';x.fillRect(a+15,b+10,2,11);x.fillRect(a+11,b+10,10,5);x.fillStyle='#ffd65c';x.fillRect(a+12,b+11,8,3)});
  const circle=(p,R,dash)=>{x.fillStyle='#ffffff22';x.strokeStyle='#fff8e8';x.lineWidth=.8;x.setLineDash(dash?[4,3]:[]);x.beginPath();x.ellipse(p.x,p.y,R,R,0,0,7);x.fill();x.stroke();x.setLineDash([])};
  const sel=G.towers.find(t=>t.i===G.sel),rad=(ty,lv,cab=0)=>ty==='barak'?72:stat({type:ty,lv,cab}).range,pv=G.prev==='up'?0:G.prev==='c0'?0:G.prev==='c1'?1:-1;
  if(sel){circle(sel,rad(sel.type,sel.lv,sel.cab));if(pv>=0&&sel.lv<3&&sel.type!=='barak')circle(sel,rad(sel.type,sel.lv+1,pv),1)}
  else if(G.sel>=0&&TOWERS[G.prev]){const [c,r]=M.plots[G.sel];circle({x:(c+1)*T,y:(r+1)*T},rad(G.prev,0),1)}
  for(const c of G.dead){const A=ASET.char[c.type].die,s=c.sc;x.globalAlpha=Math.min(1,c.l*2.5);body(A[c.l>1?0:c.l>.88?1:2],c.x,c.y+1,c.left,s);x.globalAlpha=1}
  // garis cahaya antara menara yang terhubung
  const garis=(a,b,c,pre)=>{x.strokeStyle='#1d162480';x.lineWidth=4;x.beginPath();x.moveTo(a.x,a.y+6);x.lineTo(b.x,b.y+6);x.stroke();x.strokeStyle=c.warna;x.lineWidth=2;x.setLineDash([5,4]);x.lineDashOffset=-performance.now()/90;x.globalAlpha=pre?.75:1;x.stroke();x.setLineDash([]);x.globalAlpha=1};
  G.towers.forEach(t=>{if(t.mate&&t.i<t.mate.i)garis(t,t.mate,t.combo)});
  if(!sel&&G.sel>=0&&TOWERS[G.prev]){const [c,r]=M.plots[G.sel],p={x:(c+1)*T,y:(r+1)*T},m=calon(G.prev,p)[0];if(m)garis(p,m,comboOf(G.prev,m.type),1)}
  for(const f of G.fires){x.globalAlpha=Math.min(.55,f.l);x.fillStyle='#5a2413';x.beginPath();x.ellipse(f.x,f.y,f.r,f.r*.5,0,0,7);x.fill();x.fillStyle='#ff7a3d';x.beginPath();x.ellipse(f.x,f.y,f.r*.75,f.r*.36,0,0,7);x.fill();x.globalAlpha=1}
  // yang lebih bawah digambar belakangan supaya saling menutupi dengan benar
  const L=[];
  G.fires.forEach(f=>{const n=f.r>15?7:3;for(let i=0;i<n;i++){const q=i/n*Math.PI*2+.4,rr=i%2?.75:.35,a=f.x+Math.cos(q)*f.r*rr,b=f.y+Math.sin(q)*f.r*rr*.5,s=Math.min(1,f.l*1.5,(f.m-f.l)*5)*(f.r>15?1:.8);L.push([b,()=>{const im=ASET.api[(f.t*9+i|0)%3];x.drawImage(im,a-7*s,b+2-18*s,14*s,18*s)}])}});
  G.winds.forEach(w=>L.push([w.y+2,()=>{const s=(w.fire?1.3:1)*Math.min(1,w.t*5,w.l*3+.1),im=ASET.puyuh[+w.fire][(w.t*14|0)%4];shadow(w.x,w.y,10*s);x.globalAlpha=.92;x.drawImage(im,w.x-18*s,w.y+2-41*s,36*s,42*s);x.globalAlpha=1}]));
  M.decor.forEach(([c,r,img])=>L.push([r*T+14,()=>x.drawImage(img,c*T-3,r*T-13)]));
  // pratinjau menara sebelum dibangun, dan bendera kumpul barak
  if(!sel&&G.sel>=0&&TOWERS[G.prev]){const [c,r]=M.plots[G.sel];L.push([(r+1)*T+11,()=>{x.globalAlpha=.65;x.drawImage(ASET.tower[G.prev][0],c*T,(r+1)*T-33);x.globalAlpha=1}])}
  if(sel?.rally)L.push([sel.rally.y-1,()=>x.drawImage(ASET.icon.bendera,sel.rally.x-2,sel.rally.y-12)]);
  L.push([M.exit+15,()=>x.drawImage(ASET.gerbang,COLS*T-27,M.exit-33)]);
  // garis merah berdenyut antara monster yang terhubung
  G.foes.forEach(e=>{if(!e.mate||e.bonceng||e.mate.bonceng||e.x>e.mate.x)return;x.globalAlpha=.55+Math.sin(G.time*8)*.25;x.strokeStyle='#8f1420';x.lineWidth=4;x.beginPath();x.moveTo(e.x,e.y);x.lineTo(e.mate.x,e.mate.y);x.stroke();x.strokeStyle=e.komW;x.lineWidth=1.6;x.stroke();x.globalAlpha=1});
  G.foes.forEach(e=>{if(!e.mate||e.bonceng)return;x.strokeStyle='#8f1420';x.lineWidth=3;x.beginPath();x.ellipse(e.x,e.y,9*e.sc,4*e.sc,0,0,7);x.stroke();x.strokeStyle=e.komW;x.lineWidth=1.3;x.stroke()});
  G.towers.forEach(t=>L.push([t.y+11,()=>{const im=gambar(t),a=t.x-16,b=t.y-33+(t.kick>0?1:0);x.drawImage(im,a,b);if(t.lengket>0){x.globalAlpha=.45;x.drawImage(ASET.flash(im,'#58d0c0'),a,b);x.globalAlpha=1;x.fillStyle='#2f9a92';[[6,20,3],[14,15,5],[22,22,4]].forEach(([u,v,h])=>x.fillRect(a+u,b+v,3,h+Math.sin(G.time*3+u)*1.5))}}]));
  G.foes.forEach(e=>L.push([e.y+(e.fly?30:0)+(e.bonceng?1:0),()=>{const A=ASET.char[e.type==='tameng'&&e.sh<=0?'orc':e.type],s=e.sc,h=e.bonceng?(e.type==='goblin'?11:2+Math.sin((e.mate?.t||0)*5)*2):e.fly?(e.kom==='hujan'?15:6)+Math.sin(e.t*5)*2:e.hantu?3+Math.sin(e.t*3)*2:0,Y=e.y+1-h;shadow(e.x,e.y,7*s);
    if(e.down){x.globalAlpha=e.down<.5?.6+Math.sin(G.time*40)*.3:1;body(A.die[2],e.x,e.y+1,e.left,s);x.globalAlpha=1;return}
    const im=frame(A,e,!e.busy,e.fly?12:e.speed>35?12:7);if(e.hantu)x.globalAlpha=.8;body(im,e.x,Y,e.left,s,e.hit);x.globalAlpha=1;
    if(e.slow>0){x.globalAlpha=.5;body(ASET.flash(im,'#7fd4ff'),e.x,Y,e.left,s);x.globalAlpha=1}
    if(e.burn>0)x.drawImage(ASET.api[(e.t*10+e.ox+9+G.time*9|0)%3],e.x-5,Y-14,10,13);
    const by=Y-A.top*s-4;if(e.hp<e.max||e.sh>0)bar(e.x,by,14*Math.max(1,s*1.1),e.hp/e.max,'#ff5a3d');if(e.sh>0)bar(e.x,by-3,14,e.sh/e.shMax,'#c3cedb');
    if(e.kutuk>0){const yy=by-6-(e.mark>0?8:0);x.fillStyle='#1d1624';x.fillRect(e.x-4,yy-4,8,7);x.fillRect(e.x-2.5,yy+2,5,3);x.fillStyle='#7be04f';x.fillRect(e.x-3,yy-3,6,5);x.fillRect(e.x-1.5,yy+1,3,3);x.fillStyle='#1d1624';x.fillRect(e.x-2,yy-1,1.5,2);x.fillRect(e.x+.5,yy-1,1.5,2)}
    if(e.mark>0){x.strokeStyle='#ff3d2e';x.lineWidth=1.2;x.beginPath();x.arc(e.x,by-7,3.5,0,7);x.moveTo(e.x-5.5,by-7);x.lineTo(e.x+5.5,by-7);x.moveTo(e.x,by-12.5);x.lineTo(e.x,by-1.5);x.stroke()}}]));
  G.troops.forEach(s=>{if(s.dead)return;L.push([s.y,()=>{const A=ASET.char[s.art];if(s.hero){x.strokeStyle=G.aim===s.key?'#ffd65c':s.range?'#ffb08a':'#c8f6ff';x.lineWidth=1.2;x.beginPath();x.ellipse(s.x,s.y,10,4.5,0,0,7);x.stroke()}shadow(s.x,s.y,7);body(frame(A,s,s.moving,9),s.x,s.y+1,s.left,1,s.hit);if(s.sh>0){x.strokeStyle='#8fa8ff';x.fillStyle='#8fa8ff40';x.lineWidth=1.2;x.beginPath();x.ellipse(s.x,s.y-9,10,13,0,0,7);x.fill();x.stroke()}if(s.hp<s.max||s.hero)bar(s.x,s.y-A.top-3,s.hero?18:14,s.hp/s.max,'#7be04f')}])});
  L.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
  for(const s of G.shots){
    if(s.k==='api'){if(s.t>0){x.fillStyle='#c43d22';x.fillRect(s.x-3,s.y-3,6,6);x.fillStyle='#ffd65c';x.fillRect(s.x-1,s.y-2,3,3)}}
    else if(s.k==='pemanah'||s.k==='panahapi'){x.save();x.translate(s.x,s.y);x.rotate(s.a||0);if(s.jitu){x.fillStyle='#ffffff90';x.fillRect(-26,-.6,24,1.2);x.scale(1.6,1.6)}x.fillStyle='#573119';x.fillRect(-5,-.5,8,1);x.fillStyle='#fff8e8';x.fillRect(3,-1,2,2);x.fillStyle='#d8402f';x.fillRect(-6,-1,2,2);if(s.sihir){x.fillStyle='#d79cf5';x.fillRect(1,-1.5,4,3);x.fillStyle='#fff';x.fillRect(3,-.5,2,1)}if(s.led){x.fillStyle='#1d1624';x.fillRect(0,-2.5,5,5);x.fillStyle='#ffd65c';x.fillRect(-1,-3.5,2,2)}if(s.by){x.fillStyle='#ff7a3d';x.fillRect(1,-2.5,5,5);x.fillStyle='#ffd65c';x.fillRect(2,-1.5,3,3)}x.restore()}
    else if(s.kutuk){x.fillStyle='#1f4a1a';x.fillRect(s.x-4,s.y-4,8,8);x.fillStyle='#7be04f';x.fillRect(s.x-3,s.y-3,6,6);x.fillStyle='#eaffd0';x.fillRect(s.x-1,s.y-1,2,2)}
    else if(s.k==='penyihir'){x.fillStyle='#643489';x.fillRect(s.x-3,s.y-3,6,6);x.fillStyle='#ff9cf0';x.fillRect(s.x-2,s.y-2,4,4);x.fillStyle='#fff';x.fillRect(s.x-1,s.y-1,2,2)}
    else if(s.k==='meriam'){x.fillStyle=s.beku?'#2f7fae':'#1d1624';const z=s.r>30?5:s.r<20?2:3;x.fillRect(s.x-z,s.y-z,z*2,z*2);x.fillStyle=s.beku?'#d8f4ff':'#7b8796';x.fillRect(s.x-z+1,s.y-z+1,z-1,z-1)}
    else if(s.l<.5){const h=s.l*260;shadow(s.x,s.y,10*(1-s.l));x.fillStyle='#ffd65c';x.fillRect(s.x+2+h*.3,s.y-h-16,5,9);x.fillStyle='#ff7a3d';x.fillRect(s.x-3+h*.3,s.y-h-9,9,9);x.fillStyle='#7a2a18';x.fillRect(s.x-1+h*.3,s.y-h-6,5,5)}}
  x.textAlign='center';x.font='700 8px "Pixelify Sans",monospace';
  for(const f of G.fx){const q=1-f.l/f.m;x.globalAlpha=f.k==='combo'?Math.min(1,f.l*4):Math.min(1,f.l/f.m*1.6);
    if(f.k==='dot'){x.fillStyle=f.col;x.fillRect(f.x-1,f.y-1,2,2)}
    else if(f.k==='txt'){x.lineWidth=2;x.strokeStyle='#1d1624';x.strokeText(f.s,f.x,f.y);x.fillStyle=f.col;x.fillText(f.s,f.x,f.y)}
    else if(f.k==='combo'){const z=Math.min(1,q*7);x.save();x.translate(f.x,f.y);x.scale(2*z,2*z);x.lineWidth=2.5;x.strokeStyle='#7a1d12';x.strokeText(f.s,0,0);x.fillStyle='#ffe36b';x.fillText(f.s,0,0);x.restore()}
    else if(f.k==='petir'){const n=6;for(const [w,c] of [[4,'#ffb52e'],[1.8,'#fffde0']]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(f.x,f.y);for(let i=1;i<n;i++)x.lineTo(f.x+(f.x2-f.x)*i/n+Math.sin(i*5.1+f.r+(q*4|0))*5,f.y+(f.y2-f.y)*i/n+Math.cos(i*3.7+f.r+(q*4|0))*5);x.lineTo(f.x2,f.y2);x.stroke()}}
    else if(f.k==='plus'){x.fillStyle='#7be04f';x.fillRect(f.x-1,f.y-3,2,6);x.fillRect(f.x-3,f.y-1,6,2)}
    else if(f.k==='ring'){x.strokeStyle='#ffd65c';x.lineWidth=1.5;x.beginPath();x.ellipse(f.x,f.y,12-8*q,5-3*q,0,0,7);x.stroke()}
    else if(f.k==='spin'){x.strokeStyle='#e8fbff';x.lineWidth=4*(1-q);x.beginPath();x.ellipse(f.x,f.y,8+20*q,4+10*q,0,0,7);x.stroke()}
    else{x.fillStyle=f.es?'#7fd4ff':'#ff7a3d';x.beginPath();x.arc(f.x,f.y-3,f.r*(.4+.6*q),0,7);x.fill();x.fillStyle=f.es?'#ffffff':'#ffe9a0';x.beginPath();x.arc(f.x,f.y-3,f.r*.6*(1-q),0,7);x.fill()}}
  x.globalAlpha=1}

/* ============ 6. TAMPILAN DI DALAM GAME ============ */
const view=$('view'),stars=n=>[1,2,3].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('');
// ikon dari aset.js: <canvas data-ic="nama">
const icon=n=>`<canvas width="12" height="12" data-ic="${n}"></canvas>`;
const paint=el=>el.querySelectorAll('canvas[data-ic]').forEach(c=>put(c,ASET.icon[c.dataset.ic]));
const face=(c,n)=>{const i=ASET.char[n].idle[0];put(c,i,i.wajah?-i.wajah[0]:-10,i.wajah?-i.wajah[1]:-4)};       // potret: potongan kepala dari sprite

/* --- layar: menu, peta, cara, jeda, akhir, atau null (sedang main) --- */
let screen='menu',dari='menu';
// Saat monster jenis baru muncul pertama kali, game berhenti dan pop-up tampil di tengah.
// Yang sudah pernah dibaca disimpan di browser supaya tidak mengganggu lagi.
let kenal=new Set(),antre=[],aimLama=null,bukaAt=0;
const komboId=id=>Object.entries(KOMBO_MUSUH).find(([,k])=>k.id===id);
try{kenal=new Set(JSON.parse(localStorage.getItem('penjaga-lembah-kenal'))||[])}catch{}
function kenalkan(ty){if(G.demo||kenal.has(ty)||['lendir','orc'].includes(ty))return;kenal.add(ty);antre.push(ty);if(screen!=='baru')popup()}
// satu monster, atau dua yang berdampingan untuk combo
function gambarMonster(c,f){const n=c.dataset.n.split('+'),q=c.getContext('2d');q.clearRect(0,0,c.width,c.height);if(n.length<2)return q.drawImage(ASET.char[n[0]].walk[f],0,0);
  const [a,b]=n.includes('goblin')?['serigala','goblin']:n.includes('lendir')?['lendir','kelelawar']:n,atas=n.includes('goblin')?[8,0,8,-10]:n.includes('lendir')?[8,2,8,-9]:[-3,0,21,0],y=c.height-32;
  q.drawImage(ASET.char[a].walk[f],atas[0],atas[1]+y);q.drawImage(ASET.char[b].walk[f],atas[2],atas[3]+y)}
function popup(){const ty=antre[0],kid=ty.startsWith('c:')&&komboId(ty.slice(2)),[a,b]=kid?[kid[1].desc,kid[1].lawan.replace(/\.$/,'')]:BUKU[ty],k=!kid&&Object.entries(COMBO).find(([,c])=>c.lawan===ty);if(screen!=='baru')aimLama=G.aim;G.paused=true;show('baru');bukaAt=performance.now();
  $('kT').textContent=kid?'Combo musuh':'Monster baru';$('kN').textContent=kid?kid[1].name:ASET.NAMA[ty];$('kS').textContent=a;$('kL').textContent=b+'.';$('kM').dataset.n=kid?kid[0]:ty;$('kM').width=kid?64:48;$('kM').height=kid?44:32;gambarMonster($('kM'),0);
  $('kP').hidden=!k;if(k){$('kP').querySelectorAll('canvas').forEach((c,i)=>put(c,ASET.tower[k[0].split('+')[i]][1]));$('kC').textContent=k[1].name}
  $('kO').focus({preventScroll:true});beep(300,.4,'triangle',.06,620)}
// jeda singkat supaya ketukan yang sedang berlangsung tidak langsung menutup pop-up
function paham(){if(performance.now()-bukaAt<400)return;antre.shift();try{localStorage.setItem('penjaga-lembah-kenal',JSON.stringify([...kenal].filter(k=>!antre.includes(k))))}catch{}
  if(antre.length)return popup();G.paused=false;show(null);G.aim=aimLama;ui()}
function isiBuku(){$('bukuC').innerHTML=Object.entries(COMBO).map(([k,c])=>`<li><span class="pasang">${k.split('+').map(t=>`<canvas width="32" height="48" data-t="${t}"></canvas>`).join('')}</span><span><b>${c.name}</b>${c.desc}<br><em>Ampuh melawan ${ASET.NAMA[c.lawan]}</em></span></li>`).join('');
  $('bukuT').innerHTML=Object.entries(CABANG).flatMap(([t,l])=>l.map((k,n)=>`<li><canvas class="menara" width="32" height="48" data-t4="${t}" data-c="${n}"></canvas><span><b>${k.name}</b>${k.desc}<br><em>Dari ${TOWERS[t].name}, ${k.cost} emas</em></span></li>`)).join('');$('bukuT').querySelectorAll('canvas').forEach(c=>put(c,ASET.tower[c.dataset.t4][3+ +c.dataset.c]));
  $('bukuK').innerHTML=Object.entries(KOMBO_MUSUH).map(([k,c])=>`<li><canvas width="64" height="44" data-k="${k}"></canvas><span><b>${c.name}</b>${c.desc}<br><em>Lawan: ${c.lawan}</em></span></li>`).join('');$('bukuK').querySelectorAll('canvas').forEach(c=>{c.dataset.n=c.dataset.k;gambarMonster(c,0);delete c.dataset.n});
  $('bukuM').innerHTML=Object.entries(BUKU).map(([k,[a,b]])=>`<li><canvas width="48" height="32" data-n="${k}"></canvas><span><b>${ASET.NAMA[k]}</b>${a}<br><em>Lawan: ${b}</em></span></li>`).join('');
  $('scr-buku').querySelectorAll('[data-n]').forEach(c=>put(c,ASET.char[c.dataset.n].walk[0]));$('scr-buku').querySelectorAll('[data-t]').forEach(c=>put(c,ASET.tower[c.dataset.t][1]))}
function show(s){screen=s;document.querySelectorAll('.scr').forEach(e=>e.hidden=e.id!=='scr-'+s);
  $('hud').hidden=G.demo||s==='akhir';if(!$('hud').hidden)place();if(s){closeRing();G.aim=null}if(s==='peta')mapCards();ui()}
function demo(){loadMap(0);reset(true);setCam(0,0,4);[[1,'barak',1],[2,'pemanah',2],[3,'penyihir',1],[4,'meriam',2],[8,'pemanah',1]].forEach(([i,t,l])=>build(i,t,true,l))}
function play(i){antre=[];loadMap(i);reset();plots();waveButtons();show(null);const z=hp()?4:view.clientWidth<560?5:3;setCam(0,M.px[0][0][1]-cv.height/z/2,z);say(M.name,3)}
const toMenu=()=>{demo();show('menu')};
const thumbs=MAPS.map((m,i)=>{loadMap(i);const c=mk(COLS*T,ROWS*T),q=c.getContext('2d');q.drawImage(M.bg,0,0);M.decor.forEach(([a,b,img])=>q.drawImage(img,a*T-3,b*T-13));q.drawImage(ASET.gerbang,COLS*T-27,M.exit-33);return c});
function mapCards(){$('maps').innerHTML=MAPS.map((m,i)=>`<button id="map${i}" data-map="${i}"><canvas width="480" height="336"></canvas><b>${m.name}</b><span class="stars" aria-label="${best[i+diff]||0} dari 3 bintang">${stars(best[i+diff]||0)}</span></button>`).join('');
  $('maps').querySelectorAll('canvas').forEach((c,i)=>put(c,thumbs[i]));
  $('diffs').innerHTML=Object.entries(LEVEL_SULIT).map(([k,d])=>`<button id="diff-${k}" data-diff="${k}" aria-pressed="${k===diff}">${d.name}</button>`).join('')}
$('maps').onclick=e=>{const b=e.target.closest('button');if(b)play(+b.dataset.map)};
$('diffs').onclick=e=>{const b=e.target.closest('button');if(b){diff=b.dataset.diff;mapCards();$('diff-'+diff).focus()}};
function pause(on){if(G.demo||G.over)return;G.paused=on;show(on?'jeda':null)}
const act={main:()=>{if(hp()&&document.fullscreenEnabled&&!document.fullscreenElement)mintaPenuh();show('peta')},buku:()=>{dari=screen;show('buku')},tutup:()=>show(dari),paham:()=>paham(),cara:()=>show('cara'),menu:toMenu,lanjut:()=>pause(false),ulang:()=>play(M.id),peta:()=>{demo();show('peta')},berikut:()=>play(M.id+1),
  musik:()=>putarSuara('m'),efek:()=>putarSuara('e'),jeda:()=>pause(true),zoom:()=>zoom(cam.z>=6?3:cam.z+1),cepat:()=>{G.speed=G.speed%3+1;ui()},penuh:fill};
view.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)act[b.dataset.act]()});
/* --- ukuran layar ---
   HP: selalu memenuhi layar dan mendatar. Kalau HP dipegang tegak, gamenya diputar 90 derajat.
   Komputer: layar penuh lewat tombol. */
const hp=()=>matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,innerHeight)<600;
let penuh=false;
function layout(){const s=$('stage'),on=penuh||hp();putar=hp()&&innerHeight>innerWidth;
  s.classList.toggle('fill',on);document.body.classList.toggle('kunci',on);
  if(on){const w=putar?innerHeight:innerWidth,h=putar?innerWidth:innerHeight,vh=Math.min(h,Math.round(w*ROWS/COLS));
    s.style.cssText=`width:${w}px;height:${h}px;`+(putar?`left:${innerWidth}px;transform:rotate(90deg)`:'left:0');view.style.cssText=`width:${w}px;height:${vh}px`}
  else s.style.cssText=view.style.cssText='';
  const H=Math.round(cv.width*view.clientHeight/view.clientWidth);if(H&&cv.height!==H)cv.height=H;
  document.querySelectorAll('[data-act=penuh]').forEach(b=>b.hidden=hp()&&!document.fullscreenEnabled);
  if(M)setCam(cam.x,cam.y)}
// minta layar penuh ke browser; di Android sekalian kunci posisi mendatar
async function mintaPenuh(){try{await document.documentElement.requestFullscreen?.({navigationUI:'hide'});await screen_.orientation?.lock?.('landscape')}catch{}layout()}
const screen_=self.screen;
function fill(){if(document.fullscreenElement){document.exitFullscreen().catch(()=>{});penuh=false}else if(penuh&&!hp())penuh=false;else{penuh=!hp();mintaPenuh()}layout()}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)penuh=false;layout()});

/* --- tombol dua langkah ---
   Mouse: arahkan untuk melihat info, klik untuk memilih.
   Sentuh: tekan sekali untuk info, tekan lagi untuk memilih. */
let armed=null;
function twoStep(b,preview,clear,go){let pt='mouse';
  b.onpointerenter=e=>{if(e.pointerType==='mouse')preview()};b.onpointerleave=e=>{if(e.pointerType==='mouse')clear()};
  b.onpointerdown=e=>{pt=e.pointerType};b.onfocus=()=>{if(b.matches(':focus-visible'))preview()};
  b.onclick=e=>{e.stopPropagation();if(e.detail&&pt!=='mouse'&&armed!==b){arm(b);preview();return}arm(null);go()}}
function arm(b){armed?.classList.remove('armed');armed=b;b?.classList.add('armed')}
// kotak info, ditaruh di sisi yang masih lega
function tip(html,cx,cy,off){const t=$('tip');t.innerHTML=html;t.hidden=false;paint(t);t.querySelectorAll('canvas[data-n]').forEach(c=>put(c,ASET.char[c.dataset.n].walk[0]));
  const W=view.clientWidth,H=view.clientHeight,w=t.offsetWidth,h=t.offsetHeight,right=W<560?cx<W/2:cx+off+w<W-4;
  t.style.left=Math.max(4,Math.min(W-w-4,right?cx+off:cx-off-w))+'px';t.style.top=Math.max(4,Math.min(H-h-4,cy-h/2))+'px'}
const untip=()=>{$('tip').hidden=true;$('tip').innerHTML=''};

/* --- menu melingkar di sekitar lahan --- */
function closeRing(){$('ring').hidden=true;$('ring').innerHTML='';untip();arm(null);if(G){G.sel=-1;G.prev=null}}
function openRing(i){closeRing();waveOpen=null;G.sel=i;G.aim=null;const t=G.towers.find(a=>a.i===i),[c,r]=M.plots[i],ring=$('ring');
  const opt=(id,deg,ic,tag,label,cost=0)=>({id,deg,ic,tag,label,cost});let O=[];
  if(!t)O=Object.entries(TOWERS).map(([k,d],n)=>opt(k,[225,315,135,45][n],`<canvas width="32" height="48" data-t="${k}0"></canvas>`,d.cost,d.name,d.cost));
  else{if(t.lv===2)CABANG[t.type].forEach((k,n)=>O.push(opt('c'+n,n?300:240,`<canvas width="32" height="48" data-t="${t.type}${3+n}"></canvas>`,k.cost,k.name,k.cost)));else O.push(t.lv<2?opt('up',270,icon('naik'),upCost(t),'Tingkatkan',upCost(t)):opt('max',270,icon('bintang'),'Maks','Tingkat maksimal'));O.push(opt('sell',90,icon('emas'),'+'+worth(t),'Jual'));O.push(opt('pair',180,icon('rantai'),t.combo?'Combo':'Sendiri','Combo menara'));if(t.type==='barak')O.push(opt('rally',0,icon('bendera'),'Kumpul','Atur titik kumpul'))}
  ring.innerHTML=O.map(o=>`<button id="r-${o.id}" class="bulat" data-cost="${o.cost}" aria-label="${o.label}" style="--x:${Math.cos(o.deg*Math.PI/180).toFixed(3)};--y:${Math.sin(o.deg*Math.PI/180).toFixed(3)}">${o.ic}<span class="cek">${icon('centang')}</span><em>${o.tag}</em></button>`).join('');
  ring.hidden=false;paint(ring);ring.querySelectorAll('[data-t]').forEach(q=>put(q,ASET.tower[q.dataset.t.slice(0,-1)][+q.dataset.t.slice(-1)]));
  // geser sedikit kalau lahannya di pinggir, supaya semua tombol tetap terlihat
  const W=view.clientWidth,H=view.clientHeight,b=ring.firstChild.offsetWidth,m=b*(t?1.25:.86)+b/2+6,mb=m+8,[sx,sy]=toScreen((c+1)*T,(r+(t?.6:1))*T),cx=W<560?(sx<W/2?Math.max(m,Math.min(W-m-160,sx)):Math.min(W-m,Math.max(m+160,sx))):Math.max(m,Math.min(W-m,sx)),cy=Math.max(m,Math.min(H-mb,sy));
  ring.style.left=cx+'px';ring.style.top=cy+'px';ring.style.setProperty('--d',(t?1.25:1.22)*b+'px');
  O.forEach(o=>{const el=$('r-'+o.id),d=TOWERS[o.id]||TOWERS[t.type],stat2=(a,b2)=>`<dt>${a}</dt><dd>${b2}</dd>`;
    const info=()=>{G.prev=o.id;let h;
      if(TOWERS[o.id])h=`<b>${d.name}</b><p>${d.desc}</p><dl>${stat2('Damage',d.dmg[0])}${d.hp?stat2('Darah',d.hp[0]):stat2('Jeda tembak',String(d.rate).replace('.',',')+' dtk')}</dl>${(m=>{if(!m)return '';const k=comboOf(o.id,m.type);return `<p class="kombo"><b>Combo: ${k.name}</b>${k.desc}</p>`})(calon(o.id,{x:(c+1)*T,y:(r+1)*T})[0])}`;
      else if(o.id==='up')h=`<b>${d.name} tingkat ${t.lv+2}</b><dl>${stat2('Damage',d.dmg[t.lv]+' ke '+d.dmg[t.lv+1])}${d.hp?stat2('Darah',d.hp[t.lv]+' ke '+d.hp[t.lv+1]):stat2('Jangkauan',(d.range+t.lv*6)+' ke '+(d.range+t.lv*6+6))}</dl>`;
      else if(o.id==='c0'||o.id==='c1'){const k=CABANG[t.type][+o.id[1]];h=`<b>${k.name}</b><p>${k.desc}</p><dl>${stat2('Damage',k.dmg)}${k.hp?stat2('Darah',k.hp):stat2('Jangkauan',k.range)+stat2('Jeda tembak',String(k.rate).replace('.',',')+' dtk')}</dl>`}
      else if(o.id==='pair'){const n=calon(t.type,t,t).length;h=(t.combo?`<b>${t.combo.name}</b><p>${t.combo.desc}</p>`:'<b>Belum ada combo</b>')+`<p>${n>(t.mate?1:0)?'Pilih untuk mengganti pasangan.':t.mate?'Tidak ada pasangan lain di dekatnya.':'Bangun menara jenis lain dalam jarak 5 kotak.'}</p>`}
      else if(o.id==='sell')h=`<b>Jual ${d.name}</b><p>Dapat ${worth(t)} emas. Lahannya bisa dipakai lagi.</p>`;
      else if(o.id==='rally')h='<b>Titik kumpul</b><p>Pindahkan prajurit ke bagian jalan lain di dalam lingkaran.</p>';
      else{const k=CABANG[t.type][t.cab];h=`<b>${k.name}</b><p>${k.desc}</p><p>Sudah tingkat tertinggi.</p>`}
      tip(h,cx,cy,m)};
    twoStep(el,info,()=>{G.prev=null;untip()},()=>{
      if(o.id==='max')return;if(o.id==='pair'){gantiPasangan(t);openRing(i);return}if(o.cost>G.gold){el.classList.remove('goyang');void el.offsetWidth;el.classList.add('goyang');beep(120,.12,'square',.04,90);return}
      if(TOWERS[o.id]){build(i,o.id);closeRing()}else if(o.id==='up'){upgrade(t);closeRing()}else if(o.id==='c0'||o.id==='c1'){upgrade(t,+o.id[1]);closeRing()}else if(o.id==='sell'){sell(t);closeRing()}else{closeRing();G.aim='rally';G.rallyOf=t;G.sel=i}
      ui()})});ui()}

/* --- tombol gelombang di mulut jalan --- */
let waveOpen=null;
function waveButtons(){$('waves').innerHTML=[...new Set(M.px.map(P=>P[0][1]))].map((y,i)=>`<button id="w${i}" class="bulat gel" data-y="${y}">${icon('tengkorak')}</button>`).join('');paint($('waves'));
  $('waves').querySelectorAll('button').forEach(b=>{const info=()=>{const w=M.waves[G.wave];if(!w)return;waveOpen=b;const bn=G.running?25:Math.ceil(G.timer||0);
      tip(`<b>Gelombang ${G.wave+1}</b><ul>${w.map(([t,n])=>`<li><canvas width="48" height="32" data-n="${t}"></canvas>${n} ${ASET.NAMA[t]}</li>`).join('')}</ul><p>${bn?'Panggil sekarang: +'+bn+' emas':'Tekan untuk mulai'}</p>`,b.offsetLeft,b.offsetTop,b.offsetWidth*.7)};
    twoStep(b,()=>{if(G.sel>=0)closeRing();info()},()=>{waveOpen=null;untip()},()=>{closeRing();waveOpen=null;nextWave()})})}

/* --- memperbarui angka dan tombol --- */
const setText=(e,s)=>{if(e.textContent!==String(s))e.textContent=s};
function ui(){if(!G||!M)return;
  setText($('gold'),G.gold);setText($('lives'),G.lives);setText($('wave'),G.wave+'/'+M.waves.length);setText($('spd'),G.speed+'x');
  const lv=['mati','pelan','penuh'];document.querySelectorAll('[data-act=musik]').forEach(b=>setText(b,'Musik: '+lv[vol.m]));document.querySelectorAll('[data-act=efek]').forEach(b=>setText(b,'Efek: '+lv[vol.e]));pilihLagu();
  const skill=(b,cd,max,a)=>{b.disabled=cd>0;b.style.setProperty('--p',cd/max*100+'%');setText(b.querySelector('em'),cd>0?Math.ceil(cd):b.dataset.k);b.setAttribute('aria-pressed',G.aim===a)};
  skill($('met'),G.cdM,40,'met');skill($('rein'),G.cdR,25,'rein');
  G.heroes.forEach(h=>{const b=$('h-'+h.key);skill(b,Math.max(0,h.dead),16,h.key);if(!h.dead)setText(b.querySelector('em'),'Tk '+(h.lv+1));b.querySelector('i').style.width=(h.dead>0?0:h.hp/h.max*100)+'%'});
  // lingkaran kecil di potret: hitung mundur jurus otomatis
  [['raka',G.cdA,JURUS.angin.cd],['laras',G.cdF,JURUS.api.cd]].forEach(([k,cd,max])=>{const p=$('h-'+k).querySelector('.pip');p.style.setProperty('--q',(1-cd/max)*100+'%');p.classList.toggle('siap',!cd)});
  const can=canCall();$('waves').hidden=!can;
  $('waves').querySelectorAll('button').forEach(b=>{b.style.setProperty('--p',G.timer===null?'0%':(1-G.timer/JEDA_GELOMBANG)*100+'%');b.setAttribute('aria-label','Panggil gelombang '+(G.wave+1))});
  if(!can&&waveOpen){waveOpen=null;untip()}
  $('ring').querySelectorAll('button').forEach(b=>b.classList.toggle('kurang',+b.dataset.cost>G.gold));
  view.classList.toggle('aim',!!G.aim);
  const A={raka:'Tekan jalan tujuan Kapten Raka',laras:'Tekan jalan tujuan Laras',met:'Tekan sasaran hujan meteor',rein:'Tekan tempat bala bantuan muncul',rally:'Tekan titik kumpul prajurit'};
  setText($('arah'),A[G.aim]||'');$('arah').hidden=!G.aim}

/* --- menekan peta --- */
function plots(){view.querySelectorAll('.plot').forEach(b=>b.remove());M.plots.forEach(([c,r],i)=>{const b=document.createElement('button');b.className='plot';b.setAttribute('aria-label','Lahan '+(i+1));b.dataset.i=i;b.onclick=e=>{if(e.detail===0){e.stopPropagation();openRing(i);$('ring').firstChild.focus()}};$('hud').prepend(b)});place()}
view.addEventListener('click',e=>{if(screen||G.demo||G.over||e.target.closest('button:not(.plot),#tip'))return;
  const [px,py]=toWorld(e.clientX,e.clientY);
  if(G.aim){({met:meteor,rein:reinforce,raka:(a,b)=>moveHero(raka(),a,b),laras:(a,b)=>moveHero(laras(),a,b),rally:(a,b)=>setRally(G.rallyOf,a,b)})[G.aim](px,py);G.aim=null;G.sel=-1;ui();return}
  const hh=$('ring').hidden&&G.heroes.find(h=>!h.dead&&Math.abs(px-h.x)<10&&py>h.y-24&&py<h.y+5);if(hh){G.aim=hh.key;ui();return}
  const i=M.plots.findIndex(([c,r])=>px>=c*T-2&&px<=(c+2)*T+2&&py>=r*T-(G.towers.some(t=>M.plots[t.i][0]===c&&M.plots[t.i][1]===r)?12:2)&&py<=(r+2)*T+2),was=G.sel;
  closeRing();waveOpen=null;if(i>=0&&i!==was)openRing(i);ui()});
const aim=a=>()=>{const on=G.aim!==a;closeRing();G.aim=on?a:null;ui()};$('met').onclick=aim('met');$('rein').onclick=aim('rein');['raka','laras'].forEach(k=>$('h-'+k).onclick=aim(k));
addEventListener('keydown',e=>{if(G.demo||G.over||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
  if(screen==='baru'){if(k==='escape'||k==='p')paham();return}
  if(k==='escape'){if(G.aim||G.sel>=0){closeRing();G.aim=null;ui()}else pause(!G.paused)}
  else if(k==='p')pause(!G.paused);
  else if(!screen){const b={1:$('h-raka'),2:$('h-laras'),3:$('met'),4:$('rein')}[k];if(b&&!b.disabled)b.click();if(k==='g'){closeRing();nextWave()}if(k==='z')act.zoom();
    const a={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}[k];if(a&&cam.z>3){e.preventDefault();setCam(cam.x+a[0]*28,cam.y+a[1]*28)}}});
/* --- geser dan zoom dengan jari atau mouse --- */
const jari=new Map();let geser=false,jarak=0;
view.addEventListener('pointerdown',e=>{if(!jari.size)geser=false;if(screen||e.target.closest('button:not(.plot)'))return;jari.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});if(jari.size===2){const [a,b]=[...jari.values()];jarak=dist(a,b)}});
addEventListener('pointermove',e=>{const p=jari.get(e.pointerId);if(!p)return;const sx=e.clientX-p.x,sy=e.clientY-p.y,dx=putar?sy:sx,dy=putar?-sx:sy;p.x=e.clientX;p.y=e.clientY;
  if(jari.size===2){geser=true;const [a,b]=[...jari.values()],d=dist(a,b);if(d>jarak*1.22||d<jarak*.82){zoom(cam.z+(d>jarak?1:-1),(a.x+b.x)/2,(a.y+b.y)/2);jarak=d}return}
  if(!geser&&Math.hypot(p.x-p.x0,p.y-p.y0)<8)return;
  if(!geser){geser=true;cam.fx=cam.x;cam.fy=cam.y}const f=viewW()/view.clientWidth;cam.fx=Math.max(0,Math.min(COLS*T-viewW(),(cam.fx??cam.x)-dx*f));cam.fy=Math.max(0,Math.min(ROWS*T-viewH(),(cam.fy??cam.y)-dy*f));setCam(cam.fx,cam.fy)});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{jari.delete(e.pointerId);cam.fx=cam.fy=undefined});
view.addEventListener('click',e=>{if(geser&&e.detail){geser=false;e.stopPropagation();e.preventDefault()}},true);
// roda mouse untuk zoom
view.addEventListener('wheel',e=>{if(screen)return;e.preventDefault();const t=performance.now();if(t-(cam.t||0)<140)return;cam.t=t;zoom(cam.z+(e.deltaY<0?1:-1),e.clientX,e.clientY)},{passive:false});
addEventListener('resize',()=>{if(G&&!G.demo&&!$('ring').hidden)closeRing();layout()});
// browser baru mengizinkan suara setelah pemain menyentuh layar atau menekan tombol
for(const n of['pointerdown','pointerup','keydown'])addEventListener(n,()=>{try{MUSIK.siap()}catch{}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!screen)pause(true);MUSIK.diam(document.hidden)});
paint(document);isiBuku();face($('fRaka'),'pahlawan');face($('fLaras'),'laras');put($('cA'),ASET.puyuh[1][0]);face($('fRein'),'relawan');
document.querySelectorAll('#scr-cara canvas[data-n]').forEach(c=>put(c,ASET.char[c.dataset.n].idle[0]));put($('cT'),ASET.tower.pemanah[0]);

/* ============ 7. LOOP UTAMA ============ */
let last=0,uiT=0;
function loop(t){const dt=Math.min(.05,(t-last)/1000);last=t;
  if(G.demo)step(dt);else if(!G.paused&&!G.over)for(let i=0;i<G.speed;i++)if(!G.over&&!G.paused)step(dt);
  if(sayT>0&&(sayT-=dt)<=0)$('say').textContent='';
  draw();if(screen==='baru')gambarMonster($('kM'),(t/150|0)%4);if((uiT+=dt)>.1){uiT=0;ui()}requestAnimationFrame(loop)}
// simpan keadaan saat halaman diperbarui; gelombang yang belum selesai diulang
const HOT=self.claude?.hot,OLD={archer:'pemanah',barracks:'barak',mage:'penyihir',cannon:'meriam'};
HOT?.snapshot?.(()=>G.demo||G.over?{d:diff}:{v:3,g:G.gold,l:G.lives,w:Math.max(0,G.wave-(G.running?1:0)),t:G.towers.map(t=>[t.i,t.type,t.lv,t.mate?t.mate.i:-1,t.cab]),m:M.id,d:diff,x:G.heroes.map(h=>h.xp)});
function start(d){layout();if(LEVEL_SULIT[d?.d])diff=d.d;
  if(d?.t&&!d.o&&(d.w>0||d.t.length)){play(MAPS[d.m]?d.m:0);G.gold=d.g;G.lives=d.l;G.wave=d.w;d.t.forEach(([i,ty,lv,,cab])=>{ty=OLD[ty]||ty;if(d.v!==3){if(TOWERS[ty]){G.gold+=TOWERS[ty].cost;for(let l=0;l<lv;l++)G.gold+=upCost({type:ty,lv:l})}return} // peta lama: menaranya diuangkan
    if(M.plots[i]&&TOWERS[ty])build(i,ty,true,lv,cab||0)});if(d.t[0]?.length>3){const c=i=>G.towers.find(t=>t.i===i);G.towers.forEach(putus);d.t.forEach(([i,,,m])=>{const t=c(i),o=c(m);if(t&&o&&!t.mate)sambung(t,o,true)})}G.heroes.forEach((h,i)=>{h.xp=(Array.isArray(d.x)?d.x[i]:d.x)||0;while(h.lv<4&&h.xp>=HERO.xp[h.lv+1])heroUp(h)});pause(true)}
  else toMenu();
  requestAnimationFrame(loop)}
// untuk coba-coba dari console browser: game.G.gold = 9999
self.game={CABANG,stat,gabung,pisah,KOMBO_MUSUH,gantiPasangan,FOES,spawn,cam,setCam,zoom,toScreen,get G(){return G},get M(){return M},step,build,upgrade,nextWave,upCost,TOWERS,MAPS,openMap:play,moveHero,castFire,castWind,set diff(v){diff=v}};
HOT?.ready?HOT.ready(start):start(HOT?.data);
}
