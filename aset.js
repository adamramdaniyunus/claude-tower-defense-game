/* =====================================================================
   ASET PENJAGA LEMBAH: semua gambar dibuat lewat kode, tanpa file luar.
   Karakter digambar seperti boneka: kaki, badan, kepala, lengan, senjata.
   Satu fungsi pose menghasilkan animasi untuk semua karakter.
   Hasil: ASET.char[nama] = {idle:[..2], walk:[..4], attack:[..4], die:[..3]}
   Ukuran frame 48x32 piksel, telapak kaki di baris ke-29, tengah di x=20.
   ===================================================================== */
const ASET=(()=>{
const W=48,H=32,CX=20,O='#1d1624';
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

/* ---- kanvas piksel kecil ---- */
function pix(w=W,h=H){
  const a=new Array(w*h),g={w,h,a,fx:[],
    p(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<w&&y<h)a[y*w+x]=c},
    r(x,y,ww,hh,c){for(let j=0;j<hh;j++)for(let i=0;i<ww;i++)g.p(x+i,y+j,c)},
    line(x,y,deg,from,to,c,th=1){const q=deg*Math.PI/180;for(let t=from;t<=to;t+=.5){const u=x+Math.cos(q)*t,v=y+Math.sin(q)*t;g.p(u,v,c);if(th>1){g.p(u+1,v,c);g.p(u,v+1,c)}}},
    at(deg,x,y,t){const q=deg*Math.PI/180;return[x+Math.cos(q)*t,y+Math.sin(q)*t]}};
  return g}
/* ubah jadi gambar: rebahkan bila perlu, lalu beri garis tepi otomatis */
function jadi(g,rebah=0){
  let a=g.a;const w=g.w,h=g.h;
  if(rebah){const b=new Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=a[y*w+x];if(!c)continue;const nx=CX+10-(29-y),ny=Math.min(29,29-(x-CX+5)-(rebah===1?5:0));if(nx>0&&nx<w&&ny>0)b[ny*w+nx]=c}a=b}
  const c=mk(w,h),x=c.getContext('2d');
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){let q=a[j*w+i];
    if(!q&&((i&&a[j*w+i-1])||(i<w-1&&a[j*w+i+1])||(j&&a[(j-1)*w+i])||(j<h-1&&a[(j+1)*w+i])))q=O;
    if(q){x.fillStyle=q;x.fillRect(i,j,1,1)}}
  g.fx.forEach(([i,j,q])=>{x.fillStyle=q;x.fillRect(Math.round(i),Math.round(j),1,1)});
  return c}

/* ---- pose: a,b geser kaki; arm sudut lengan; wp sudut senjata; bob naik turun ---- */
const POSE={
  idle:[{},{bob:1,arm:46}],
  walk:[{a:-2,b:2,lb:1,arm:30},{bob:-1,la:1},{a:2,b:-2,la:1,arm:52},{bob:-1,lb:1}],
  attack:[{arm:-60,wp:-125,sh:-1},{arm:-95,wp:-150,sh:-2,bob:-1},{arm:5,wp:18,sh:3,a:-2,b:3,sw:1},{arm:35,wp:40,sh:2,a:-1,b:2}],
  die:[{arm:-70,wp:-100,sh:-2,ko:1},{ko:1,arm:-40,wp:-40,rebah:1},{ko:1,arm:-40,wp:-40,rebah:2}]};

function orang(s,q){
  const p={a:0,b:0,la:0,lb:0,bob:0,sh:0,arm:40,wp:-68,...q},g=pix(),c=CX+p.sh,y=p.bob,K=s.skin,k=s.skinD;
  // jubah belakang
  if(s.cape){g.r(c-8,19+y,4,8,s.capeD);g.r(c-7,18+y,3,9,s.cape)}
  // kaki
  if(s.robe){g.r(c-5+(p.a>0?1:0),25,10,4,s.body);g.r(c-5,25,3,4,s.bodyD);g.r(c-5,28,10,1,s.trim)}
  g.r(c-4+p.b,26-p.lb,3,3,s.legD);g.r(c-4+p.b,28-p.lb,4,2,s.bootD||s.boot);
  g.r(c+1+p.a,26-p.la,3,3,s.leg);g.r(c+1+p.a,28-p.la,4,2,s.boot);
  // badan
  g.r(c-5,19+y,10,7,s.body);g.r(c-5,19+y,3,7,s.bodyD);g.r(c-5,24+y,10,1,s.belt);g.p(c+2,24+y,s.trim);
  if(s.chest)g.r(c-1,20+y,5,3,s.chest);
  if(s.tabard){g.r(c,20+y,3,6,s.tabard)}
  // kepala dasar
  const h=11+y;g.r(c-5,h,11,8,K);g.r(c-5,h,2,8,k);g.r(c-5,h+7,11,1,k);
  const eye=(cl,w)=>{[1,4].forEach(e=>{if(p.ko){g.p(c+e,h+4,O);g.p(c+e+1,h+4,O)}else{if(w)g.r(c+e,h+3,2,2,w);g.r(c+e+(w?1:0),h+3,1,2,cl)}})};
  s.head(g,c,h,p,eye,s);
  // perisai di lengan belakang
  if(s.shield){const u=c-9,v=19+y;g.r(u,v,6,6,s.shield);g.r(u+1,v+6,4,1,s.shield);g.r(u,v,2,6,s.shieldD);g.r(u+2,v+1,2,5,s.trim);g.r(u+1,v+2,4,1,s.trim)}
  // lengan depan dan senjata
  const sx=c+2,sy=21+y,[hx,hy]=g.at(p.arm,sx,sy,4.5);
  s.weapon&&s.weapon(g,hx,hy,p.wp,p);
  for(let t=0;t<=3;t+=.5){const[u,v]=g.at(p.arm,sx,sy,t);g.r(u-1,v-1,3,3,s.sleeve||s.body)}
  g.r(hx-1,hy-1,3,3,s.glove||K);
  // tameng kayu besar di depan badan
  if(s.tameng&&!p.ko){const u=c+6,v=14+y;g.r(u,v,5,15,'#9a6a3c');g.r(u,v,1,15,'#c48f55');g.r(u+4,v+1,1,13,'#6b3f22');g.r(u,v,5,1,'#c3cedb');g.r(u,v+14,5,1,'#8392a8');g.r(u+1,v+6,3,3,'#c3cedb');g.p(u+2,v+7,'#fff')}
  // jejak ayunan
  if(p.sw&&!s.magic)for(let d=-75;d<=25;d+=3){const n=(d+75)/100;for(let r=0;r<1+n*3;r++)g.fx.push([...g.at(d,sx,sy,14-r),n>.6?'#ffffff':'#dfeaf5'])}
  if(p.sw&&s.magic){const[u,v]=g.at(p.wp,hx,hy,9);for(let d=0;d<360;d+=45)g.fx.push([...g.at(d,u,v,5),s.magic])}
  return jadi(g,p.rebah)}

/* ---- senjata ---- */
const pedang=(len,c='#dfe8f2',d='#8fa0b8',gold='#e0a93a')=>(g,x,y,w)=>{g.line(x,y,w,2,len,c,2);g.line(x,y,w+4,3,len-1,d);const[u,v]=g.at(w,x,y,2);g.line(u,v,w+90,-2,2,gold);g.line(x,y,w,-2,1,'#6b3f22')};
const kapak=(big=0,m='#c3cedb')=>(g,x,y,w)=>{g.line(x,y,w,-3,9+big,'#7a4a2b',2);const[u,v]=g.at(w,x,y,7+big);for(let i=-2-big;i<=2+big;i++)g.line(...g.at(w,u,v,i*.8),w+90,1,4+big-Math.abs(i)*.4,Math.abs(i)>1?'#8392a8':m)};
const gada=(g,x,y,w)=>{g.line(x,y,w,-2,5,'#7a4a2b',2);const[u,v]=g.at(w,x,y,8);g.r(u-2,v-2,5,5,'#8a5530');g.r(u-2,v-2,2,2,'#b97a47');[[-3,0],[3,0],[0,-3],[0,3]].forEach(([a,b])=>g.p(u+a,v+b,'#fff8e8'))};
const bom=(g,x,y,w,p)=>{x=Math.round(x);y=Math.round(y)-2;g.r(x-2,y-3,6,7,'#323949');g.r(x-3,y-2,8,5,'#323949');g.r(x-1,y-2,2,2,'#8392a8');g.r(x+1,y-5,1,2,'#d9bf8e');g.r(x+2,y-7,2,2,p.a?'#ffd65c':'#ff7a3d')};
const tulang=(g,x,y,w)=>{g.line(x,y,w,-2,8,'#fff8e8',2);const[u,v]=g.at(w,x,y,9);g.r(u-1,v-2,3,2,'#fff8e8');g.r(u-1,v+1,3,2,'#d9cfb4')};
const tongkat=c=>(g,x,y,w)=>{g.line(x,y,w,-6,8,'#6b3f22',1);const[u,v]=g.at(w,x,y,10);g.r(u-2,v-2,4,4,c);g.r(u-1,v-1,1,1,'#fff')};

// busur: p.tarik = seberapa jauh tali ditarik
const busur=(g,x,y,w,p)=>{x=Math.round(x)+1;y=Math.round(y);for(let t=-8;t<=8;t++){const u=x+3-Math.round(t*t*.07);g.r(u,y+t,2,1,Math.abs(t)>6?'#ffd65c':'#a5432a')}
  const k=p.tarik||0;for(let t=-8;t<=8;t++)g.p(x-1-Math.round(k*(1-Math.abs(t)/8)),y+t,'#fff1d0');
  if(k){g.r(x-k,y,k+8,1,'#6b3f22');g.r(x+7,y-1,3,3,'#ff7a3d');g.r(x+8,y-2,2,3,'#ffd65c');g.p(x+9,y,'#fff')}};

/* ---- kepala ---- */
const KEPALA={
  helm(g,c,h,p,eye,s){eye(O);g.r(c-5,h-2,11,4,s.metal);g.r(c-4,h-3,9,1,s.metal);g.r(c-5,h-1,3,8,s.metalD);g.r(c-2,h-2,3,1,'#fff');g.r(c-5,h+2,11,1,s.metalD);if(s.plume){g.r(c-3,h-6,5,3,s.plume);g.r(c-6,h-5,4,5,s.plume);g.r(c-6,h-3,2,4,s.plumeD)}},
  pahlawan(g,c,h,p,eye,s){eye('#2a4d9c');const y='#ffcf4a',d='#d8962a';g.r(c-6,h-2,11,4,y);g.r(c-6,h+1,3,7,y);g.r(c-6,h+4,2,5,d);g.r(c-3,h-4,8,3,y);g.r(c+4,h-3,3,3,y);g.r(c-1,h-3,4,1,'#fff0a8');g.r(c-6,h+1,12,1,'#d8402f');g.r(c-9,h+1+(p.bob||0),3,2,'#d8402f')},
  laras(g,c,h,p,eye,s){eye('#7a2a18');const o='#ff7a3d',r='#c43d22',y='#ffd65c',w=p.bob||0;g.r(c-6,h-2,11,4,o);g.r(c-6,h+1,3,6,o);g.r(c-6,h+4,2,3,r);g.r(c-4,h-4,8,2,o);g.r(c-2,h-3,4,1,y);g.r(c+3,h+1,3,2,o);
    g.r(c-9,h-1,4,4,o);g.r(c-11,h+2+w,4,6,o);g.r(c-11,h+5+w,2,5,r);g.r(c-9,h+8+w,2,3,y);g.r(c-7,h,2,2,y)},
  orc(g,c,h,p,eye,s){g.r(c-8,h+2,4,2,s.skin);g.p(c-9,h+1,s.skin);g.r(c-7,h+3,2,1,'#c77f6a');eye(O,'#ffe36b');g.r(c,h+2,6,1,s.skinD);g.r(c+1,h+6,5,1,O);g.r(c+1,h+5,1,2,'#fff8e8');g.r(c+5,h+5,1,2,'#fff8e8');if(s.mohawk){g.r(c-3,h-3,5,3,s.mohawk);g.r(c-5,h-1,3,3,s.mohawk)}},
  zirah(g,c,h,p,eye,s){eye('#ff5a3d','#ffe36b');g.r(c-5,h-2,11,5,s.metal);g.r(c-5,h,3,8,s.metalD);g.r(c+2,h+2,1,5,s.metal);g.r(c-2,h-2,4,1,'#eef4fa');[[c-6,-1],[c+6,1]].forEach(([u,d])=>{g.r(u,h-2,2,3,'#fff1d0');g.r(u+d,h-4,2,3,'#fff1d0');g.p(u+d*2,h-5,'#fff1d0')});g.r(c+1,h+5,1,2,'#fff8e8');g.r(c+5,h+5,1,2,'#fff8e8')},
  dukun(g,c,h,p,eye,s){const b='#fff1d0';g.r(c-2,h,8,8,b);g.r(c-2,h+6,8,2,'#d9bf8e');g.r(c,h+2,2,3,O);g.r(c+4,h+2,2,3,O);if(!p.ko){g.p(c+1,h+3,'#7be04f');g.p(c+5,h+3,'#7be04f')}g.r(c+1,h+6,1,2,O);g.r(c+3,h+6,1,2,O);[['#d8402f',-6,0],['#ffd65c',-3,-2],['#3fb3c9',0,-1]].forEach(([q,u,v])=>{g.r(c+u,h-5+v,2,6-v,q)});g.r(c-6,h,11,1,'#6b3f22')},
  tengkorak(g,c,h,p,eye,s){const O2='#1d1624';g.r(c-4,h-2,9,2,s.skin);g.r(c,h+2,3,3,O2);g.r(c+4,h+2,2,3,O2);if(!p.ko){g.p(c+1,h+3,'#ff5a3d');g.p(c+4,h+3,'#ff5a3d')}g.r(c+3,h+5,1,1,O2);g.r(c,h+7,6,1,O2);[1,3,5].forEach(i=>g.p(c+i,h+7,s.skin));g.r(c-5,h+5,2,3,s.skinD);g.r(c-6,h-3,11,2,'#6b3f22');g.r(c-6,h-2,3,3,'#6b3f22')},
  goblin(g,c,h,p,eye,s){eye('#1d1624','#fff36b');g.r(c-10,h+1,5,2,s.skin);g.r(c-8,h+3,3,2,s.skinD);g.r(c+6,h+4,3,2,s.skin);g.r(c+2,h+6,4,1,'#1d1624');g.p(c+3,h+6,'#fff');g.p(c+5,h+6,'#fff');g.r(c-5,h-2,11,3,'#8a5530');g.r(c-3,h-4,7,2,'#8a5530');g.r(c,h-2,3,2,'#8fd8f2');g.r(c+4,h-2,2,2,'#8fd8f2')},
  troll(g,c,h,p,eye,s){eye('#1d1624','#ffe36b');g.r(c,h+1,6,1,s.skinD);g.r(c+5,h+3,4,4,s.skin);g.r(c+5,h+6,4,1,s.skinD);g.r(c-8,h+2,3,4,s.skin);g.r(c+1,h+7,4,1,'#1d1624');g.r(c+1,h+5,1,2,'#fff8e8');[[-4,-5,5],[-1,-6,6],[2,-4,4]].forEach(([u,v,n])=>g.r(c+u,h+v,2,n+1,'#ff7a3d'));g.r(c-6,h-2,4,5,'#d8562a')},
  barbar(g,c,h,p,eye,s){eye('#1d1624');const r='#d8562a',d='#a83c1c';g.r(c-1,h+5,7,3,r);g.r(c,h+8,5,2,r);g.r(c+1,h+10,3,1,d);g.r(c-6,h+1,3,8,r);g.r(c-6,h+5,2,5,d);g.r(c-5,h-2,11,4,'#8392a8');g.r(c-5,h-2,3,4,'#59647a');g.r(c-3,h-3,7,1,'#c3cedb');[[c-7,-1],[c+6,1]].forEach(([u,q])=>{g.r(u,h-3,2,3,'#fff1d0');g.r(u+q,h-5,2,3,'#fff1d0')})},
  raja(g,c,h,p,eye,s){KEPALA.orc(g,c,h,p,eye,s);const y='#ffd65c',d='#d8962a';g.r(c-5,h-2,11,3,y);g.r(c-5,h-2,3,3,d);[-5,-1,2,5].forEach(u=>g.r(c+u,h-5,1,3,y));g.p(c+1,h-1,'#d8402f');g.p(c+4,h-1,'#58d0c0')},
  tudung(g,c,h,p,eye,s){eye(O);g.r(c-6,h-2,11,3,s.hood);g.r(c-6,h,4,9,s.hood);g.r(c-6,h+2,2,7,s.hoodD);g.r(c-4,h-4,7,2,s.hood);g.r(c-7,h-3,3,2,s.hood)}};

const SPEK={
  prajurit:{name:'Prajurit',skin:'#f6c79a',skinD:'#d99a6c',body:'#3f74d6',bodyD:'#2a4d9c',belt:'#6b3f22',trim:'#ffd65c',leg:'#59647a',legD:'#434c60',boot:'#6b3f22',metal:'#c3cedb',metalD:'#8392a8',plume:'#3f74d6',plumeD:'#2a4d9c',shield:'#3f74d6',shieldD:'#2a4d9c',glove:'#8392a8',weapon:pedang(9),head:KEPALA.helm},
  relawan:{name:'Relawan',skin:'#d99a6c',skinD:'#b3764b',body:'#5da345',bodyD:'#3f7a33',belt:'#6b3f22',trim:'#ffd65c',leg:'#8a5530',legD:'#6b3f22',boot:'#4a2c18',hood:'#5da345',hoodD:'#3f7a33',weapon:kapak(),head:KEPALA.tudung},
  paladin:{name:'Paladin',skin:'#f6c79a',skinD:'#d99a6c',body:'#fbf6e4',bodyD:'#cfc6a8',belt:'#d8962a',trim:'#ffd65c',chest:'#ffd65c',leg:'#c3cedb',legD:'#8392a8',boot:'#d8962a',metal:'#fbf6e4',metalD:'#cfc6a8',plume:'#ffd65c',plumeD:'#d8962a',shield:'#ffd65c',shieldD:'#d8962a',cape:'#3f74d6',capeD:'#2a4d9c',glove:'#d8962a',weapon:pedang(11,'#fff6c8','#ffd65c'),head:KEPALA.helm},
  barbar:{name:'Barbar',skin:'#eab080',skinD:'#c4854f',body:'#eab080',bodyD:'#c4854f',belt:'#4a2c18',trim:'#ffd65c',tabard:'#8a5530',leg:'#8a5530',legD:'#6b3f22',boot:'#4a2c18',sleeve:'#eab080',weapon:kapak(2),head:KEPALA.barbar},
  pahlawan:{name:'Kapten Raka',skin:'#f6c79a',skinD:'#d99a6c',body:'#f4f1e6',bodyD:'#c9c3b0',belt:'#8a5530',trim:'#ffd65c',chest:'#ffd65c',leg:'#434c60',legD:'#323949',boot:'#8a5530',cape:'#e2483a',capeD:'#a82d28',glove:'#8a5530',weapon:pedang(11,'#c8f6ff','#5bb8d6'),head:KEPALA.pahlawan},
  laras:{name:'Laras',skin:'#e8b088',skinD:'#c98a62',body:'#4a3560',bodyD:'#33244a',belt:'#ffd65c',trim:'#ff7a3d',chest:'#6b4c86',leg:'#33244a',legD:'#251a38',boot:'#a5432a',cape:'#c43d22',capeD:'#8f2a1a',glove:'#a5432a',weapon:busur,head:KEPALA.laras,
    pose:{idle:[{arm:25},{bob:1,arm:30}],walk:[{a:-2,b:2,lb:1,arm:20},{bob:-1,la:1,arm:25},{a:2,b:-2,la:1,arm:30},{bob:-1,lb:1,arm:25}],attack:[{arm:0,tarik:3},{arm:-4,tarik:6,sh:-1},{arm:0,sh:1},{arm:12}]}},
  orc:{name:'Orc',skin:'#7fbf45',skinD:'#538b31',body:'#9a5b34',bodyD:'#74411f',belt:'#4a2c18',trim:'#fff1d0',leg:'#538b31',legD:'#3f6d25',boot:'#4a2c18',sleeve:'#7fbf45',mohawk:'#d8402f',weapon:gada,head:KEPALA.orc},
  zirah:{name:'Orc berzirah',skin:'#7fbf45',skinD:'#538b31',body:'#a9b7c8',bodyD:'#76859b',belt:'#434c60',trim:'#d8402f',chest:'#dbe5ef',leg:'#76859b',legD:'#59647a',boot:'#434c60',metal:'#a9b7c8',metalD:'#76859b',sleeve:'#a9b7c8',glove:'#59647a',weapon:kapak(1),head:KEPALA.zirah},
  tameng:{name:'Orc bertameng',skin:'#7fbf45',skinD:'#538b31',body:'#6b4c36',bodyD:'#4f3524',belt:'#4a2c18',trim:'#ffd65c',leg:'#538b31',legD:'#3f6d25',boot:'#4a2c18',sleeve:'#7fbf45',mohawk:'#3f74d6',weapon:gada,head:KEPALA.orc,tameng:1},
  kerangka:{name:'Kerangka',skin:'#fff8e8',skinD:'#d9cfb4',body:'#5b5468',bodyD:'#433d50',belt:'#d9cfb4',trim:'#fff8e8',chest:'#d9cfb4',leg:'#fff8e8',legD:'#d9cfb4',boot:'#d9cfb4',sleeve:'#fff8e8',weapon:tulang,head:KEPALA.tengkorak},
  goblin:{name:'Goblin bom',skin:'#b5c93a',skinD:'#86992a',body:'#b8452f',bodyD:'#8a2f20',belt:'#4a2c18',trim:'#ffd65c',leg:'#6b4c36',legD:'#4f3524',boot:'#4a2c18',sleeve:'#b5c93a',weapon:bom,head:KEPALA.goblin,pose:{walk:[{a:-3,b:3,lb:1,arm:-30},{bob:-1,la:2,arm:-35},{a:3,b:-3,la:1,arm:-30},{bob:-1,lb:2,arm:-35}]}},
  troll:{name:'Troll rawa',skin:'#4fa39a',skinD:'#357a74',body:'#8a5530',bodyD:'#6b3f22',belt:'#fff1d0',trim:'#d8402f',chest:'#4fa39a',leg:'#357a74',legD:'#285f5a',boot:'#285f5a',sleeve:'#4fa39a',weapon:gada,head:KEPALA.troll},
  dukun:{name:'Dukun',skin:'#6aa86a',skinD:'#477d50',body:'#7b4aa3',bodyD:'#57307a',belt:'#ffd65c',trim:'#ffd65c',robe:1,leg:'#477d50',legD:'#376340',boot:'#376340',weapon:tongkat('#7be04f'),magic:'#7be04f',head:KEPALA.dukun},
  bos:{name:'Raja Orc',skin:'#b06fc4',skinD:'#7c4391',body:'#434c60',bodyD:'#2f3646',belt:'#ffd65c',trim:'#d8402f',chest:'#59647a',leg:'#7c4391',legD:'#5f3171',boot:'#2f3646',cape:'#a82d28',capeD:'#761d1f',sleeve:'#b06fc4',glove:'#ffd65c',weapon:kapak(2,'#ffe9a0'),head:KEPALA.raja}};

/* ---- Kapten Raka: digambar khusus, lebih besar dan lebih halus (frame 64x46) ---- */
const RW={o:'#fff0a6',h:'#ffd049',H:'#e09a2c',q:'#a8641c',s:'#ffd9b0',S:'#f0b284',t:'#c97f52',e:'#2748a8',i:'#7fb8ff',w:'#ffffff',r:'#ee4f3f',R:'#ab2b28',b:'#8a4f18',m:'#a5523c',p:'#f79a80',k:'#1d1624',
  y:'#ffd65c',g:'#fff6c4',G:'#c9852a',c:'#fbf6e4',C:'#d3c9ab',d:'#6b3f22',D:'#4a2c18',n:'#47557c',N:'#323c5c',u:'#4f86ea',U:'#2f59b0'};
const KEPALA_RAKA=['......hh...hh....','...hhhoohhhoohh..','..hoooohhooohhhh.','.hhohhhohhhhohhhh','HhhhhhhhhhhhhhhhH','HhrrrrrrrrrrrrrrR','HHRrrrwrrrrrwrrrR','HhHRRRRRRRRRRRRR.','HHhSsbbbssssbbbs.','HqHSswessssswess.','.HtSsweissssweis.','.HqSpsesssspsess.','..HtSpssssssssps.','...qtSSssmmmssS..','.....tttSSSSSt...'];
const BADAN_RAKA=['..yggyyyyG..','.CyygkkgyyG.','.CyyykkyyyG.','CCcGyyyyGccc','CCccccccccc.','.DddddygddD.','.CCccGcccGc.','.CCcCcccCcc.'];
const cetak=(g,x,y,rows)=>rows.forEach((r,j)=>[...r].forEach((q,i)=>RW[q]&&g.p(x+i,y+j,RW[q])));
function raka(q){const p={a:0,b:0,la:0,lb:0,bob:0,sh:0,arm:48,wp:-62,f:0,sw:0,lean:0,...q},g=pix(64,46),c=27+p.sh,K=43,y=K-30+Math.round(p.bob);
  // jubah berkibar: tiap baris bergeser mengikuti gelombang
  for(let j=0;j<19;j++){const o=Math.sin(p.f*Math.PI/4+j*.42)*j*.16,x0=c-7-j*(.34+p.lean*.05)+o,w=8+j*.28;for(let i=0;i<w;i++){const u=i/w,lip=Math.sin(u*9+p.f*Math.PI/4+j*.2);if(j>16&&lip>.55)continue;g.p(x0+i,y+12+j,u<.16?'#7f1d20':lip>.6?'#ff6b57':lip<-.5?'#a82d28':'#d93d32')}}
  // ujung ikat kepala
  for(let i=0;i<8;i++){const o=Math.sin(p.f*Math.PI/4+i*.7)*1.5;g.r(c-9-i,y+4+o+i*.35,1,2,i>5?RW.R:RW.r);g.p(c-9-i,y+7+Math.sin(p.f*Math.PI/4+i*.7+1)*1.6+i*.5,RW.R)}
  // kaki belakang lalu depan
  const kaki=(x,l,A,B,S)=>{g.r(x,y+20,4,K-y-22-l,A);g.r(x,y+20,1,K-y-22-l,B);g.r(x-1,K-5-l,5,2,S?RW.y:RW.G);g.r(x-1,K-3-l,6,3,S?RW.d:RW.D);g.r(x+2,K-3-l,3,1,S?'#96603a':RW.d);g.r(x-1,K-1-l,6,1,RW.D)};
  kaki(c-4+Math.round(p.b),Math.round(p.lb),RW.N,'#252d47',0);kaki(c+1+Math.round(p.a),Math.round(p.la),RW.n,RW.N,1);
  cetak(g,c-6,y+13,BADAN_RAKA);
  // lengan belakang
  g.r(c-7,y+14,3,5,RW.C);g.r(c-7,y+18,3,2,RW.D);
  const hx0=c-8+Math.round(p.kx||0);cetak(g,hx0,y-2,KEPALA_RAKA);
  if(p.ko){[4,11].forEach(u=>{g.r(hx0+u,y+7,4,3,RW.s);g.r(hx0+u,y+8,4,1,RW.k)})}else if(p.kedip){[5,12].forEach(u=>{g.r(hx0+u,y+7,3,3,RW.s);g.r(hx0+u,y+8,3,1,RW.b)})}
  if(p.teriak){g.r(hx0+9,y+11,4,3,'#7a2a22');g.r(hx0+9,y+11,4,1,'#fff')}
  // pedang angin
  const sx=c+2,sy=y+17,[hx,hy]=g.at(p.arm,sx,sy,6),W=p.wp,q1=W*Math.PI/180,nx=-Math.sin(q1),ny=Math.cos(q1);
  for(let t=3;t<=17;t+=.4){const[u,v]=g.at(W,hx,hy,t),l=t>15?.4:1;for(let k=-l;k<=l;k+=.5)g.p(u+nx*k,v+ny*k,k<0?'#ffffff':k>0?'#5bb8d6':'#c8f6ff')}
  for(let k=-3;k<=3;k+=.5){const[u,v]=g.at(W,hx,hy,2.4);g.p(u+nx*k,v+ny*k,Math.abs(k)>2?RW.G:RW.y)}g.line(hx,hy,W,-3,1,RW.d);{const[u,v]=g.at(W,hx,hy,-3.5);g.p(u,v,'#5bd6ff')}
  // lengan depan: lengan baju, sarung tangan, pelindung bahu biru
  for(let t=0;t<=5;t+=.5){const[u,v]=g.at(p.arm,sx,sy,t);g.r(u-1.5,v-1.5,3,3,t<3?(t<1.5?RW.c:RW.C):RW.d)}g.r(hx-1.5,hy-1.5,4,4,RW.d);g.r(hx-1.5,hy-1.5,3,1,'#96603a');
  g.r(sx-3,sy-4,6,4,RW.u);g.r(sx-3,sy-4,6,1,'#9cc0ff');g.r(sx-3,sy-1,6,1,RW.U);g.r(sx-3,sy,6,1,RW.y);g.p(sx+2,sy-3,'#fff');
  // sapuan angin
  if(p.sw)for(let d=-95;d<=38;d+=1.6){const n=(d+95)/133,tebal=(1+n*5)*p.sw;for(let r=0;r<tebal;r++)g.fx.push([...g.at(d,sx,sy,22-r),r<1?'#8fdcf5':n>.55?'#ffffff':'#d3f3ff'])}
  g.cx=27;g.kaki=K;return tepi(g,p.rebah)}
// beri garis tepi; saat rebah gambar diputar 90 derajat
function tepi(g,rebah){let a=g.a;const w=g.w,h=g.h;if(rebah){const b=new Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=a[y*w+x];if(!q)continue;const nx=g.cx+13-(g.kaki-1-y),ny=Math.min(g.kaki-1,g.kaki-1-(x-g.cx+7)-(rebah===1?7:0));if(nx>0&&nx<w&&ny>0)b[ny*w+nx]=q}g.a=b}
  const c=mk(w,h),x=c.getContext('2d');a=g.a;for(let j=0;j<h;j++)for(let i=0;i<w;i++){let q=a[j*w+i];if(!q&&((i&&a[j*w+i-1])||(i<w-1&&a[j*w+i+1])||(j&&a[(j-1)*w+i])||(j<h-1&&a[(j+1)*w+i])))q=O;if(q){x.fillStyle=q;x.fillRect(i,j,1,1)}}
  g.fx.forEach(([i,j,q])=>{x.fillStyle=q;x.fillRect(Math.round(i),Math.round(j),1,1)});c.cx=g.cx;c.kaki=g.kaki+1;return c}
const RAKA={idle:[0,1,2,3,4,5,6,7].map(f=>raka({f,bob:f>2&&f<7?1:0,arm:48+(f>2&&f<7?4:0),wp:-62+(f>2&&f<7?3:0),kedip:f===5})),
  walk:[0,1,2,3,4,5,6,7].map(f=>{const s=f*Math.PI/4;return raka({f:f*2,lean:4,a:Math.cos(s)*4,b:-Math.cos(s)*4,la:Math.max(0,-Math.sin(s))*3,lb:Math.max(0,Math.sin(s))*3,bob:-Math.abs(Math.sin(s))*1.6,arm:42+Math.cos(s)*16,wp:-50+Math.cos(s)*10})}),
  attack:[{f:0,arm:-75,wp:-135,sh:-1,b:-2,a:1},{f:1,arm:-112,wp:-172,sh:-2,b:-3,a:1,bob:1},{f:2,arm:-60,wp:-70,sh:2,a:3,b:-3,sw:.5,teriak:1,lean:3},{f:3,arm:8,wp:16,sh:5,a:4,b:-4,bob:1,sw:1,teriak:1,lean:5},{f:4,arm:34,wp:48,sh:4,a:4,b:-3,bob:1,sw:.45,lean:4},{f:5,arm:46,wp:10,sh:2,a:2,b:-1}].map(raka),
  die:[raka({arm:-80,wp:-110,sh:-3,ko:1,f:2}),raka({ko:1,arm:-50,wp:-60,rebah:1,f:3}),raka({ko:1,arm:-50,wp:-60,rebah:2,f:4})]};
RAKA.idle[0].wajah=[18,10];

/* ---- makhluk bukan manusia ---- */
function lendir(w,h,sh=0,up=0,ko){const g=pix(),c=CX+sh,A='#58d0c0',B='#2f9a92',L='#b8fff2';
  for(let j=0;j<h;j++){const f=Math.sqrt(1-((h-1-j)/h)**2),n=Math.max(2,Math.round(w*f));g.r(c-n,29-h+1+j-up,n*2,1,j>h*.65?B:A)}
  if(h>4){g.r(c-w+4,31-h-up,3,1,L);g.r(c-w+3,32-h-up,2,2,L);const e=30-Math.ceil(h*.55)-up;[1,5].forEach(i=>ko?g.r(c+i,e+1,2,1,O):(g.r(c+i,e,2,2,O),g.p(c+i,e,'#fff')));if(!ko)g.r(c+3,e+3,2,1,B)}
  return jadi(g)}
function kelelawar(f,sh=0,ko){const g=pix(),c=CX+sh,y=ko?25:17-f*.3,A='#a25fd0',B='#6b3796',L='#d79cf5';
  for(let i=3;i<=13;i++){const t=(i-3)/10,wy=y-f*Math.sin(t*2.4)+t*t*3,n=Math.max(2,6-(i%4)-t*2);[-1,1].forEach(s=>{g.r(c+s*i,wy-1,1,n+1,s<0?B:A);g.p(c+s*i,wy-1,L)})}
  g.r(c-3,y-3,7,7,A);g.r(c-3,y-3,2,7,B);g.r(c-3,y-6,2,3,B);g.r(c+2,y-6,2,3,A);
  [0,3].forEach(i=>ko?g.r(c+i-1,y,2,1,O):g.r(c+i-1,y-1,1,2,'#ffe36b'));g.p(c,y+3,'#fff');g.p(c+2,y+3,'#fff');return jadi(g)}
function serigala(L,o={}){const g=pix(),c=CX-2,y=o.y||0,A='#8f9bb0',B='#626d84',C='#dfe5ee',hs=o.hs||0;
  if(!o.ko){[[c-8,L[0],B],[c+2,L[1],B],[c-6,L[2],A],[c+4,L[3],A]].forEach(([u,d,q])=>{g.r(u+d/2,24+y,3,3,q);g.r(u+d,26,3,3,q);g.r(u+d,28,4,1,C)})}
  else [c-8,c-3,c+3].forEach(u=>g.r(u,28,6,1,B));
  g.r(c-9,18+y,15,7,A);g.r(c-9,18+y,15,2,B);g.r(c-6,24+y,10,1,C);
  g.line(c-9,19+y,o.ko?170:205,0,6,B,2);g.r(c-15,o.ko?20+y:15+y,2,2,C);
  const u=c+4+hs,v=(o.ko?20:13)+y;g.r(u,v,9,8,A);g.r(u,v,3,8,B);g.r(u+8,v+3,5,3,C);g.r(u+12,v+3,1,1,O);g.r(u+1,v-3,3,3,B);g.r(u+5,v-3,2,3,A);
  if(o.ko)g.r(u+5,v+3,2,1,O);else{g.r(u+5,v+2,2,2,'#ff5a3d')}
  if(o.bite){g.r(u+7,v+6,5,1,'#a82d28');g.p(u+8,v+6,'#fff');g.p(u+11,v+6,'#fff');g.r(u+7,v+7,4,1,C)}else g.r(u+7,v+6,4,1,B);
  return jadi(g)}

function golem(L,o={}){const g=pix(),c=CX+(o.sh||0),y=o.y||0,A='#9aa0a6',B='#6c727c',C='#c6cbd0',M='#6fae3c';
  if(!o.ko){g.r(c-7+L[0],24,5,6,B);g.r(c+2+L[1],24,5,6,A)}
  g.r(c-9,11+y,17,14,A);g.r(c-9,11+y,5,14,B);g.r(c-8,11+y,15,2,C);g.r(c-9,22+y,17,3,B);g.r(c-7,10+y,6,2,M);g.r(c+3,14+y,4,2,M);
  g.r(c-1,15+y,4,5,'#1d1624');g.r(c,16+y,2,3,o.ko?'#434c60':'#58d0e8');[[c-5,17],[c-4,18],[c-4,19],[c+5,19],[c+4,20]].forEach(([u,v])=>g.p(u,v+y,'#434c60'));
  g.r(c-3,4+y,10,7,A);g.r(c-3,4+y,3,7,B);g.r(c-3,4+y,10,1,C);g.r(c,6+y,2,2,o.ko?'#434c60':'#58d0e8');g.r(c+4,6+y,2,2,o.ko?'#434c60':'#58d0e8');
  g.r(c-13,12+y+(L[2]||0),5,9,B);g.r(c-14,19+y+(L[2]||0),6,5,B);g.r(c+7+(o.pk||0),12+y+(L[3]||0),5,9,A);g.r(c+7+(o.pk||0),19+y+(L[3]||0)-(o.pk?6:0),7,6,C);return jadi(g)}
function hantu(f,o={}){const g=pix(),c=CX+(o.sh||0),y=5+(o.y||0),A='#c9d8ff',B='#8f9fe0',C='#ffffff';const h=o.h||20;
  for(let j=0;j<h;j++){const w=j<6?Math.round(Math.sqrt(1-((6-j)/6.5)**2)*8):8+Math.round(j/h*2),d=Math.round(Math.sin(j*.45+f*1.57)*(j/h)*2.4);
    for(let i=-w;i<w;i++){if(j>h-5&&Math.sin((i+f*2)*1.1)>(h-j)/5)continue;g.p(c+i+d,y+j,i<-w*.45?B:i>w*.55&&j<9?C:A)}}
  if(h>12){[[1,0],[5,0]].forEach(([i])=>g.r(c+i-1,y+6,2,3,'#33244a'));g.r(c+1,y+11,3,o.b?4:2,'#33244a');const q=o.b?7:9;g.r(c+q,y+(o.b?8:11),4,3,A);g.r(c-10,y+12,3,3,B)}
  return jadi(g)}

const char={};
for(const n in SPEK){char[n]={};for(const a in POSE)char[n][a]=(SPEK[n].pose?.[a]||POSE[a]).map(p=>orang(SPEK[n],p))}
char.pahlawan=RAKA;
char.lendir={idle:[lendir(9,10),lendir(10,9)],walk:[lendir(9,10),lendir(11,7),lendir(8,12,0,2),lendir(9,11,0,1)],attack:[lendir(11,7,-1),lendir(8,13,0,2),lendir(12,8,4),lendir(10,9,1)],die:[lendir(11,6,0,0,1),lendir(12,5,0,0,1),lendir(14,2)]};
char.kelelawar={idle:[kelelawar(5),kelelawar(-4)],walk:[kelelawar(7),kelelawar(2),kelelawar(-6),kelelawar(1)],attack:[kelelawar(8,-1),kelelawar(3,1),kelelawar(-7,4),kelelawar(1,2)],die:[kelelawar(8),kelelawar(5,0,1),kelelawar(-1,0,1)]};
char.serigala={idle:[serigala([0,0,0,0]),serigala([0,0,0,0],{y:1})],walk:[serigala([-3,3,-2,4],{y:-1}),serigala([0,0,1,0]),serigala([4,-3,3,-2]),serigala([1,0,0,1],{y:-1})],attack:[serigala([1,-1,1,-1],{hs:-2,y:1}),serigala([0,-1,0,-1],{hs:-1}),serigala([-3,3,-3,3],{hs:4,y:-1,bite:1}),serigala([-1,1,-1,1],{hs:2})],die:[serigala([2,-2,2,-2],{y:1}),serigala([],{ko:1,y:3}),serigala([],{ko:1,y:4})]};
char.golem={idle:[golem([0,0]),golem([0,0],{y:1})],walk:[golem([-2,2,1,-1]),golem([0,0,0,0],{y:-1}),golem([2,-2,-1,1]),golem([0,0],{y:-1})],attack:[golem([0,0,0,-4],{sh:-2}),golem([0,0,0,-8],{sh:-3}),golem([-1,2,0,2],{sh:2,pk:4}),golem([0,1],{sh:1})],die:[golem([1,-1,2,2],{y:2,ko:1}),golem([],{y:5,ko:1}),golem([],{y:7,ko:1})]};
char.hantu={idle:[hantu(0),hantu(2,{y:1})],walk:[hantu(0),hantu(1,{y:-1}),hantu(2,{y:-2}),hantu(3,{y:-1})],attack:[hantu(0,{sh:-2}),hantu(1,{sh:-3,y:-1}),hantu(2,{sh:4,b:1}),hantu(3,{sh:2,b:1})],die:[hantu(0,{b:1}),hantu(1,{h:9,y:-2}),hantu(2,{h:4,y:-3})]};
const NAMA={golem:'Golem batu',hantu:'Hantu',lendir:'Lendir',kelelawar:'Kelelawar',serigala:'Serigala'};for(const n in SPEK)NAMA[n]=SPEK[n].name;
// tinggi karakter, untuk meletakkan bar darah
for(const n in char){const c=char[n].walk[0],w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;let y=0;while(y<h&&!Array.from({length:w},(_,i)=>d[(y*w+i)*4+3]).some(Boolean))y++;char[n].top=(c.kaki||30)-y}

// versi putih untuk efek kena pukul
const putih={};function flash(img,q='#fff'){const m=putih[q]??=new Map();if(!m.has(img)){const c=mk(img.width,img.height),x=c.getContext('2d');x.drawImage(img,0,0);x.globalCompositeOperation='source-in';x.fillStyle=q;x.fillRect(0,0,c.width,c.height);c.cx=img.cx;c.kaki=img.kaki;m.set(img,c)}return m.get(img)}
const ANIM=['idle','walk','attack','die'];
function lembar(n){const A=char[n],f=A.walk[0],k=Math.max(...ANIM.map(a=>A[a].length)),c=mk(f.width*k,f.height*4),x=c.getContext('2d');ANIM.forEach((a,j)=>A[a].forEach((q,i)=>x.drawImage(q,i*f.width,j*f.height)));return c}

/* ---- menara 32x48, dasar di bawah ---- */
const ATAP={pemanah:['#d8593c','#9c3727'],barak:['#3f74d6','#2a4d9c'],penyihir:['#9a5cc4','#643489'],meriam:['#4f5a6b','#323949']};
// warna atap untuk dua cabang di tingkat 4
const ATAP4={pemanah:[['#3f7a45','#275230'],['#eda53a','#b06a1c']],barak:[['#fbf6e4','#cfc6a8'],['#b8452f','#7d2a1c']],penyihir:[['#3f8fd6','#24588f'],['#4a3560','#2c1c3e']],meriam:[['#7d2a1c','#521810'],['#4f5a6b','#323949']]};
function menara(type,lv,cab){
  const c=mk(32,48),x=c.getContext('2d'),R=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a,b+4,w,h)},[A,B]=cab===undefined?ATAP[type]:ATAP4[type][cab],Y='#ffd65c',Yd='#d8962a';
  const batu=(a,b,w,h)=>{R(a-1,b-1,w+2,h+2,O);R(a,b,w,h,'#c4c6b8');R(a,b,2,h,'#dfe0d2');const s=Math.ceil(w*.36);R(a+w-s,b,s,h,'#8f9389');for(let j=2;j<h-1;j+=4)for(let i=(j/4|0)%2*3+1;i<w-4;i+=7)R(a+i,b+j,4,1,i>w-s-2?'#6f736b':'#a2a598');R(a,b+h-2,w,2,'#73776f')};
  const atap=(cx,b,half,h)=>{for(let j=0;j<h;j++){const w=Math.round(half*(j+1)/h);R(cx-w-1,b+j,w*2+2,1,O);R(cx-w,b+j,w,1,A);R(cx,b+j,w,1,B);if(j%3===2&&w>3)R(cx-w+1,b+j,w-1,1,B)}R(cx-half-1,b+h,half*2+2,1,O);if(lv>1)R(cx-half,b+h-1,half*2,1,Y)};
  const bendera=(a,b,q=Y)=>{R(a,b,1,9,O);R(a+1,b,6,3,q);R(a+1,b+3,3,1,q)};
  x.fillStyle='#0b241a55';x.beginPath();x.ellipse(17,44,15,4,0,0,7);x.fill();
  if(type==='pemanah'){const u=lv;batu(9,22-u,14,19+u);R(5,17-u,22,6,O);R(6,18-u,20,4,'#b97a47');R(6,20-u,20,2,'#8a5530');for(let i=0;i<5;i++)R(8+i*4,18-u,1,4,'#6b3f22');R(7,9-u,2,8,O);R(23,9-u,2,8,O);
    const org=a=>{R(a,11-u,5,6,'#f6c79a');R(a-1,9-u,7,4,'#5da345');R(a+3,14-u,1,2,O)};if(lv>1){org(10);org(17)}else org(13);
    atap(16,1-u,12,8);R(13,31,6,10,O);R(14,32,4,9,'#6b3f22');if(lv>0){R(4,24,4,9,O);R(5,24,2,8,Y);R(24,24,4,9,O);R(25,24,2,8,Y)}}
  if(type==='barak'){batu(4,25,24,16);atap(16,12,15,12);R(11,29,10,12,O);R(12,30,8,11,'#8a5530');R(15,30,1,11,'#6b3f22');R(17,35,2,1,Y);R(6,29,3,5,O);R(7,30,1,3,'#7ff0ff');R(23,29,3,5,O);R(24,30,1,3,'#7ff0ff');
    if(lv>0)bendera(5,7);if(lv>1){bendera(25,7,'#e2483a');R(13,17,6,6,O);R(14,18,4,4,Y)}}
  if(type==='penyihir'){batu(10,19,12,22);R(6,16,20,5,O);R(7,17,18,3,Y);R(7,19,18,1,Yd);atap(16,3,10,12);const m=cab===0?'#fff36b':cab===1?'#7be04f':lv>1?'#ff9cf0':'#7ff0ff';R(13,24,6,8,O);R(14,25,4,6,m);R(15,26,1,3,'#fff');R(14,-3,4,6,O);R(15,-2,2,4,m);R(13,35,6,6,O);
    if(lv>0){[[3,9],[26,12]].forEach(([a,b])=>{R(a-1,b-1,5,7,O);R(a,b,3,5,m);R(a,b,1,2,'#fff')})}}
  if(type==='meriam'&&cab===undefined){batu(4,26,24,15);for(let i=0;i<4;i++){R(3+i*7,20,6,7,O);R(4+i*7,21,4,5,'#c4c6b8');R(7+i*7,21,1,5,'#8f9389')}
    const u=lv*2,w=12+lv*2,a=16-w/2;R(a-1,9-u,w+2,14+u,O);R(a,10-u,w,12+u,A);R(a+w-5,10-u,5,12+u,B);R(a+1,10-u,2,12+u,'#7b8796');R(a-2,7-u,w+4,5,O);R(a-1,8-u,w+2,3,lv>1?Y:lv?'#d98b3a':'#8392a8');if(lv>0)R(a,16-u,w,2,lv>1?Y:'#d98b3a');R(12,31,8,10,O);R(13,32,6,9,'#4a2c18')}
  /* --- hiasan khusus cabang --- */
  const perak='#c3cedb';
  if(type==='meriam'&&cab!==undefined){batu(3,27,26,14);for(let i=0;i<4;i++){R(2+i*7,21,7,7,O);R(3+i*7,22,5,5,'#c4c6b8');R(7+i*7,22,1,5,'#8f9389')}R(12,32,8,9,O);R(13,33,6,8,'#4a2c18');
    if(cab===0){R(4,6,24,17,O);R(5,7,22,15,A);R(19,7,8,15,B);R(7,8,2,13,'#c2553f');R(2,3,28,6,O);R(3,4,26,4,Y);R(3,7,26,1,Yd);R(7,4,18,2,O);R(5,15,22,2,Y)}
    else for(const [u,v] of [[3,8],[12,4],[21,8]]){R(u,v,8,16,O);R(u+1,v+1,6,14,A);R(u+5,v+1,2,14,B);R(u+1,v+1,1,14,'#7b8796');R(u-1,v-1,10,4,O);R(u,v,8,2,Y);R(u+1,v+9,6,1,Y)}}
  if(type==='pemanah'&&cab===0){R(13,10,19,5,O);R(14,11,17,1,perak);R(14,12,17,2,'#7b8796');R(28,10,3,4,Y);R(17,8,7,3,O);R(18,9,5,1,'#7ff0ff');R(15,-4,2,6,O)}
  if(type==='pemanah'&&cab===1){[[0,16],[25,16]].forEach(([u,v])=>{R(u,v+6,7,5,O);R(u+1,v+7,5,3,'#b97a47');R(u+1,v+1,5,6,'#f6c79a');R(u+1,v,5,3,'#eda53a');R(u+3,v+3,1,2,O)})}
  if(type==='penyihir'&&cab===0){[[1,18,1],[27,18,-1]].forEach(([u,v,d])=>{[[0,0],[1,1],[2,2],[1,3],[0,4],[1,5],[2,6],[1,7]].forEach(([p,q])=>{R(u+p*d,v+q,2,1,'#fff36b')})});R(12,-4,8,2,'#fff36b');R(13,-2,6,2,'#fff')}
  if(type==='penyihir'&&cab===1){R(12,9,8,6,O);R(13,10,6,3,'#fff8e8');R(14,11,1,1,O);R(17,11,1,1,O);R(14,13,4,1,'#fff8e8')}
  if(type==='barak'&&cab===0){R(12,15,8,9,O);R(13,16,6,7,'#3f74d6');R(15,16,2,7,Y);R(13,18,6,2,Y)}
  if(type==='barak'&&cab===1){R(11,15,10,7,O);R(12,16,8,5,'#fff8e8');R(13,18,2,2,O);R(17,18,2,2,O);[[8,12,1],[22,12,-1]].forEach(([u,v,d])=>{R(u,v,2,5,'#fff1d0');R(u+d*2,v+3,2,3,'#fff1d0')})}
  return c}
const tower={};for(const t in ATAP)tower[t]=[menara(t,0),menara(t,1),menara(t,2),menara(t,2,0),menara(t,2,1)]; // 0-2 tingkat 1-3, 3-4 cabang

/* ---- gerbang kerajaan dan hiasan ---- */
const gerbang=(()=>{const c=mk(30,50),x=c.getContext('2d'),R=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a,b,w,h)};
  R(3,18,24,32,O);R(4,19,22,31,'#c4c6b8');R(17,19,9,31,'#8f9389');for(let j=0;j<7;j++)for(let i=j%2*3;i<20;i+=7)R(5+i,22+j*4,4,1,i>11?'#6f736b':'#a2a598');
  for(let i=0;i<4;i++){R(1+i*7,12,7,8,O);R(2+i*7,13,5,6,i>1?'#8f9389':'#c4c6b8')}
  R(5,30,17,20,O);R(7,28,13,3,O);R(7,31,13,19,'#3a2418');R(7,31,13,1,'#6b3f22');for(let i=0;i<4;i++)R(8+i*3,31,1,12,'#8392a8');R(7,36,13,1,'#8392a8');
  R(14,0,1,13,O);R(15,0,10,5,'#e2483a');R(15,5,6,2,'#a82d28');R(18,1,2,3,'#ffd65c');return c})();
const bulat=(R,a,b,rr,f)=>{for(let j=-rr;j<=rr;j++){const w=Math.round(Math.sqrt(rr*rr+rr*.8-j*j));R(a-w,b+j,w*2+1,1,f)}};
const hias=f=>{const c=mk(22,30),x=c.getContext('2d'),R=(a,b,w,h,q)=>{x.fillStyle=q;x.fillRect(a,b,w,h)};R(3,26,17,3,'#0b241a44');f(R);return c};
const DEKOR={
  pohon:hias(R=>{R(9,19,5,9,O);R(10,19,3,8,'#7a4a2b');bulat(R,11,12,10,O);bulat(R,11,12,9,'#2f6a35');bulat(R,10,11,7,'#3f8740');bulat(R,8,8,4,'#5da345');R(6,6,3,1,'#8fd068');R(14,15,2,2,'#e2483a');R(9,17,2,2,'#e2483a')}),
  semak:hias(R=>{bulat(R,7,22,6,O);bulat(R,14,21,6,O);bulat(R,7,22,5,'#2f6a35');bulat(R,14,21,5,'#3f8740');bulat(R,13,19,2,'#5da345')}),
  kaktus:hias(R=>{const g='#5a9a4a',d='#3a6f38';const b=(a,y,w,h)=>{R(a-1,y-1,w+2,h+2,O)},q=(a,y,w,h)=>{R(a,y,w,h,g);R(a+w-2,y,2,h,d)};b(8,5,6,23);b(2,12,4,8);b(2,17,7,4);b(16,9,4,8);b(13,14,7,4);q(8,5,6,23);q(2,12,4,8);R(2,17,7,3,g);q(16,9,4,8);R(13,14,6,3,d);R(9,8,1,16,'#8fd068');R(9,2,4,3,'#ff8fa3')}),
  batu:hias(R=>{R(3,17,16,11,O);R(6,13,10,5,O);R(4,18,14,9,'#c98a55');R(7,14,8,5,'#e0a56b');R(12,18,6,9,'#99603a');R(5,18,4,2,'#f0c088')}),
  cemara:hias(R=>{R(9,23,4,5,O);R(10,23,2,4,'#6b3f22');[[1,6,5],[6,8,7],[12,10,9]].forEach(([y,h,w])=>{for(let j=0;j<h;j++){const k=Math.round(w*(j+1)/h)+1;R(11-k-1,y+j,k*2+2,1,O);R(11-k,y+j,k*2,1,j<h*.45?'#ffffff':'#2f7a72');R(11,y+j,k,1,j<h*.45?'#cfe3f2':'#1f5a58')}});R(0,22,0,0,O)}),
  es:hias(R=>{[[9,6,5,22],[3,14,5,14],[15,16,4,12]].forEach(([a,y,w,h])=>{R(a-1,y,w+2,h,O);R(a,y-1,w,1,O);R(a,y+1,w,h-2,'#8fd8f2');R(a+1,y+1,1,h-3,'#fff');R(a+w-2,y+1,2,h-2,'#4f9fcf')})})};

/* ---- efek jurus: angin puyuh 36x42 dan nyala api 14x18 ---- */
const puyuh=[0,1].map(api=>[0,1,2,3].map(f=>{const c=mk(36,42),x=c.getContext('2d'),R=(a,b,w,h,q)=>{x.fillStyle=q;x.fillRect(Math.round(a),b,Math.round(w),h)},P=api?['#8f2a1a','#e2483a','#ff7a3d','#ffd65c']:['#4f7f9c','#8fc3dc','#cfeefa','#ffffff'];
  // tiap baris bergeser sedikit, garis miringnya berputar mengikuti frame
  for(let j=0;j<40;j++){const w=Math.round(5+j*.62+Math.sin(j*.9+f*Math.PI/2)*1.6),o=Math.round(18+Math.sin(j*.21+f*Math.PI/2)*2.4-w/2);
    for(let i=0;i<w;i++){const u=i/w,s=Math.sin(u*3.2+j*.62-f*Math.PI/2),edge=i<1||i>=w-1||j===0;
      if(j>34&&s<-.1)continue;R(o+i,40-j,1,1,edge?P[0]:s>.72?P[3]:s>.1?P[2]:s>-.65?P[1]:P[0])}}
  return c}));
const api=[0,1,2].map(f=>{const c=mk(14,18),x=c.getContext('2d');[['#c43d22',[15,17,14][f],6],['#ff7a3d',[11,12,13][f],4.4],['#ffd65c',[7,6,8][f],2.8]].forEach(([q,h,w])=>{x.fillStyle=q;for(let j=0;j<h;j++){const n=Math.max(1,Math.round(w*Math.pow(1-j/h,.75)*(j<2?.8:1)));x.fillRect(Math.round(7+Math.sin(j*.7+f*2.1)*j*.12)-n,17-j,n*2,1)}});return c});

/* ---- tileset 16x16 dengan tiga suasana ---- */
const SUASANA={
  lembah:{g:'#6cb34c',g2:'#5da345',d:'#48883a',road:'#dcb676',road2:'#c79d5e',rim:'#a97c45',w:'#3f9fd0',w2:'#7cc8e8',wr:'#e2cf96',dekor:['pohon','pohon','semak']},
  gurun:{g:'#ecc77c',g2:'#deb365',d:'#c48f4a',road:'#b9764a',road2:'#a3623b',rim:'#8a4d2e',w:'#2fa7a8',w2:'#8fe3d4',wr:'#7fae4a',dekor:['kaktus','batu','kaktus']},
  salju:{g:'#e6f0f8',g2:'#d0e0ee',d:'#a9c2da',road:'#a08f8c',road2:'#8b7a79',rim:'#6f6168',w:'#86cdec',w2:'#d8f4ff',wr:'#ffffff',dekor:['cemara','cemara','es']}};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function tile(key,B){
  const c=mk(16,16),x=c.getContext('2d'),T=16,R=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a,b,w,h)};
  R(0,0,T,T,B.g);for(let i=0;i<7;i++){const a=rnd()*14|0,b=1+rnd()*14|0;R(a,b,1,2,B.g2);R(a+1,b+1,1,1,B.g2)}
  if(key==='grass1'){R(4,5,1,4,B.d);R(6,3,1,6,B.d);R(8,6,1,3,B.d)}
  if(key==='grass2'){const f=B===SUASANA.salju?['#ffffff','#8fd8f2','#a9c2da']:B===SUASANA.gurun?['#fff1d0','#c48f4a','#e0a56b']:['#fff8e8','#ffd65c','#ff9c8a'];R(5,6,3,1,f[0]);R(6,5,1,3,f[0]);R(6,6,1,1,f[1]);R(11,11,2,2,f[2])}
  if(key==='grass3'){R(5,8,6,4,B.d);R(5,7,5,4,'#a9ab9c');R(6,7,3,1,'#dcdccf')}
  const m=key.match(/^(road|water)(\d{4})(\d{4})$/);
  if(m){const road=m[1]==='road',e=[...m[2]].map(Number),n=[...m[3]].map(Number),rim=road?B.rim:B.wr,G=B.g;
    R(0,0,T,T,road?B.road:B.w);for(let i=0;i<5;i++)R(2+rnd()*10|0,2+rnd()*12|0,road?2:4,1,road?B.road2:B.w2);
    if(e[0]){R(0,0,T,3,G);R(0,3,T,1,B.d);R(0,4,T,2,rim)}if(e[2]){R(0,13,T,3,G);R(0,12,T,1,rim)}
    if(e[3]){R(0,0,3,T,G);R(3,e[0]?4:0,1,e[2]?9:T,rim)}if(e[1]){R(13,0,3,T,G);R(12,e[0]?4:0,1,e[2]?9:T,rim)}
    if(e[0]&&e[3])R(3,3,3,3,G);if(e[0]&&e[1])R(10,3,3,3,G);if(e[2]&&e[3])R(3,10,3,3,G);if(e[2]&&e[1])R(10,10,3,3,G);
    [[0,0],[13,0],[13,13],[0,13]].forEach(([a,b],i)=>{if(n[i]){R(a,b,3,3,G);R(a,b?12:3,3,1,rim)}})}
  return c}

/* ---- ikon ---- */
const ikon=(rows,P)=>{const c=mk(12,12),x=c.getContext('2d');rows.forEach((r,j)=>[...r].forEach((q,i)=>{if(P[q]){x.fillStyle=P[q];x.fillRect(i,j,1,1)}}));return c};
const PK={k:O,r:'#e2483a',w:'#fff',y:'#ffd65c',b:'#8a5530',o:'#ff7a3d',g:'#7be04f'};
const icon={
  tengkorak:ikon(['..kkkkkkkk..','.kwwwwwwwwk.','kwwwwwwwwwwk','kwwwwwwwwwwk','kwkkwwwwkkwk','kwkkwwwwkkwk','kwwwwkkwwwwk','.kwwwwwwwwk.','..kwwwwwwk..','..kwkwwkwk..','..kwkwwkwk..','...kkkkkk...'],PK),
  meteor:ikon(['........yyy.','......yyoo.y','....yyooo...','...yooooy...','..kkkkoo.y..','.kbbbbko....','kbbrbbbk.o..','kbbbbbbk....','kbrbbbbk....','kbbbbrbk....','.kbbbbk.....','..kkkk......'],PK),
  naik:ikon(['.....kk.....','....kggk....','...kggggk...','..kggggggk..','.kggggggggk.','kkkkggggkkkk','...kggggk...','...kggggk...','...kggggk...','...kggggk...','...kkkkkk...'],PK),
  bendera:ikon(['.kk.........','.kbkkkkkk...','.kbrrrrrrkk.','.kbrrrrrrrk.','.kbrrrrrk...','.kbrrrrrrrk.','.kbkkkkkkkk.','.kbk........','.kbk........','.kbk........','kkbkk.......','.kkk........'],PK),
  centang:ikon(['............','..........kk','.........kgk','........kggk','.......kggk.','kk....kggk..','kgk..kggk...','kggkkggk....','.kggggk.....','..kggk......','...kk.......'],PK),
  angin:ikon(['............','.wwwwwwwwww.','kkkkkkkkkkkk','..wwwwwwwww.','..kkkkkkkkk.','...wwwwwww..','...kkkkkkk..','....wwwww...','....kkkkk...','.....www....','.....kkk....','......w.....'],{k:'#5fa3c4',w:'#e8fbff'}),
  api:ikon(['.....r......','.....rr.....','...r.rrr....','...rrror.r..','..rrroorrr..','..rroooorr..','.rrooyoorrr.','.rrooyyoorr.','.rrooyyoorr.','.rrooyyoorr.','..rrooooor..','...rrrrrr...'],PK),
  kaca:ikon(['...wwww.....','..w....w....','.w..ww..w...','.w..ww..w...','.w.wwww.w...','.w..ww..w...','..w.ww.w....','...wwwwww...','.......www..','........www.','.........ww.','............'],PK),
  rantai:ikon(['............','.......kkkk.','......kyyyyk','.....kykkkyk','....kkk..kyk','..kkkykkkyk.','.kykkkykkk..','kyk..kkk....','kykkkyk.....','kyyyyk......','.kkkk.......','............'],PK),
  jeda:ikon(['............','..www..www..','..www..www..','..www..www..','..www..www..','..www..www..','..www..www..','..www..www..','..www..www..','..www..www..','............'],PK),
  penuh:ikon(['............','.wwww..wwww.','.w........w.','.w........w.','.w........w.','............','............','.w........w.','.w........w.','.w........w.','.wwww..wwww.','............'],PK),
  bintang:ikon(['.....kk.....','....kyyk....','....kyyk....','kkkkyyyykkkk','kyyyywyyyyyk','.kyyyyyyyyk.','..kyyyyyyk..','..kyyyyyyk..','.kyyykkyyyk.','.kyykkkkyyk.','.kkk....kkk.','............'],PK),
  hati:ikon(['............','..kkk..kkk..','.krrrkkrrrk.','krwrrrrrrrrk','krwrrrrrrrrk','krrrrrrrrrrk','.krrrrrrrrk.','..krrrrrrk..','...krrrrk...','....krrk....','.....kk.....'],PK),
  emas:ikon(['....kkkk....','..kkyyyykk..','.kyywwyyyyk.','.kywybbyyyk.','kyywybbyyyyk','kyyyybbyyyyk','kyyyybbyyyyk','kyyyybbyyyyk','.kyyybbyyyk.','.kyyyyyyyyk.','..kkyyyykk..','....kkkk....'],PK)};
return {puyuh,api,W,H,CX,mk,char,NAMA,ANIM,flash,lembar,tower,gerbang,DEKOR,SUASANA,tile,icon};
})();
