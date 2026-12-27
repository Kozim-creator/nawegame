'use strict';
const $=id=>document.getElementById(id), R=Math.random, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
if(!window.THREE){$('panel').textContent='Не удалось загрузить 3D-библиотеку. Проверьте интернет и обновите страницу.';throw new Error('no three');}
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);

/* ---------- данные ---------- */
const W={
 pistol:{n:'П-9 «Шмель»',dmg:28,rate:.19,mag:12,res:60,rl:1.3,spr:.012,kick:.018,snd:520},
 smg:{n:'СТ-4 «Стриж»',dmg:21,rate:.075,mag:30,res:150,rl:1.8,spr:.028,kick:.011,auto:1,snd:700},
 rifle:{n:'АР-17 «Вепрь»',dmg:34,rate:.105,mag:30,res:120,rl:2.3,spr:.015,kick:.017,auto:1,snd:380},
 shotgun:{n:'Б-12 «Бур»',dmg:15,rate:.85,mag:7,res:35,rl:2.6,spr:.07,kick:.06,pel:9,snd:200},
 sniper:{n:'СВ-8 «Игла»',dmg:115,rate:1.35,mag:5,res:25,rl:3,spr:.09,kick:.09,zoom:22,snd:150},
 revolver:{n:'Р-6 «Кобра»',dmg:62,rate:.45,mag:6,res:36,rl:2.2,spr:.01,kick:.05,snd:260},
 lmg:{n:'РП-100 «Медведь»',dmg:30,rate:.09,mag:100,res:200,rl:4.5,spr:.034,kick:.012,auto:1,snd:300},
 marks:{n:'ВС-20 «Беркут»',dmg:62,rate:.3,mag:15,res:60,rl:2.6,spr:.02,kick:.035,zoom:32,snd:240},
 tec:{n:'АП-32 «Шершень»',dmg:18,rate:.065,mag:25,res:100,rl:1.6,spr:.034,kick:.012,auto:1,snd:760},
 wasp:{n:'ПДВ-50 «Оса»',dmg:19,rate:.067,mag:50,res:150,rl:2.6,spr:.024,kick:.009,auto:1,snd:650},
 rhino:{n:'БП-5 «Носорог»',dmg:31,rate:.095,mag:30,res:120,rl:2.6,spr:.012,kick:.016,auto:1,zoom:40,snd:340},
 hush:{n:'АС-9 «Шёпот»',dmg:33,rate:.11,mag:20,res:100,rl:2.1,spr:.009,kick:.012,auto:1,snd:1300},
 storm:{n:'АД-12 «Шквал»',dmg:12,rate:.3,mag:12,res:48,rl:3.2,spr:.08,kick:.035,pel:8,auto:1,snd:230},
 hammer:{n:'КС-12 «Молот»',dmg:200,rate:1.9,mag:4,res:16,rl:3.8,spr:.12,kick:.14,zoom:18,snd:100},
 vulcan:{n:'ВК-50 «Вулкан»',dmg:58,rate:.32,mag:7,res:35,rl:2.1,spr:.011,kick:.065,snd:190}
};
const KNIVES={klyk:['Клык',0],tesak:['Тесак',700],shtyk:['Штык',900],serp:['Серп',1400],babochka:['Мотылёк',2000],stilet:['Стилет',1800],kunai:['Кунай',2400],machete:['Мачете',2800],katana:['Вакидзаси',4000]};
for(const k in KNIVES)W[k]={n:'Нож «'+KNIVES[k][0]+'»',dmg:55,rate:.55,melee:1,spr:0,kick:0,snd:900};
const GUNS=['pistol','vulcan','revolver','tec','smg','wasp','rifle','hush','rhino','lmg','shotgun','storm','marks','sniper','hammer'],PRICE=[150,350,800,1800,4000];
const RAR=[['Обычный','#8aa0b8',60],['Редкий','#3d8bff',26],['Эпический','#b05cff',11],['Легендарный','#ffb020',4],['Тайный','#ff3b4e',1.5]];
const SK=[ // id, имя, редкость, узор, цвета
 ['base','Заводской',0,'plain',['#3a4048','#22262b']],
 ['sand','Пыльник',0,'camo',['#b59a6a','#8a7048','#d6c094']],
 ['moss','Болотник',0,'camo',['#4d6238','#2c3a22','#7b8a52']],
 ['ice','Позёмка',1,'camo',['#cfe6f5','#7fa9c8','#ffffff']],
 ['hex','Соты',1,'hex',['#12314a','#27c2d6']],
 ['wave','Прибой',1,'wave',['#0b3d6b','#35d0ba','#d9fff6']],
 ['tiger','Уссурийский',2,'stripe',['#e8791c','#17110c']],
 ['neon','Неонка',2,'circuit',['#140a24','#ff2bd6','#22e8ff']],
 ['lava','Магма',3,'cracks',['#1a0b08','#ff5a10','#ffd23a']],
 ['gold','Самородок',3,'camo',['#d9a520','#f7d66a','#9c6f0c']],
 ['code','Шифр ✦',2,'circuit',['#04140a','#39ff6a','#0a8f3a'],1],
 ['plasma','Плазма ✦',3,'wave',['#12043a','#ff3df2','#3df2ff'],1],
 ['aurora','Сияние ✦',3,'camo',['#06283d','#36f59a','#7a5cff'],1],
 ['inferno','Пекло ✦',3,'cracks',['#200500','#ff3b00','#ffe14a'],1],
 ['asphalt','Асфальт',0,'dots',['#4a4d52', '#26282b', '#8a8f96']],
 ['brick','Кирпич',0,'check',['#8e4a32', '#5e2d1e']],
 ['navy','Флотский',0,'camo',['#24385c', '#142038', '#4a638c']],
 ['mint','Мята',0,'wave',['#9fe0c8', '#4aa88c', '#e6fff6']],
 ['wood','Орех',0,'stripe',['#8a5a30', '#4a2c14']],
 ['steel','Сталь',0,'circuit',['#7d8894', '#4c545e', '#c3ccd6']],
 ['carbon','Карбон',1,'check',['#15171a', '#33383f']],
 ['rust','Ржавчина',1,'dots',['#7a3a17', '#c8691f', '#3a1c0c']],
 ['arctic','Арктика',1,'hex',['#e8f4ff', '#3a78b5']],
 ['jungle','Джунгли',1,'stripe',['#4f7a2a', '#142408']],
 ['sunset','Закат',1,'fade',['#ff7a18', '#af002d', '#319197']],
 ['cobalt','Кобальт',1,'cracks',['#0d2a80', '#3f7bff', '#a9c6ff']],
 ['candy','Карамель',2,'stripe',['#ff5fa2', '#ffffff']],
 ['toxic','Токсин',2,'dots',['#111a05', '#b6ff00', '#4f7a00']],
 ['ocean','Глубина',2,'fade',['#001b44', '#0077b6', '#90e0ef']],
 ['royal','Корона',2,'hex',['#2a0b4a', '#ffc93c']],
 ['glitch','Помехи ✦',2,'check',['#08080f', '#ff0055'],1],
 ['ruby','Рубин',3,'cracks',['#4a0010', '#ff1744', '#ff8a9d']],
 ['emerald','Изумруд',3,'fade',['#002b1a', '#00c853', '#b9f6ca']],
 ['galaxy','Туманность ✦',3,'dots',['#0b0630', '#c86bff', '#6be7ff'],1],
 ['dragon','Жар-птица ✦',4,'cracks',['#2b0000', '#ff6a00', '#fff06a'],1],
 ['phantom','Фантом ✦',4,'fade',['#000000', '#6a00ff', '#00f0ff'],1],
 ['prism','Призма ✦',4,'stripe',['#ff0080', '#00e5ff'],1],
 ['solar','Корона солнца ✦',4,'wave',['#3a1600', '#ffcc00', '#fff7c2'],1],
 ['void','Бездна ✦',4,'circuit',['#000005', '#ff003c', '#8000ff'],1],
 ['serpent','Ледяной змей ✦',4,'dragon',['#04121f', '#2fd6ff', '#e8fbff'],1],
 ['zmey','Змей Горыныч',4,'dragon',['#c9a24b', '#2f5a22', '#b3261e']],
 ['wyrm','Изумрудный дракон ✦',4,'dragon',['#02150c', '#19e68c', '#ffe066'],1],
 ['ashen','Пепельный дракон',3,'dragon',['#2a2a2e', '#c9c9cf', '#ff5a1f']],
 ['ink','Тушь',1,'dragon',['#e9e2d0', '#1b1b1f', '#a3231b']],
 ['lotus','Лотос',2,'dots',['#1c0f24', '#ff7ac6', '#ffd9ee']],
 ['saffron','Шафран',1,'fade',['#ffb300', '#e65100', '#6d1b00']],
 ['polar','Полярная ночь ✦',3,'fade',['#020824', '#1b6bff', '#7affd4'],1],
 ['viper','Гадюка',2,'hex',['#0c1f0a', '#8fdd1a']],
 ['obsidian','Обсидиан',2,'cracks',['#050507', '#6b6f80', '#b9bfd6']],
 ['bloodline','Багровая сеть',3,'circuit',['#14060a', '#e0143c', '#ff8a8a']],
 ['zebra','Зебра',0,'stripe',['#e8e8e8', '#141414']],
 ['denim','Деним',0,'check',['#3b5a80', '#2b4462']],
 ['lemon','Лимонад',1,'wave',['#ffe338', '#ff8a00', '#fffbe0']],
 ['storm_s','Гроза ✦',3,'cracks',['#0a0f1f', '#8ab4ff', '#ffffff'],1],
 ['sakura','Вишнёвый цвет',2,'camo',['#f7c6d9', '#d9608c', '#ffffff']]
];
const MAPS={
 sands:{n:'Пески',sky:0xf0c58c,floor:'#c8ad78',wall:0xcfae74,half:44,
  sp:[[[-8,38],[-4,39],[0,38],[4,39],[8,38]],[[-8,-38],[-4,-39],[0,-38],[4,-39],[8,-38]],[[-38,0],[38,4],[-38,-38],[38,-38],[-38,38],[38,38]]],
  sites:[['A',28,-32],['Б',-28,-32]],roof:[-30,2,16,8,4],
  b:[ // стены между линиями
  [-15,-19,4,14,5,0xd8b980],[-15,2,4,16,5,0xd8b980],[-15,21,4,10,5,0xd8b980],[15,-21,4,10,5,0xc9a066],[15,-2,4,12,5,0xc9a066],[15,19,4,14,5,0xc9a066],
  // центр: площадь с колодцем
  [0,2,4,4,1.4,0x8d8478],[-8,-8,6,1,3,0x8a6a42],[8,-8,6,1,3,0x8a6a42],
  // мид: длинный узкий проход
  [-9,-16,8,8,5,0xd8b980],[-9,8,8,10,5,0xd8b980],[9,-13,8,6,5,0xc9a066],[9,12,8,8,5,0xc9a066],
  // меньше открытых мест на флангах и у точек
  [-24,-8,6,4,4,0xd8b980],[-36,19,8,4,4,0xd8b980],[-23,36,3,7,4,0xd8b980],[22,8,6,4,4,0xc9a066],[36,-16,8,3,4,0xc9a066],[23,30,4,6,4,0xc9a066],
  [-18,-24,3,3,3,0x8c6b3f],[18,-24,3,3,3,0x8c6b3f],[-12,-33,3,6,4,0xd8b980],[12,-33,3,6,4,0xc9a066],
  [-4,-19,2,2,4,0xb8935e],[4,-19,2,2,4,0xb8935e],
  // запад: рынок
  [-30,13,6,2,1.1,0x9b4a35],[-23,1,2,6,2.5,0xb8935e],[-35,-4,6,3,3,0x2f6f7a],[-29,-15,3,3,2,0x7a5a35],[-40,9,4,4,1.1,0x8c6b3f],[-24,26,8,3,4,0xd8b980],
  // восток: акведук
  [30,-12,2,2,6,0xa98c62],[30,0,2,2,6,0xa98c62],[30,12,2,2,6,0xa98c62],[24,19,4,2,2,0x7a5a35],[39,-7,4,3,2.2,0x55683f],[22,-7,3,3,1.1,0x8c6b3f],[36,27,8,4,3.5,0xc9a066],
  // точка А
  [28,-28,3,3,2.2,0x7a5a35],[33,-34,2,2,1.1,0x8c6b3f],[22,-35,4,2,1.1,0x8c6b3f],[37,-24,3,5,3,0xb8935e],
  // точка Б
  [-28,-28,4,2,2.2,0x55683f],[-34,-34,2,2,1.1,0x8c6b3f],[-22,-35,2,3,1.1,0x8c6b3f],[-38,-23,4,4,3,0xb8935e],
  [-7,30,4,2,2,0xb8935e],[7,30,4,2,2,0xb8935e],[-7,-30,4,2,2,0xb8935e],[7,-30,4,2,2,0xb8935e]]},
 depot:{n:'Депо-7',sky:0x9db8d2,floor:'#6e7175',wall:0x8d8478,half:32,b:[ // x,z,w,d,h,цвет
  [-14,-10,8,3,3,0x9b3b30],[14,10,8,3,3,0x2f5f8f],[-14,12,3,9,3,0x3d7a4a],[14,-12,3,9,3,0xb07d2a],
  [0,0,6,6,2.2,0x6a6f75],[-4.2,0,2,2,1.1,0x9a7a4a],[4.2,0,2,2,1.1,0x9a7a4a],[0,-18,10,1.5,3,0x55606b],[0,18,10,1.5,3,0x55606b],
  [-24,0,2,10,4,0x55606b],[24,0,2,10,4,0x55606b],[-8,22,2,2,2,0x9a7a4a],[8,-22,2,2,2,0x9a7a4a],[-22,-22,5,5,1.2,0x9a7a4a],[22,22,5,5,1.2,0x9a7a4a]]},
 yard:{n:'Жёлтый дворик',sky:0xf2c98a,floor:'#b79762',wall:0xc9a46b,half:32,b:[
  [-18,-14,10,8,5,0xc48f5a],[18,14,10,8,5,0xc48f5a],[-18,14,8,10,4,0xd8b47a],[18,-14,8,10,4,0xd8b47a],
  [0,0,2,14,4,0xb9824e],[-9,0,4,1.5,1.2,0x7a5a35],[9,0,4,1.5,1.2,0x7a5a35],[0,-22,3,3,2,0x7a5a35],[0,22,3,3,2,0x7a5a35],
  [-27,0,3,3,2.5,0xa06c42],[27,0,3,3,2.5,0xa06c42],[-7,12,2,2,1.1,0x7a5a35],[7,-12,2,2,1.1,0x7a5a35]]}
};

/* ---------- сохранение ---------- */
let S={coins:500,owned:['base','sand'],skin:{},knives:['klyk'],knife:'klyk',side:'T',gyro:0,gsens:1,auto:0,vib:1,gfx:'auto',primary:'rifle',second:'pistol',map:'sands',mode:'tdm',diff:1,sens:1,sound:1,bots:4};
try{Object.assign(S,JSON.parse(localStorage.getItem('rubezh')||'{}'))}catch(e){}
let save=()=>{try{localStorage.setItem('rubezh',JSON.stringify(S))}catch(e){}};
const skinOf=w=>SK.find(s=>s[0]===S.skin[w])||SK[0];

/* ---------- звук ---------- */
let AC,noiseBuf;
function snd(f,len=.12,vol=.25){
 if(!S.sound)return;
 try{
  if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;}
  if(vol<.01)return;
  const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime;
  s.buffer=noiseBuf;fl.type='bandpass';fl.frequency.value=f;fl.Q.value=.8;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);
  s.connect(fl);fl.connect(g);g.connect(AC.destination);s.start(t,R()*.5,len);
 }catch(e){}
}

/* ---------- текстуры и модели ---------- */
const texCache={};
function canvasTex(draw,size=128){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function skinTex(sk){
 return texCache[sk[0]]||(texCache[sk[0]]=canvasTex((g,n)=>{
  const [a,b,c=b]=sk[4];let seed=7;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
  g.fillStyle=a;g.fillRect(0,0,n,n);g.strokeStyle=b;g.fillStyle=b;
  if(sk[3]==='camo')for(let i=0;i<60;i++){g.fillStyle=i%2?b:c;g.beginPath();g.ellipse(r()*n,r()*n,4+r()*18,3+r()*9,r()*3,0,7);g.fill()}
  if(sk[3]==='hex'){g.lineWidth=2;for(let y=0;y<9;y++)for(let x=0;x<9;x++){g.beginPath();for(let k=0;k<7;k++)g.lineTo(x*18+(y%2)*9+9*Math.cos(k*1.047),y*16+9*Math.sin(k*1.047));g.stroke()}}
  if(sk[3]==='dragon'){const Y=x=>n/2+Math.sin(x/n*6.283*1.5)*n*.27;
   for(let x=0;x<n;x+=5){g.fillStyle=(x/5)%2?b:c;g.beginPath();g.arc(x,Y(x),13-x/n*7,0,7);g.fill();g.strokeStyle=a;g.lineWidth=1.5;g.beginPath();g.arc(x+2,Y(x),8-x/n*4,-1.2,1.2);g.stroke();g.fillStyle=c;g.beginPath();g.moveTo(x-3,Y(x)-11);g.lineTo(x+1,Y(x)-24+x/n*9);g.lineTo(x+5,Y(x)-10);g.fill()}
   g.fillStyle=b;g.beginPath();g.moveTo(2,Y(0)-16);g.lineTo(30,Y(0)-6);g.lineTo(2,Y(0)+16);g.fill();g.fillStyle=c;g.beginPath();g.arc(12,Y(0)-4,3,0,7);g.fill();
   for(let i=0;i<40;i++){g.fillStyle=i%2?c:b;g.beginPath();g.arc(r()*n,r()*n,r()*2.2,0,7);g.fill()}}
  if(sk[3]==='dots')for(let i=0;i<110;i++){g.fillStyle=i%3?b:c;g.beginPath();g.arc(r()*n,r()*n,1+r()*r()*11,0,7);g.fill()}
  if(sk[3]==='check')for(let y=0;y<8;y++)for(let x=0;x<8;x++)if((x+y)%2)g.fillRect(x*16,y*16,16,16);
  if(sk[3]==='fade'){const gr=g.createLinearGradient(0,0,n,n);gr.addColorStop(0,a);gr.addColorStop(.5,b);gr.addColorStop(1,c);g.fillStyle=gr;g.fillRect(0,0,n,n)}
  if(sk[3]==='wave'){g.lineWidth=5;for(let y=0;y<n;y+=16){g.strokeStyle=y%32?b:c;g.beginPath();for(let x=0;x<=n;x+=4)g.lineTo(x,y+Math.sin(x/10)*6);g.stroke()}}
  if(sk[3]==='stripe')for(let i=0;i<14;i++){const x=i*11;g.beginPath();g.moveTo(x,0);g.lineTo(x+8+r()*6,0);g.lineTo(x-14,50+r()*60);g.fill()}
  if(sk[3]==='circuit'||sk[3]==='cracks'){g.lineWidth=sk[3]==='cracks'?3:2;for(let i=0;i<26;i++){g.strokeStyle=i%3?b:c;let x=r()*n,y=r()*n;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){if(sk[3]==='circuit'){k%2?x+=r()*40-20:y+=r()*40-20}else{x+=r()*30-15;y+=r()*30-15}g.lineTo(x,y)}g.stroke()}}
 }));
}
const mat=(c,o={})=>new THREE.MeshLambertMaterial(Object.assign({color:c},o));
const DARK=mat(0x1c1f23),STEEL=mat(0x8c959e),WOOD=mat(0x5a3b22),SKIN=mat(0xd9a07a);
function box(p,m,w,h,d,x=0,y=0,z=0,rx=0){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.x=rx;p.add(o);return o}
function cyl(p,m,r,len,x,y,z){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,24),m);o.position.set(x,y,z);o.rotation.x=Math.PI/2;p.add(o);return o}
const skinMat=sk=>sk[5]?new THREE.MeshBasicMaterial({map:skinTex(sk)}):new THREE.MeshPhongMaterial({map:skinTex(sk),shininess:55,specular:0x666a70});
// клинок: контур в плоскости (вперёд, вверх)
function blade(p,m,pts,th=.016){
 const sh=new THREE.Shape();sh.moveTo(pts[0][0],pts[0][1]);for(const a of pts.slice(1))a.length>2?sh.quadraticCurveTo(a[0],a[1],a[2],a[3]):sh.lineTo(a[0],a[1]);
 const geo=new THREE.ExtrudeGeometry(sh,{depth:th,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:3,curveSegments:16});
 const uv=geo.attributes&&geo.attributes.uv;if(uv){for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*3,uv.getY(i)*3)}
 const o=new THREE.Mesh(geo,m);o.rotation.y=Math.PI/2;o.position.x=-th/2;p.add(o);return o;
}
function knifeRing(p,m,r,y,z){const o=new THREE.Mesh(new THREE.TorusGeometry(r,.011,8,20),m);o.position.set(0,y,z);o.rotation.y=Math.PI/2;p.add(o)}
function knifeModel(g,id,m){
 if(id==='klyk'){box(g,DARK,.045,.065,.19,0,0,.1);box(g,STEEL,.06,.11,.025,0,0,0);blade(g,m,[[0,-.035],[.29,-.035],[.37,.045],[0,.045]])}
 if(id==='tesak'){box(g,WOOD,.045,.06,.2,0,0,.1);box(g,STEEL,.05,.07,.03,0,0,0);blade(g,m,[[0,-.05],[.3,-.075],[.33,.06],[0,.05]],.022)}
 if(id==='shtyk'){cyl(g,DARK,.033,.19,0,0,.1);box(g,STEEL,.04,.13,.025,0,.01,0);knifeRing(g,STEEL,.028,.085,0);blade(g,m,[[0,-.028],[.34,-.028],[.46,.008],[.38,.028],[0,.028]])}
 if(id==='serp'){box(g,DARK,.04,.06,.17,0,0,.09);knifeRing(g,STEEL,.045,0,.22);blade(g,m,[[0,.035],[.2,.07,.27,-.13],[.17,0,0,-.03]])}
 if(id==='stilet'){cyl(g,DARK,.025,.19,0,0,.1);box(g,STEEL,.03,.14,.02,0,0,0);blade(g,m,[[0,-.022],[.38,0],[0,.022]],.022)}
 if(id==='kunai'){cyl(g,DARK,.02,.15,0,0,.08);knifeRing(g,STEEL,.035,0,.19);blade(g,m,[[0,-.012],[.08,-.06],[.3,0],[.08,.06],[0,.012]])}
 if(id==='machete'){box(g,WOOD,.045,.055,.2,0,0,.1);blade(g,m,[[0,-.03],[.38,-.06],[.52,-.04,.46,.05],[0,.028]])}
 if(id==='katana'){cyl(g,DARK,.026,.24,0,0,.13);box(g,STEEL,.085,.085,.015,0,0,0);blade(g,m,[[0,-.022],[.3,-.022,.54,.055],[.46,.07],[.26,.022,0,.022]])}
 if(id==='babochka'){
  blade(g,m,[[0,-.03],[.27,-.03],[.34,.012],[.27,.028],[0,.03]]);
  g.userData.wings=[-1,1].map(s=>{const h=new THREE.Group();h.position.set(0,s*.018,0);box(h,STEEL,.028,.026,.22,0,s*.008,.11);box(h,m,.033,.016,.15,0,s*.008,.12);g.add(h);return h});
 }
}
// ствол смотрит в -z
function gunModel(id,sk){
 const g=new THREE.Group(),m=skinMat(sk);
 if(KNIVES[id])knifeModel(g,id,m);else{gunParts(g,id,m);gunDetails(g,id)}
 return g;
}
const SMALL=['pistol','vulcan','revolver','tec'];
const sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},pulse=(p,a,b)=>Math.sin(Math.PI*clamp((p-a)/(b-a),0,1));
function movePart(g,name,x=0,y=0,z=0,show=true){
 for(const o of g.userData[name]||[]){const b=o.userData.base||(o.userData.base={x:o.position.x,y:o.position.y,z:o.position.z});o.position.set(b.x+x,b.y+y,b.z+z);o.visible=show}
}
// детали оружия: выстрел (ft — секунд после выстрела) и перезарядка (rp 0..1)
function animateParts(g,id,ft,rp){
 let slide=0,pump=0,bolt=0,my=0,mz=0,show=true,dx=0,spin=0;
 if(ft>=0){
  if(SMALL.includes(id))slide=.08*pulse(ft,0,.13);else bolt=.09*pulse(ft,0,.09);
  if(id==='shotgun')pump=.13*pulse(ft,.22,.66);
  if(id==='sniper'||id==='hammer')bolt=.13*pulse(ft,.3,id==='hammer'?1.5:1.1);
  if(id==='revolver')spin=1.047*sm(ft/.25);
 }
 if(rp>=0){
  my=rp<.45?-.55*sm((rp-.16)/.2):-.55*(1-sm((rp-.47)/.2));show=!(rp>.37&&rp<.47);mz=.06*pulse(rp,.16,.67);
  const rack=pulse(rp,.76,.92);slide=.08*rack;bolt=.1*rack;pump=.13*rack;
  if(id==='revolver'){const open=sm((rp-.1)/.14)-sm((rp-.74)/.12);dx=-.1*open;spin=12.566*sm((rp-.3)/.4);my=0;show=true}
 }
 movePart(g,'slide',0,0,slide);movePart(g,'pump',0,0,pump);movePart(g,'bolt',0,0,bolt);movePart(g,'mag',0,my,mz,show);
 movePart(g,'drum',dx,0,0);for(const o of g.userData.drum||[])o.rotation.z=spin;
}
// поза всего оружия во время перезарядки
function reloadPose(id,p){
 const k=sm(p/.15)-sm((p-.85)/.15),kick=pulse(p,.64,.74),o={x:-.05*k,y:.02*k,z:0,rx:.22*k-.18*kick,ry:.25*k,rz:.55*k};
 if(SMALL.includes(id)){o.rx=.5*k-.2*kick;o.rz=.35*k}
 if(id==='revolver'){o.rx=.7*k;o.rz=-.45*k}
 if(id==='shotgun'||id==='storm'){o.y-=.035*Math.abs(Math.sin(p*25))*pulse(p,.1,.75);o.rz=.8*k}
 if(id==='lmg'||id==='hammer'){o.y-=.07*k;o.rz=.3*k;o.rx=.3*k-.25*kick}
 return o;
}
function gunInspect(id,p){
 const e=Math.sin(Math.PI*p),o={x:0,y:0,z:0,rx:0,ry:0,rz:0,sx:0,sz:0};
 const a=sm(p/.2)-sm((p-.4)/.15),b=sm((p-.45)/.15)-sm((p-.82)/.18); // сначала один бок, потом другой
 o.x=-.12*e;o.y=.05*e;o.ry=.9*a-.4*b;o.rz=.3*a-.8*b;o.rx=.12*b;
 if(SMALL.includes(id))o.sx=6.283*sm((p-.6)/.3);
 if(id==='revolver')o.sx=-12.566*sm((p-.55)/.35);
 if(id==='sniper'||id==='hammer'||id==='marks'){o.z+=.08*b;o.y-=.04*b}
 if(id==='lmg'){o.y-=.04*e;o.rz*=.6}
 return o;
}
// доставание
function drawPose(id,p){
 const r=1-sm(p),o={x:0,y:-.45*r,z:.05*r,rx:-.6*r,ry:0,rz:0,sx:0,sz:0};
 if(SMALL.includes(id))o.sx=-6.283*sm(p);
 else if(!KNIVES[id]){o.ry=.6*r;o.rz=.4*r}
 if(id==='klyk'||id==='shtyk'||id==='stilet')o.sz=6.283*r;
 if(id==='serp'||id==='kunai')o.sx=12.566*r;
 if(id==='katana'){o.x=-.3*r;o.ry=1.1*r;o.rz=.8*r}
 if(id==='machete'||id==='tesak')o.sz=-6.283*r;
 return o;
}
// удары ножом: справа, слева, укол
function swingPose(kind,p){
 const wind=pulse(p,0,.3),hit=pulse(p,.18,.85);
 if(kind===2)return {x:-.16*hit,y:.05*hit,z:.14*wind-.42*hit,rx:-.25*hit,ry:.35*hit,rz:1.5*hit};
 const s=kind?-1:1;return {x:s*(.12*wind-.34*hit),y:.1*wind-.08*hit,z:-.2*hit,rx:-.3*hit,ry:s*(-.5*wind+1.4*hit),rz:s*(-.6*wind+1.5*hit)};
}
/* ---------- руки: ладонь с пальцами и предплечье ---------- */
const HSKIN=new THREE.MeshPhongMaterial({color:0xd29a74,shininess:12}),HGLOVE=new THREE.MeshPhongMaterial({color:0x25282b,shininess:20}),SLEEVE=new THREE.MeshLambertMaterial({color:0x3f5a3a});
// сустав от точки a до точки b
function seg(p,m,a,b,r){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz)||.001;
 const o=new THREE.Mesh(geom('f'+r+'_'+l.toFixed(3),()=>new THREE.CylinderGeometry(r*.9,r,l,10)),m);
 o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);o.rotation.set(Math.atan2(dz,dy),0,Math.asin(clamp(-dx/l,-1,1)));p.add(o);
 ball(p,m,r,a[0],a[1],a[2]);ball(p,m,r*.9,b[0],b[1],b[2]);
}
const chain=(p,pts,r)=>{for(let i=0;i<pts.length-1;i++)seg(p,i<pts.length-2?HGLOVE:HSKIN,pts[i],pts[i+1],r*(1-i*.08))};
// правая рука на рукояти ножа (рукоять вдоль z)
function knifeHand(){
 const h=new THREE.Group(),ring=(deg,z,R=.043)=>[R*Math.cos(deg*Math.PI/180),R*Math.sin(deg*Math.PI/180),z];
 [.035,.068,.101,.134].forEach((z,i)=>chain(h,[ring(15,z,.05),ring(-55,z),ring(-125,z),ring(-190,z,.038)],.0165-i*.0008));
 for(const z of [.04,.075,.11])seg(h,HGLOVE,ring(20,z,.05),[.03,-.012,.17],.022);
 chain(h,[[.035,.01,.15],[.01,.046,.11],[-.028,.036,.065]],.02);
 ball(h,HGLOVE,.038,.035,-.012,.13,.85,1,1.35);
 h.userData.wrist=[.035,-.022,.185];return h;
}
// правая рука на пистолетной рукояти (c — середина рукояти)
function gripHand(c){
 const h=new THREE.Group(),[x,y,z]=c,at=(px,py,pz)=>[x+px,y+py,z+pz+(-py)*.3];
 [.005,-.028,-.06].forEach((py,i)=>chain(h,[at(.042,py,.012),at(.03,py-.004,-.04),at(-.018,py-.008,-.05),at(-.038,py-.01,-.012)],.0155-i*.0008));
 chain(h,[at(.04,.035,.02),at(.036,.052,-.035),at(.012,.055,-.085)],.0145); // указательный на спуске
 chain(h,[at(.012,.04,.05),at(-.038,.04,.022),at(-.042,.038,-.03)],.018); // большой
 ball(h,HGLOVE,.04,...at(.032,-.012,.035),.8,1.35,.95);ball(h,HGLOVE,.032,...at(.01,.03,.05),1.1,.9,1);
 h.userData.wrist=at(.025,-.04,.07);return h;
}
// левая рука поддерживает ствол снизу
function supportHand(){
 const h=new THREE.Group(),ring=(deg,z,R=.058)=>[R*Math.cos(deg*Math.PI/180),R*Math.sin(deg*Math.PI/180)+.012,z];
 [-.05,-.017,.016,.049].forEach(z=>chain(h,[ring(245,z),ring(295,z),ring(345,z),ring(385,z,.052)],.0155));
 for(const z of [-.04,0,.04])seg(h,HGLOVE,ring(245,z),[-.04,-.035,z+.02],.022);
 chain(h,[[-.045,-.03,.045],[-.062,.008,.01],[-.05,.04,-.035]],.019);
 ball(h,HGLOVE,.038,-.026,-.042,.03,1.1,.75,1.4);
 h.userData.wrist=[-.045,-.055,.075];return h;
}
const GRIP={pistol:[0,-.09,.055],vulcan:[0,-.095,.055],revolver:[0,-.085,.085],tec:[0,-.09,.06],smg:[0,-.11,.1],wasp:[0,-.1,0],rhino:[0,-.12,.04],hush:[0,-.12,.16],rifle:[0,-.12,.16],lmg:[0,-.14,.19],shotgun:[0,-.08,.2],storm:[0,-.13,.17],marks:[0,-.12,.15],sniper:[0,-.12,.15],hammer:[0,-.14,.17]};
// предплечье: от запястья до локтя за краем экрана, поэтому рука не висит в воздухе
function forearm(p){
 const a=new THREE.Group();p.add(a);
 put(a,geom('fa',()=>new THREE.CylinderGeometry(.062,.034,1,14)),SLEEVE,0,.5,0);ball(a,HGLOVE,.038,0,0,0);
 a.userData.len=a.children[0];return a;
}
// куда переехала точка детали после поворота и сдвига родителя (порядок XYZ)
function moved(o,v){
 let [x,y,z]=v;const {x:a,y:b,z:c}=o.rotation;
 [x,y]=[x*Math.cos(c)-y*Math.sin(c),x*Math.sin(c)+y*Math.cos(c)];
 [x,z]=[x*Math.cos(b)+z*Math.sin(b),-x*Math.sin(b)+z*Math.cos(b)];
 [y,z]=[y*Math.cos(a)-z*Math.sin(a),y*Math.sin(a)+z*Math.cos(a)];
 return [x+o.position.x,y+o.position.y,z+o.position.z];
}
function aimArm(arm,w,elbow){
 const dx=elbow[0]-w[0],dy=elbow[1]-w[1],dz=elbow[2]-w[2],l=Math.hypot(dx,dy,dz)||1,k=arm.userData.len;
 arm.position.set(w[0],w[1],w[2]);arm.rotation.set(Math.atan2(dz,dy),0,Math.asin(clamp(-dx/l,-1,1)));
 k.scale.set(1,l,1);k.position.set(0,l/2,0);
}

// p: 0..1. Возвращает смещение поверх базовой позы
function inspectPose(g,id,p){
 if(!KNIVES[id])return gunInspect(id,clamp(p,0,1));
 const e=Math.sin(Math.PI*clamp(p,0,1)),a=sm(p/.2)-sm((p-.42)/.16),b=sm((p-.45)/.16)-sm((p-.84)/.16);
 const o={x:-.13*e,y:.06*e,z:.02*e,rx:.1*e,ry:.95*a+.35*b,rz:.3*a-.55*b,sx:0,sz:0};
 if(id==='klyk'||id==='shtyk')o.sz=6.283*sm((p-.45)/.3);
 if(id==='tesak'||id==='machete')o.sz=3.1416*(sm((p-.3)/.2)-sm((p-.68)/.2));
 if(id==='serp'||id==='kunai')o.sx=-12.566*sm((p-.5)/.34);
 if(id==='stilet')o.sz=12.566*sm((p-.35)/.45);
 if(id==='katana'){o.ry=1.15*a+.6*b;o.sz=3.1416*(sm((p-.45)/.2)-sm((p-.72)/.2))}
 if(g.userData.wings)g.userData.wings.forEach((h,i)=>h.rotation.x=(i?1:-1)*6.283*(sm((p-.15-i*.18)/.25)+sm((p-.6-i*.12)/.22)));
 return o;
}
const gcache={};
const geom=(k,make)=>gcache[k]||(gcache[k]=make());
function put(p,geo,m,x,y,z,sx=1,sy=1,sz=1){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o}
const ball=(p,m,r,x,y,z,sx,sy,sz)=>put(p,geom('s'+r,()=>new THREE.SphereGeometry(r,18,14)),m,x,y,z,sx,sy,sz);
// конечность: сужающийся цилиндр со скруглёнными концами, растёт вниз от точки
function limb(p,m,r1,r2,len,x,y,z,rx=0,rz=0){
 const q=new THREE.Group();q.position.set(x,y,z);q.rotation.x=rx;q.rotation.z=rz;p.add(q);
 put(q,geom('c'+r1+'_'+r2+'_'+len,()=>new THREE.CylinderGeometry(r1,r2,len,14)),m,0,-len/2,0);ball(q,m,r1,0,0,0);ball(q,m,r2,0,-len,0);return q;
}
const GLOVE=mat(0x2a2c2e),BOOT=mat(0x221a14),VISOR=new THREE.MeshPhongMaterial({color:0x14222e,shininess:120,specular:0xaaccee});
function soldier(color){
 const g=new THREE.Group(),c=mat(color),v=mat(new THREE.Color(color).multiplyScalar(.55).getHex()),legs=[];
 [-1,1].forEach(s=>{
  const l=new THREE.Group();l.position.set(s*.13,.88,0);
  limb(l,c,.115,.085,.4,0,0,0);limb(l,c,.085,.062,.36,0,-.4,0);
  ball(l,v,.085,0,-.4,-.045,1,1.1,.7); // наколенник
  put(l,geom('boot',()=>new THREE.CylinderGeometry(.075,.09,.16,14)),BOOT,0,-.76,0);ball(l,BOOT,.085,0,-.82,-.075,1,.65,1.6);
  g.add(l);legs.push(l)});
 ball(g,c,.19,0,.93,0,1,.75,.8); // таз
 put(g,geom('torso',()=>new THREE.CylinderGeometry(.25,.18,.52,18)),c,0,1.19,0,1,1,.66);
 ball(g,c,.25,0,1.43,0,1,.5,.66);
 put(g,geom('belt',()=>new THREE.CylinderGeometry(.195,.195,.07,18)),DARK,0,.97,0,1,1,.74);
 put(g,geom('vest',()=>new THREE.CylinderGeometry(.262,.215,.38,18)),v,0,1.24,0,1,1,.74); // бронежилет
 [-.13,0,.13].forEach(x=>limb(g,DARK,.045,.045,.11,x,1.16,-.19));
 ball(g,v,.17,0,1.22,.2,1,1.25,.7); // рюкзак
 put(g,geom('neck',()=>new THREE.CylinderGeometry(.065,.075,.1,12)),SKIN,0,1.52,0);
 ball(g,SKIN,.14,0,1.66,0,.95,1.1,1);ball(g,SKIN,.032,0,1.65,-.14,.8,1,1); // голова и нос
 ball(g,v,.135,0,1.6,-.02,.98,.62,1.04); // маска
 put(g,geom('helm',()=>new THREE.SphereGeometry(.172,20,12,0,6.283,0,1.75)),v,0,1.69,.005,1,1,1.05);
 put(g,geom('rim',()=>new THREE.TorusGeometry(.17,.014,8,24)),DARK,0,1.7,.005).rotation.x=Math.PI/2;
 ball(g,VISOR,.05,-.055,1.695,-.125,1.2,.7,.6);ball(g,VISOR,.05,.055,1.695,-.125,1.2,.7,.6);
 [-1,1].forEach(s=>{
  ball(g,v,.105,s*.29,1.39,0);
  limb(g,c,.082,.064,.27,s*.3,1.39,0,.55,s*.08);
  limb(g,c,.064,.05,.26,s*.32,1.16,-.14,1.35,-s*.45);
  ball(g,GLOVE,.058,s*.2,1.19,-.39,1,.9,1.2);
 });
 const gun=gunModel('rifle',SK[0]);gun.position.set(.12,1.24,-.45);g.add(gun);
 g.userData.legs=legs;return g;
}

/* ---------- сцена ---------- */
const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));
if(renderer.shadowMap)renderer.shadowMap.enabled=true;
const cam=new THREE.PerspectiveCamera(72,1,.05,300);cam.rotation.order='YXZ';
function resize(){renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
function lights(sc){sc.add(new THREE.HemisphereLight(0xffffff,0x445566,.58));const d=new THREE.DirectionalLight(0xfff1dd,.52);d.position.set(10,20,8);sc.add(d)}

/* ---------- лобби ---------- */
const lob=new THREE.Scene();lob.background=new THREE.Color(0x0f1721);lights(lob);
for(const [c,x,z] of [[0x4aa8ff,-6,-3],[0xff9a3a,7,2]]){const l=new THREE.DirectionalLight(c,.55);l.position.set(x,3,z);lob.add(l)}
const stand=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.3,.2,32),mat(0x25364a));stand.position.set(0,-.1,0);lob.add(stand);
const ring=new THREE.Mesh(new THREE.TorusGeometry(1.2,.025,8,48),new THREE.MeshBasicMaterial({color:0xffb020}));ring.rotation.x=Math.PI/2;lob.add(ring);
const hero=soldier(0x55704a);hero.remove(hero.children[hero.children.length-1]);lob.add(hero);
const embers=[];for(let i=0;i<70;i++){const e=new THREE.Mesh(new THREE.BoxGeometry(.025,.025,.025),new THREE.MeshBasicMaterial({color:i%3?0xffa030:0x66c8ff}));e.position.set(R()*14-7,R()*5,R()*7-5);lob.add(e);embers.push(e)}
for(let i=0;i<24;i++){const h=1+R()*5;box(lob,mat(0x18232f),1,h,1,-14+i*1.2,h/2-.2,-8-R()*4)}
let shown,shownId='rifle',tab='play',lobAnim=1,lobModel;
function show(id,sk){shownId=id;if(shown)lob.remove(shown);shown=new THREE.Group();lobModel=gunModel(id,sk||skinOf(id));shown.add(lobModel);shown.scale.setScalar(KNIVES[id]?2.6:1.4);lob.add(shown);lobAnim=1}

const btn=(label,attr,on)=>`<button ${attr} class="${on?'on':''}">${label}</button>`;
function ui(msg){
 $('coins').textContent='◆ '+S.coins.toLocaleString('ru');
 let h='';
 if(tab==='play'){
  h=(S.mode==='bomb'?'<h3>Сторона</h3><div class="row">'+btn('💣 Террористы','data-s="side:T"',S.side==='T')+btn('🛡 Спецназ','data-s="side:CT"',S.side==='CT')+'</div><p style="color:var(--a)">В начале раунда закупка оружия. Бомбу закладывают только террористы на точке А или Б (держите E). До 5 побед.</p>':'')+'<h3>Карта</h3><div class="row">'+Object.keys(MAPS).map(k=>btn(MAPS[k].n,`data-s="map:${k}"`,S.map===k)).join('')+
  '</div>'+(isAdmin()?'<button data-editor="1" style="width:100%;margin-top:8px">🛠 3D-редактор карты (админ)</button>':'')+'<h3>Режим</h3><div class="row">'+btn('Команды','data-s="mode:tdm"',S.mode==='tdm')+btn('Каждый за себя','data-s="mode:dm"',S.mode==='dm')+btn('💣 Бомба','data-s="mode:bomb"',S.mode==='bomb')+
  '</div><h3>Боты</h3><div class="row">'+['Лёгкие','Средние','Сложные'].map((n,i)=>btn(n,`data-s="diff:${i}"`,S.diff===i)).join('')+
  '</div><h3>Противников</h3><div class="row">'+[3,4,5,7].map(n=>btn(n,`data-s="bots:${n}"`,S.bots===n)).join('')+
  '</div><h3>Основное оружие</h3><div class="row">'+['rifle','hush','rhino','smg','wasp','lmg','shotgun','storm','marks','sniper','hammer'].map(k=>btn(W[k].n,`data-s="primary:${k}"`,S.primary===k)).join('')+'</div><h3>Пистолет</h3><div class="row">'+['pistol','vulcan','revolver','tec'].map(k=>btn(W[k].n,`data-s="second:${k}"`,S.second===k)).join('')+'</div><button id="go">▶ В БОЙ</button>';
 }
 if(tab==='arsenal'){
  const w=W[shownId],kn=!!KNIVES[shownId],own=!kn||S.knives.includes(shownId);
  h='<h3>Оружие</h3><div class="row">'+GUNS.map(k=>btn(W[k].n,`data-gun="${k}"`,k===shownId)).join('')+
  '</div><h3>Ножи</h3><div class="row">'+Object.keys(KNIVES).map(k=>btn((S.knives.includes(k)?'':'🔒 ')+KNIVES[k][0],`data-gun="${k}"`,k===shownId)).join('')+
  '</div><div class="row" style="margin-top:10px"><button id="look">👁 Осмотр</button>'+
  (!own?`<button data-buyknife="${shownId}">Купить нож ◆ ${KNIVES[shownId][1]}</button>`:kn?btn(S.knife===shownId?'✓ Взят в бой':'Взять в бой',`data-equip="${shownId}"`,S.knife===shownId):'')+
  `</div><h3>Скины ${S.owned.length}/${SK.length} · ✦ анимированные</h3>`+
  SK.map(s=>{const has=S.owned.includes(s[0]);return `<button class="skin ${skinOf(shownId)===s?'on':''}" style="border-left-color:${RAR[s[2]][1]}" data-skin="${s[0]}"><span>${s[1]}</span><span>${has?RAR[s[2]][0]:'🔒 ◆ '+PRICE[s[2]]}</span></button>`}).join('')+
  '<p style="color:var(--m);margin-top:6px">'+(msg||'Нажмите на закрытый скин, чтобы примерить и купить.')+'</p>';
 }
 if(tab==='cases'){
  const cs=CASES[kase];
  h=(msg||'<div id="drop">'+cs.icon+' '+cs.n+'</div>')+'<div id="reel"></div><div class="row"><button data-open="1" class="on">Открыть ◆ '+cs.price+'</button><button data-open="10">×10 ◆ '+cs.price*10+'</button></div>'+
  '<h3>Кейсы</h3><div class="cases">'+Object.keys(CASES).map(k=>btn(`<em>${CASES[k].icon}</em>${CASES[k].n}<small>◆ ${CASES[k].price}</small>`,`data-case="${k}"`,k===kase)).join('')+
  '</div><h3>Что внутри</h3>'+cs.pool.map(id=>SK.find(q=>q[0]===id)).sort((a,b)=>b[2]-a[2]).map(q=>`<div style="color:${RAR[q[2]][1]}">${q[1]} · ${RAR[q[2]][0]}</div>`).join('')+
  '<p style="color:var(--m);margin-top:8px">★ Шанс ножа: '+Math.round(cs.knife*100)+'%. Жетоны только игровые.</p>';
 }
 if(tab==='online')h=onlineUI(msg);
 if(tab==='admin')h=adminUI();
 if(tab==='settings'){
  h='<h3>Чувствительность</h3><div class="row">'+[.5,.75,1,1.4,2].map(n=>btn('×'+n,`data-s="sens:${n}"`,S.sens===n)).join('')+
  '</div><h3>Звук</h3><div class="row">'+btn('Вкл','data-s="sound:1"',S.sound===1)+btn('Выкл','data-s="sound:0"',S.sound===0)+
  '</div><h3>Гироскоп (прицел поворотом телефона)</h3><div class="row">'+btn('Вкл','data-s="gyro:1"',S.gyro===1)+btn('Выкл','data-s="gyro:0"',S.gyro===0)+
  '</div><h3>Сила гироскопа</h3><div class="row">'+[.5,1,1.5,2,3].map(n=>btn('×'+n,`data-s="gsens:${n}"`,S.gsens===n)).join('')+
  '</div><h3>Автоогонь на телефоне</h3><div class="row">'+btn('Вкл','data-s="auto:1"',S.auto===1)+btn('Выкл','data-s="auto:0"',S.auto===0)+
  '</div><h3>Вибрация</h3><div class="row">'+btn('Вкл','data-s="vib:1"',S.vib===1)+btn('Выкл','data-s="vib:0"',S.vib===0)+
  '</div><h3>Графика</h3><div class="row">'+[['auto','Авто'],['low','Быстрая'],['high','Красивая']].map(([k,n])=>btn(n,`data-s="gfx:${k}"`,S.gfx===k)).join('')+
  '</div><button id="full" style="margin-top:10px;width:100%">⛶ На весь экран</button><p style="color:var(--m)">'+gyroNote+'</p><h3>Управление на ПК</h3><p>WASD — ходьба, мышь — обзор, ЛКМ — огонь, ПКМ — прицел, пробел — прыжок, Shift — тихий шаг, R — заряд, 1-2-3 — оружие, Q — прошлое оружие, F — осмотр, E — дверь / бомба, G — граната, Tab — счёт, Esc — пауза.</p><h3>На телефоне</h3><p>Левый стик — ходьба, палец по правой части экрана — обзор. Играть удобнее горизонтально.</p>';
 }
 $('panel').innerHTML=h;
}
let rolling=false,buy=null;
const mkCase=(n,icon,price,ids,knife=.03)=>({n,icon,price,pool:ids.split(' '),knife});
const CASES={
 start:mkCase('Новобранец','🟫',150,'asphalt brick navy mint hex arctic candy lava'),
 desert:mkCase('Пыльная буря','🏜',300,'sand wood rust sunset tiger royal gold dragon'),
 frost:mkCase('Мерзлота','❄',300,'steel mint ice arctic cobalt ocean aurora phantom'),
 jungle:mkCase('Дикая чаща','🌿',350,'moss wood jungle toxic code emerald prism'),
 city:mkCase('Мегаполис','🌃',500,'asphalt carbon wave neon glitch plasma void'),
 fire:mkCase('Пожар','🔥',600,'brick rust sunset tiger inferno ruby dragon solar'),
 space:mkCase('Орбита','🪐',800,'navy cobalt ocean plasma galaxy phantom void'),
 elite:mkCase('Элита','👑',1500,'royal gold ruby emerald galaxy dragon phantom prism solar void',.08),
 myth:mkCase('Легенды драконов','🐉',2000,'ink lotus sakura ashen bloodline zmey serpent wyrm',.06),
 street:mkCase('Улица','🛹',250,'zebra denim lemon saffron viper obsidian polar storm_s'),
 blades:mkCase('Клинки','🗡',2500,'carbon tiger neon gold ruby emerald aurora prism void',1)
};
const pick=a=>a[R()*a.length|0];
function rollItem(cs){
 const pool=cs.pool.map(id=>SK.find(s=>s[0]===id)),has=RAR.map((r,i)=>pool.some(s=>s[2]===i)?r[2]:0);
 let x=R()*has.reduce((a,b)=>a+b),r=0;while(x>=has[r]){x-=has[r];r++}
 return {sk:pick(pool.filter(s=>s[2]===r)),k:R()<cs.knife?pick(Object.keys(KNIVES).slice(1)):null};
}
function grant(it,cs){
 const ns=!S.owned.includes(it.sk[0]),nk=it.k&&!S.knives.includes(it.k);
 if(ns)S.owned.push(it.sk[0]);if(nk)S.knives.push(it.k);
 it.dup=!ns&&!nk;if(it.dup)S.coins+=Math.round(cs.price*.4);
 if(it.k){S.knife=it.k;S.skin[it.k]=it.sk[0]}
}
const itemName=it=>(it.k?'★ '+KNIVES[it.k][0]+' | ':'')+it.sk[1];
const thumb=sk=>{const im=skinTex(sk).image;return im&&im.toDataURL?im.toDataURL():''};
const card=it=>`<div style="border-color:${it.k?'#ffd700':RAR[it.sk[2]][1]}"><i style="background:url(${thumb(it.sk)})"></i>${itemName(it)}</div>`;
let kase='start';
function openCase(n){
 const cs=CASES[kase];if(rolling)return;
 if(S.coins<cs.price*n){ui('<div id="drop">Не хватает жетонов</div>');return}
 S.coins-=cs.price*n;
 if(n>1){const got=Array.from({length:n},()=>{const it=rollItem(cs);grant(it,cs);return it}).sort((a,b)=>(!!b.k-!!a.k)||b.sk[2]-a.sk[2]);save();snd(800,.5,.3);ui('<div id="drop">Выпало:</div><div id="grid">'+got.map(card).join('')+'</div>');return}
 rolling=true;
 const items=Array.from({length:36},()=>rollItem(cs)),win=items[30];grant(win,cs);
 const target=win.k||(KNIVES[shownId]?'rifle':shownId);S.skin[target]=win.sk[0];save();
 ui('<div id="drop">Открываем…</div>');
 $('reel').innerHTML='<div id="strip">'+items.map(card).join('')+'</div><b></b>';
 $('panel').scrollTop=0;
 const st=$('strip'),shift=30*104+52-$('reel').clientWidth/2+(R()*70-35);
 st.getBoundingClientRect?.();requestAnimationFrame(()=>requestAnimationFrame(()=>st.style.transform=`translateX(${-shift}px)`));
 let i=0;(function tick(){if(i++<28){snd(1600,.03,.1);setTimeout(tick,50+i*i*.33)}})();
 setTimeout(()=>{rolling=false;snd(800,.6,.4);if(win.k||win.sk[2]>2)snd(2500,.8,.3);show(target);lobAnim=0;
  if(tab==='cases')ui(`<div id="drop" style="color:${win.k?'#ffd700':RAR[win.sk[2]][1]}">${itemName(win)}${win.dup?' (повтор, +'+Math.round(cs.price*.4)+')':''}</div>`)},4700);
}
$('lobby').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||rolling)return;const d=b.dataset;let msg;
 if(d.code){S.code=d.code;save();ui();return}
 if(d.join){startOnline();return}
 if(d.editor){openEditor();return}
 if(d.give){give(d.give,+d.amt,d.unlock);return}
 if(d.tab){tab=d.tab;document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('on',x===b));show(shownId)}
 else if(d.s){const [k,v]=d.s.split(':');S[k]=isNaN(+v)?v:+v;if(k==='primary'||k==='second')show(v);save()}
 else if(d.gun)show(d.gun);
 else if(b.id==='money'){if(!cloud.owner)return;S.coins+=100000;save();snd(1600,.2,.3)}
 else if(b.id==='full'){fullscreen();return}
 else if(b.id==='look'){lobAnim=0;snd(1800,.1,.2);return}
 else if(d.equip){S.knife=d.equip;save()}
 else if(d.buyknife){const price=KNIVES[d.buyknife][1];if(S.coins>=price){S.coins-=price;S.knives.push(d.buyknife);S.knife=d.buyknife;save();lobAnim=0;msg='Нож куплен!'}else msg='Не хватает жетонов.'}
 else if(d.skin){
  const sk=SK.find(s=>s[0]===d.skin),has=S.owned.includes(sk[0]);
  if(!has&&buy===sk[0]){if(S.coins>=PRICE[sk[2]]){S.coins-=PRICE[sk[2]];S.owned.push(sk[0]);S.skin[shownId]=sk[0];msg='Скин куплен!'}else msg='Не хватает жетонов.';buy=null}
  else if(!has){buy=sk[0];msg='Примерка. Нажмите ещё раз, чтобы купить за ◆ '+PRICE[sk[2]]}
  else {S.skin[shownId]=sk[0];buy=null}
  save();show(shownId,sk);if(msg&&!S.owned.includes(sk[0])&&buy===null)show(shownId);
 }
 else if(d.case){kase=d.case}
 else if(d.open){openCase(+d.open);return}
 else if(b.id==='go'){startMatch();return}
 const sc=$('panel').scrollTop;ui(msg);$('panel').scrollTop=d.tab?0:sc;
});

/* ---------- облако: кто админ, выдача денег, онлайн ---------- */
const cloud={owner:false,id:null,db:null,room:null,user:null,players:[],names:{},note:''};
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
async function initCloud(){
 const use=window.claude?.use;if(!use)return;
 const get=n=>window.claude.use(n).catch(()=>null);
 get('room').then(r=>{cloud.room=r;if(tab==='online')ui()});
 const user=cloud.user=await get('user');if(!user)return;
 cloud.owner=await user.isOwner();cloud.id=await user.id();
 if(cloud.owner){$('admtab').classList.remove('hide');$('money').classList.remove('hide')}
 const db=cloud.db=await get('db');if(!db||!cloud.id)return;
 if(cloud.owner){cloud.publishMap=m=>db.doc('maps/custom').set({map:JSON.stringify(m)});ui()}
 db.doc('maps/custom').onSnapshot(snap=>{try{const m=JSON.parse(snap.data()?.map||'null');if(m){cloud.shared=m;applyCustom();if(!G&&!ED3&&!rolling)ui()}}catch(e){}},()=>{});
 db.doc('players/'+cloud.id).set({seen:Date.now()}).catch(()=>{});
 db.doc('grants/'+cloud.id).onSnapshot(snap=>{
  const d=snap.data();if(!d)return;const total=Number(d.coins)||0;
  if(total>(S.claimed||0)){const add=total-(S.claimed||0);S.coins+=add;S.claimed=total;alertLobby('Админ выдал вам ◆ '+add.toLocaleString('ru'))}
  if(d.unlock&&!S.unlocked){S.unlocked=1;S.owned=SK.map(x=>x[0]);S.knives=Object.keys(KNIVES);alertLobby('Админ открыл вам все скины и ножи')}
  save();if(!G&&!rolling)ui();
 },()=>{});
 if(cloud.owner)db.collection('players').onSnapshot(async q=>{
  cloud.players=q.docs.map(d=>d.id);
  try{const ps=await user.profiles(cloud.players);for(const id of cloud.players)cloud.names[id]=ps[id]?.name||'Игрок'}catch(e){}
  if(tab==='admin'&&!G)ui();
 },()=>{});
}
function alertLobby(t){const el=$('toast');el.textContent=t;el.classList.remove('hide');setTimeout(()=>el.classList.add('hide'),4000)}
function adminUI(){
 if(!cloud.owner)return '';
 return '<h3>Выдать игрокам</h3>'+(cloud.players.length?cloud.players.map(id=>`<div style="margin-bottom:10px"><b>${esc(cloud.names[id]||'Игрок')}${id===cloud.id?' (вы)':''}</b><div class="row">`+[1000,10000,100000].map(n=>`<button data-give="${esc(id)}" data-amt="${n}">+${n.toLocaleString('ru')}</button>`).join('')+`<button data-give="${esc(id)}" data-amt="0" data-unlock="1">Все скины и ножи</button></div></div>`).join(''):'<p>Пока никого. Игрок появится здесь, когда откроет игру.</p>')+`<p style="color:var(--a)">${esc(cloud.note)}</p>`;
}
async function give(id,amt,unlock){
 if(!cloud.owner||!cloud.db)return;
 try{const ref=cloud.db.doc('grants/'+id),cur=(await ref.get()).data()||{};
  await ref.set({coins:(Number(cur.coins)||0)+amt,unlock:!!(unlock||cur.unlock)});cloud.note='Выдано: '+(cloud.names[id]||'игроку')}
 catch(e){cloud.note='Не получилось выдать. Попробуйте ещё раз.'}
 ui();
}
function onlineUI(msg){
 if(!cloud.room)return '<h3>Игра с друзьями</h3><p>Онлайн сейчас недоступен. Он работает только на странице игры в claude.ai после входа в аккаунт (из ZIP-файла не работает).</p>';
 return '<h3>Комната</h3><div class="row">'+['1','2','3','4'].map(c=>btn('№'+c,`data-code="${c}"`,(S.code||'1')===c)).join('')+
 '</div><h3>Карта</h3><div class="row">'+Object.keys(MAPS).filter(k=>k!=='custom'||cloud.shared).map(k=>btn(MAPS[k].n,`data-s="map:${k}"`,S.map===k)).join('')+
 '</div><button id="join" data-join="1" style="width:100%;margin-top:12px;font-size:18px" class="on">🌐 Войти в бой</button><p style="color:var(--m);margin-top:8px">Выберите с друзьями одну комнату и одну карту. Режим: каждый за себя. Друзьям нужен доступ к этой странице (приглашение через «Поделиться») и вход в claude.ai.</p><p>'+(msg||'')+'</p>';
}
let joining=false;
async function startOnline(){
 if(!cloud.room||joining)return;joining=true;
 if(S.map==='custom'&&!cloud.shared){S.map='sands';save()}
 try{
  const net=await cloud.room.join('rubezh-'+(S.code||'1')+'-'+S.map);
  const mode=S.mode;S.mode='dm';const n=S.bots;S.bots=0;
  try{startMatch()}finally{S.mode=mode;S.bots=n}
  G.net=net;G.time=Infinity;G.hits=[];G.hid=Date.now();G.seen={};G.remote={};G.shots=0;G.shot=null;G.died=null;G.sent=0;
  say('Вы в комнате №'+(S.code||'1'));
 }catch(e){ui('Не удалось войти в комнату. Попробуйте ещё раз.')}
 joining=false;
}
const num=(v,a=-99,b=99)=>Number.isFinite(+v)?clamp(+v,a,b):0;
function netStep(dt){
 const peers=G.net.peers(),mine=peers.find(p=>p.sameTab),me=G.me,live=new Set();
 me.peer=mine?.peer;
 for(const p of peers){
  const d=p.presence?.g;if(p.sameTab||!d||typeof d!=='object')continue;live.add(p.peer);
  let e=G.remote[p.peer];
  if(!e){
   e=G.remote[p.peer]={name:'Игрок '+String(p.peer).slice(0,3),team:1,remote:true,peer:p.peer,p:V(num(d.x),num(d.y),num(d.z)),k:0,d:0,armor:0,hp:100,safe:0,walk:0};
   e.mesh=soldier(0xa8483a);G.sc.add(e.mesh);G.ents.push(e);say(e.name+' в игре');
   if(cloud.user&&p.by){const ent=e;cloud.user.profiles([p.by]).then(ps=>{if(ps[p.by]?.name)ent.name=ps[p.by].name}).catch(()=>{})}
  }
  const to=V(num(d.x),num(d.y,0,20),num(d.z)),moved=Math.hypot(to.x-e.p.x,to.z-e.p.z),f=Math.min(1,dt*14);
  e.p.x+=(to.x-e.p.x)*f;e.p.y+=(to.y-e.p.y)*f;e.p.z+=(to.z-e.p.z)*f;
  e.alive=!!d.al;e.k=num(d.k,0,999);e.d=num(d.d,0,999);
  e.mesh.position.copy(e.p);e.mesh.rotation.set(e.alive?0:-1.45,num(d.a,-1e6,1e6),0);
  if(moved>.05){e.walk+=moved*.8;e.mesh.userData.legs.forEach((l,i)=>l.rotation.x=Math.sin(e.walk+i*Math.PI)*.6)}
  // чужие выстрелы
  if(Array.isArray(d.s)){if(e.shotN!==undefined&&d.s[0]!==e.shotN){tracer(V(e.p.x,e.p.y+1.35,e.p.z),V(num(d.s[1],-200,200),num(d.s[2],-200,200),num(d.s[3],-200,200)));snd(380,.12,clamp(.3-me.p.distanceTo(e.p)/160,0,.3))}e.shotN=d.s[0]}
  // попадания по мне
  const hits=Array.isArray(d.h)?d.h.slice(-8):[];
  if(G.seen[p.peer]===undefined)G.seen[p.peer]=Math.max(0,...hits.map(h=>+h?.[0]||0));
  for(const h of hits){
   if(!Array.isArray(h)||h[1]!==me.peer||!(h[0]>G.seen[p.peer]))continue;G.seen[p.peer]=h[0];
   if(!me.alive)continue;
   damage(me,num(h[2],0,250),e,String(W[h[4]]?.n||'Граната'),!!h[3]);
   if(!me.alive)G.died=[me.d,p.peer];
  }
  // мой фраг
  if(Array.isArray(d.dd)){if(e.deathN!==undefined&&d.dd[0]!==e.deathN&&d.dd[1]===me.peer){me.k++;S.coins+=15;save();say('Убит: '+e.name)}e.deathN=d.dd[0]}else if(e.deathN===undefined)e.deathN=0;
 }
 for(const id in G.remote)if(!live.has(id)){const e=G.remote[id];G.sc.remove(e.mesh);G.ents.splice(G.ents.indexOf(e),1);delete G.remote[id]}
 G.sent-=dt;if(G.sent<=0){G.sent=.06;const r=v=>Math.round(v*100)/100;
  G.net.presence({g:{x:r(me.p.x),y:r(me.p.y),z:r(me.p.z),a:r(G.yaw),al:me.alive?1:0,k:me.k,d:me.d,h:G.hits,s:G.shot,dd:G.died||[0,'']}}).catch(()=>{})}
}

/* ---------- матч ---------- */
let G=null;
const keys={},input={mx:0,mz:0};
const isTouch=('ontouchstart' in window)||navigator.maxTouchPoints>0;
const NAMES=['Барсук','Кедр','Шторм','Филин','Гранит','Лис','Север','Кремень','Ворон','Тайга','Рысь','Буран','Сокол','Крот','Ёрш'];
const overlap=(x,z,r,b,y)=>x+r>b.x0&&x-r<b.x1&&z+r>b.z0&&z-r<b.z1&&y<b.h-.05;
// передвижение с подъёмом по низким ящикам
function move(e,dx,dz){
 for(const [ax,d] of [['x',dx],['z',dz]]){
  const old=e.p[ax];e.p[ax]+=d;
  if(G.boxes.some(b=>overlap(e.p.x,e.p.z,.38,b,e.p.y+.15)))e.p[ax]=old;
 }
}
function gravity(e,dt){
 e.vy-=18*dt;e.p.y+=e.vy*dt;let floor=0;
 for(const b of G.boxes)if(overlap(e.p.x,e.p.z,.3,b,-1e9)&&e.p.y-e.vy*dt>=b.h-.1)floor=Math.max(floor,b.h);
 if(e.p.y<=floor){e.p.y=floor;e.vy=0;return true}return false;
}
// расстояние до первой стены по лучу
function wallDist(o,d){
 let best=200;
 for(const b of G.boxes){
  let t0=0,t1=best,ok=true;
  for(const [oa,da,lo,hi] of [[o.x,d.x,b.x0,b.x1],[o.y,d.y,0,b.h],[o.z,d.z,b.z0,b.z1]]){
   if(Math.abs(da)<1e-8){if(oa<lo||oa>hi){ok=false;break}continue}
   let a=(lo-oa)/da,c=(hi-oa)/da;if(a>c)[a,c]=[c,a];t0=Math.max(t0,a);t1=Math.min(t1,c);if(t0>t1){ok=false;break}
  }
  if(ok)best=t0;
 }
 if(d.y<0)best=Math.min(best,-o.y/d.y);
 return best;
}
const sees=(a,b)=>{const o=V(a.x,a.y+1.6,a.z),d=V(b.x,b.y+1.35,b.z).sub(o),l=d.length();return wallDist(o,d.normalize())>=l};

function buildMap(sc,m){
 const boxes=[],H=m.half;
 const ft=canvasTex((g,n)=>{g.fillStyle=m.floor;g.fillRect(0,0,n,n);for(let i=0;i<900;i++){g.fillStyle=R()<.5?'#0002':'#fff1';g.fillRect(R()*n,R()*n,2,2)}g.strokeStyle='#0003';g.strokeRect(0,0,n,n)});
 ft.repeat.set(H/2,H/2);
 const f=new THREE.Mesh(new THREE.PlaneGeometry(H*2,H*2),mat(0xffffff,{map:ft}));f.rotation.x=-Math.PI/2;sc.add(f);
 const add=(x,z,w,d,h,c)=>{
  box(sc,mat(c),w,h,d,x,h/2,z);box(sc,mat(new THREE.Color(c).multiplyScalar(.65).getHex()),w+.08,.12,d+.08,x,h-.05,z);
  if(h>2&&w<12&&d<12)for(let i=-w/2+.5;i<w/2;i+=.8)box(sc,mat(new THREE.Color(c).multiplyScalar(.8).getHex()),.12,h-.3,d+.06,x+i,h/2,z);
  boxes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h});
 };
 m.b.forEach(b=>add(...b));
 [[0,-H,H*2,1],[0,H,H*2,1],[-H,0,1,H*2],[H,0,1,H*2]].forEach(([x,z,w,d])=>add(x,z,w,d,6,m.wall));
 for(let i=0;i<28;i++){const a=i/28*6.283,h=8+R()*14;box(sc,mat(0x66707c),4+R()*4,h,4,Math.cos(a)*(H+14),h/2,Math.sin(a)*(H+14))}
 for(const [t,x,z] of m.sites||[]){const tx=canvasTex((g,n)=>{g.strokeStyle=g.fillStyle='#b3261e';g.lineWidth=6;g.strokeRect(6,6,n-12,n-12);g.font='bold 80px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,n/2,n/2+4)});const q=new THREE.Mesh(new THREE.PlaneGeometry(6,6),new THREE.MeshBasicMaterial({map:tx,transparent:true}));q.rotation.x=-Math.PI/2;q.position.set(x,.02,z);sc.add(q)}
 if(m.roof){const [x,z,w,d,h]=m.roof;box(sc,mat(0x9c7a4c),w,.3,d,x,h+.1,z);for(let k=-d/2;k<=d/2;k+=3.5)box(sc,WOOD,w,.25,.3,x,h-.15,z+k)}
 return boxes;
}
// поиск пути по сетке 2×2 м
function buildGrid(){const n=G.half,free=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i*2+1-G.half,z=j*2+1-G.half;free.push(!G.boxes.some(b=>!G.doors.some(d=>d.box===b)&&b.h>.3&&overlap(x,z,.6,b,0)))}G.grid={n,free}}
function nextStep(a,b){
 const {n,free}=G.grid,id=p=>clamp((p.z+G.half)/2|0,0,n-1)*n+clamp((p.x+G.half)/2|0,0,n-1),s=id(a),t=id(b);if(s===t)return b;
 const prev=new Int32Array(n*n).fill(-1),q=[t];prev[t]=t;
 for(let h=0;h<q.length;h++){const c=q[h],x=c%n;if(c===s){const v=prev[c];return {x:v%n*2+1-G.half,z:(v/n|0)*2+1-G.half}}
  for(const d of [c-n,c+n,x>0?c-1:-1,x<n-1?c+1:-1])if(d>=0&&d<n*n&&prev[d]<0&&(free[d]||d===s)){prev[d]=c;q.push(d)}}
 return b;
}
const SPAWN=[[-28,-28],[-28,-14],[-14,-28],[-28,4],[0,-28],[28,28],[28,14],[14,28],[28,-4],[0,28],[-28,28],[28,-28]];
function spawn(e){
 const foes=G.ents.filter(o=>o!==e&&o.alive&&hostile(e,o));
 const sp=MAPS[S.map].sp;let opts=sp?sp.flat():SPAWN;if(G.mode!=='dm')opts=sp?sp[G.mode==='bomb'?(e.team===G.att?0:1):e.team]:e.team===0?SPAWN.slice(0,5):SPAWN.slice(5,10);
 const scored=opts.map(s=>[s,Math.min(99,...foes.map(o=>Math.hypot(o.p.x-s[0],o.p.z-s[1])))+R()*14]).sort((a,b)=>b[1]-a[1]);
 const s=scored[0][0];e.p.set(s[0]+R()-.5,0,s[1]+R()-.5);e.vy=0;e.hp=100;e.armor=50;e.alive=true;e.safe=1.5;
 if(e.mesh){e.mesh.visible=true;e.mesh.rotation.set(0,0,0)}
}
const hostile=(a,b)=>G.mode==='dm'||a.team!==b.team;

function startMatch(){
 if(S.mode==='bomb'&&!MAPS[S.map].sites)S.map='sands';
 const m=MAPS[S.map],sc=new THREE.Scene();sc.background=new THREE.Color(m.sky);sc.fog=new THREE.Fog(m.sky,45,140);lights(sc);
 G={sc,mode:S.mode,half:m.half,time:180,ents:[],score:[0,0],fx:[],nades:[],yaw:0,pitch:0,slot:0,last:1,cd:0,reload:0,nade:2,zoom:false,recoil:0,paused:false,done:false,bob:0,att:S.side==='CT'?1:0,cash:800,freeze:0,buying:false,played:false};
 G.boxes=buildMap(sc,m);G.doors=[];for(const p of m.o||[])makeProp(sc,G.boxes,G.doors,p);buildGrid();
 sc.traverse?.(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}if(o.isDirectionalLight){o.castShadow=true;o.position.set(20,45,15);o.shadow.mapSize.set(2048,2048);Object.assign(o.shadow.camera,{left:-60,right:60,top:60,bottom:-60,far:140});o.shadow.camera.updateProjectionMatrix();o.shadow.bias=-.001}});
 const me={name:'Ты',team:0,p:V(),k:0,d:0,me:true};G.me=me;G.ents.push(me);
 const names=[...NAMES].sort(()=>R()-.5),mates=S.mode!=='dm'?S.bots-1:0;
 for(let i=0;i<mates+S.bots;i++){
  const team=i<mates?0:1,e={name:names[i],team,p:V(),k:0,d:0,cd:1,react:0,goal:null,walk:0,strafe:1,think:0};
  e.mesh=soldier(team===0?0x3f6fb5:0xa8483a);sc.add(e.mesh);G.ents.push(e);
 }
 G.ents.forEach(spawn);
 G.yaw=Math.atan2(me.p.x,me.p.z);
 G.guns=[S.primary,S.second,S.knife].map(id=>({id,ammo:W[id].mag,res:W[id].res}));
 G.vm=new THREE.Group();cam.add(G.vm);sc.add(cam);equip(0);
 applyGfx(sc);
 $('lobby').classList.add('hide');$('hud').classList.remove('hide');$('over').classList.add('hide');$('buy').classList.add('hide');$('feed').innerHTML='';
 if(isTouch)$('touch').classList.remove('hide');else if(S.mode!=='bomb')lock();
 say('Бой начался!');snd(600,.3);if(G.mode==='bomb')newRound();
}
function applyGfx(sc){
 const high=S.gfx==='high'||(S.gfx==='auto'&&!isTouch);
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,high?1.6:S.gfx==='low'?1:1.3));resize();
 sc.traverse?.(o=>{if(o.isDirectionalLight)o.castShadow=high});
}
function equip(i){
 if(!G)return;if(!G.guns[i])i=0;if(i!==G.slot)G.last=G.slot;G.slot=i;G.reload=0;G.zoom=false;G.cd=.25;
 G.vm.children.slice().forEach(c=>G.vm.remove(c));
 const id=G.guns[i].id,kn=!!KNIVES[id],g=gunModel(id,skinOf(id)),hold=new THREE.Group();hold.position.set(kn?.19:.2,kn?-.15:-.2,kn?-.46:-.5);G.vm.add(hold);
 // model двигается вместе с рукой, spin крутит только оружие в пальцах
 const model=new THREE.Group(),spin=new THREE.Group(),pivot=kn?[0,0,.085]:GRIP[id];
 spin.position.set(...pivot);g.position.set(-pivot[0],-pivot[1],-pivot[2]);spin.add(g);model.add(spin);hold.add(model);
 const right=kn?knifeHand():gripHand(GRIP[id]);model.add(right);
 const off=supportHand();off.visible=!kn;model.add(off);
 G.model=model;G.inner=g;G.spin=spin;G.right=right;G.off=off;G.armR=forearm(hold);G.armL=forearm(hold);G.anim={type:'draw',t:0,dur:kn?.6:.5};G.fireT=-1;
 G.flash=new THREE.Mesh(new THREE.SphereGeometry(.05,6,6),new THREE.MeshBasicMaterial({color:0xffdd55}));
 G.flash.position.set(0,.02,({vulcan:-.37,pistol:-.32,revolver:-.39,smg:-.43,shotgun:-.79,marks:-.89,sniper:-1.07,lmg:-.89,tec:-.32,wasp:-.45,rhino:-.63,hush:-.83,storm:-.69,hammer:-1.13})[id]||-.88);G.flash.visible=false;g.add(G.flash);
}
const lock=()=>{try{const p=$('c').requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){}};
let sayT;function say(t){$('msg').textContent=t;clearTimeout(sayT);sayT=setTimeout(()=>$('msg').textContent='',1600)}

/* ---------- раунды, закупка, бомба ---------- */
// цены в раундовых деньгах (это не жетоны лобби)
const COST={pistol:0,vulcan:700,revolver:600,tec:500,smg:1500,wasp:2350,shotgun:1800,storm:2000,rifle:2700,hush:2900,rhino:3100,lmg:3600,marks:2500,sniper:4750,hammer:5200,armor:650,nade:300};
const isT=e=>e.team===G.att;
function newRound(){
 const me=G.me,kept=G.played&&me.alive,armor=kept?me.armor:0;G.played=true;
 if(G.round?.mesh)G.sc.remove(G.round.mesh);
 G.nades.forEach(n=>G.sc.remove(n.o));G.nades=[];G.ents.forEach(spawn);G.time=100;G.streak=0;me.armor=armor;
 G.round={bomb:null,plant:0,defuse:0,over:0,beep:0,site:MAPS[S.map].sites[R()*2|0]};
 if(!kept){G.guns=[S.second,S.knife].map((id,i)=>mk(i?id:'pistol'));G.nade=0}
 G.guns.forEach(g=>{g.ammo=W[g.id].mag;g.res=W[g.id].res});equip(0);
 G.yaw=isT(me)?0:Math.PI;G.pitch=0;G.freeze=15;openBuy();
}
const mk=id=>({id,ammo:W[id].mag,res:W[id].res});
function openBuy(){
 if(!G||G.mode!=='bomb'||G.freeze<=0||G.paused||G.done)return;G.buying=true;for(const k in keys)keys[k]=false;
 drawBuy();$('buy').classList.remove('hide');if(document.pointerLockElement)document.exitPointerLock();
}
function closeBuy(ready){
 if(!G)return;G.buying=false;$('buy').classList.add('hide');
 if(ready){G.freeze=0;say(isT(G.me)?'Заложите бомбу на А или Б':'Защищайте точки А и Б');if(!isTouch)lock()}
}
function drawBuy(){
 const item=(id,name)=>{const have=G.guns.some(g=>g.id===id)||(id==='armor'&&G.me.armor>=100)||(id==='nade'&&G.nade>=2);return `<button data-buy="${id}" class="${have?'on':''}" ${!have&&G.cash<COST[id]?'style="opacity:.4"':''}>${name}<br><small>${have?'✓ куплено':'$'+COST[id]}</small></button>`};
 const row=(title,ids)=>`<h3>${title}</h3><div class="row" style="justify-content:center">${ids.map(id=>item(id,W[id].n)).join('')}</div>`;
 $('buybox').innerHTML=`<h2>Закупка · ${isT(G.me)?'Террористы':'Спецназ'} · $${G.cash}</h2><p id="buyt"></p>`+
  row('Пистолеты',['pistol','vulcan','revolver','tec'])+row('Пистолеты-пулемёты и дробовики',['smg','wasp','shotgun','storm'])+row('Винтовки и пулемёт',['rifle','hush','rhino','lmg'])+row('Снайперские',['marks','sniper','hammer'])+
  '<h3>Снаряжение</h3><div class="row" style="justify-content:center">'+item('armor','Броня 100')+item('nade','Граната')+'</div><button data-buy="ready" class="on" style="margin-top:12px;width:100%;font-size:18px">Готово, в бой</button>';
}
function buyItem(id){
 if(!G||!G.buying)return;if(id==='ready')return closeBuy(true);
 const price=COST[id];if(price===undefined||G.cash<price)return;
 if(id==='armor'){if(G.me.armor>=100)return;G.me.armor=100}
 else if(id==='nade'){if(G.nade>=2)return;G.nade++}
 else{
  if(G.guns.some(g=>g.id===id))return;
  const small=SMALL.includes(id),knife=G.guns.find(g=>W[g.id].melee),sec=small?mk(id):G.guns.find(g=>SMALL.includes(g.id)),pri=small?G.guns.find(g=>!SMALL.includes(g.id)&&!W[g.id].melee):mk(id);
  G.guns=[pri,sec,knife].filter(Boolean);G.slot=-1;equip(G.guns.findIndex(g=>g.id===id));G.last=G.guns.length-1;
 }
 G.cash-=price;snd(1400,.1,.3);drawBuy();
}
$('buy').addEventListener('click',e=>{const b=e.target.closest('button');if(b)buyItem(b.dataset.buy)});
function endRound(team,text){G.score[team]++;G.round.over=3;G.cash=Math.min(16000,G.cash+(team===0?3000:2000));say(text);snd(team?200:900,.6,.4)}
// куда идти боту в режиме бомбы
function objective(e){
 const r=G.round,i=G.ents.indexOf(e),off=(i%3-1)*1.6;
 if(r.bomb)return isT(e)?{x:r.bomb.x+off*3,z:r.bomb.z+4}:{x:r.bomb.x,z:r.bomb.z};
 const s=isT(e)?r.site:MAPS[S.map].sites[i%2];return {x:s[1]+(isT(e)?off*.6:off*2),z:s[2]+(isT(e)?0:off)};
}
function bombStep(dt){
 const r=G.round,me=G.me,T=G.att,CT=1-G.att;
 if(r.over>0){r.over-=dt;if(r.over<=0){if(Math.max(...G.score)>=5)finish();else newRound()}return}
 const alive=t=>G.ents.filter(e=>e.alive&&e.team===t),near=(e,x,z,d)=>Math.hypot(e.p.x-x,e.p.z-z)<d,use=keys.KeyE||keys.use;
 if(!r.bomb){
  let who=null,at=null;
  for(const e of alive(T))for(const st of MAPS[S.map].sites)if(near(e,st[1],st[2],3.5)&&(!e.me||use)){who=e;at=st}
  r.plant=who?r.plant+dt:0;if(who?.me)say('Закладка… '+Math.min(100,r.plant/3*100|0)+'%');
  if(r.plant>=3){
   r.bomb={x:who.p.x,z:who.p.z,site:at[0]};G.time=35;
   r.mesh=new THREE.Mesh(new THREE.BoxGeometry(.6,.3,.4),new THREE.MeshBasicMaterial({color:0xff2222}));r.mesh.position.set(who.p.x,who.p.y+.15,who.p.z);G.sc.add(r.mesh);
   say('Бомба заложена на '+at[0]+'!');if(who.me){S.coins+=100;G.cash+=300;save()}
  }else if(!alive(T).length)endRound(CT,'Спецназ победил');
  else if(!alive(CT).length)endRound(T,'Террористы победили');
  else if(G.time<=0)endRound(CT,'Время вышло — победил спецназ');
 }else{
  r.beep-=dt;if(r.beep<=0){r.beep=clamp(G.time/35,.12,1);snd(3000,.05,.2);r.mesh.visible=!r.mesh.visible}
  const df=alive(CT).find(e=>near(e,r.bomb.x,r.bomb.z,2)&&(!e.me||use));r.defuse=df?r.defuse+dt:0;
  if(df?.me)say('Разминирование… '+Math.min(100,r.defuse/6*100|0)+'%');
  else if(!isT(me)&&me.alive&&near(me,r.bomb.x,r.bomb.z,2))say('Держите E, чтобы разминировать');
  if(r.defuse>=6){if(df.me){S.coins+=100;G.cash+=300;save()}endRound(CT,'Бомба обезврежена')}
  else if(G.time<=0){const q=V(r.bomb.x,1,r.bomb.z);spark(q,0xff7700,7);spark(q,0xffee88,3.5);snd(70,1.5,1);for(const e of G.ents)if(e.alive&&near(e,q.x,q.z,10))damage(e,500,e,'Бомба');endRound(T,'Взрыв! Террористы победили')}
  else if(!alive(CT).length)endRound(T,'Террористы победили');
 }
}
function damage(t,dmg,src,weapon,head){
 if(!t.alive||G.done||t.safe>0)return;
 if(t.remote){ // урон применяет компьютер жертвы
  if(src.me){const id=Object.keys(W).find(k=>W[k].n===weapon)||'';G.hits=[...G.hits,[++G.hid,t.peer,Math.round(dmg),head?1:0,id]].slice(-8);const h=$('hit');h.style.color=head?'#f44':'#fff';h.style.opacity=1;snd(2200,.05,.25)}
  return;
 }
 const absorbed=Math.min(t.armor,dmg*.4);t.armor-=absorbed;t.hp-=dmg-absorbed;
 if(t.me){buzz(60);$('hurt').style.opacity=.8;snd(120,.15,.4)}
 else if(t!==src){t.alert=src;t.react=Math.min(t.react,.25)}
 if(src.me&&!t.me){const h=$('hit');h.style.color=head?'#f44':'#fff';h.style.opacity=1;snd(2200,.05,.25)}
 if(t.hp>0)return;
 t.alive=false;t.hp=0;t.d++;t.respawn=3;
 if(src!==t){src.k++;if(G.mode==='tdm')G.score[src.team]++}
 if(src.me&&t!==src){if(G.mode==='bomb')G.cash=Math.min(16000,G.cash+300);S.coins+=head?20:12;save();G.streak=(G.streak||0)+1;say(G.streak>=5?'НЕУДЕРЖИМ! ×'+G.streak:G.streak===3?'ТРОЙНОЕ УБИЙСТВО!':G.streak===2?'ДВОЙНОЕ!':head?'В ГОЛОВУ!':'Противник убит')}
 const f=document.createElement('div');f.textContent=`${src.name} › ${weapon}${head?' ◎':''} › ${t.name}`;$('feed').appendChild(f);setTimeout(()=>f.remove(),4000);
 while($('feed').children.length>4)$('feed').firstChild.remove();
 if(t.me){G.streak=0;G.zoom=false;say(G.mode==='bomb'?'Вы убиты. Ждите следующий раунд':'Вы убиты. Возрождение…')}else t.mesh.rotation.x=-1.45;
}
function tracer(a,b){
 const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([a,b]),new THREE.LineBasicMaterial({color:0xffe08a,transparent:true,opacity:.8}));
 G.sc.add(l);G.fx.push({o:l,t:.06});
}
function spark(p,c,size=.06){const s=new THREE.Mesh(new THREE.SphereGeometry(size,6,6),new THREE.MeshBasicMaterial({color:c,transparent:true}));s.position.copy(p);G.sc.add(s);G.fx.push({o:s,t:.25})}
function raySphere(o,d,c,r){const x=c.x-o.x,y=c.y-o.y,z=c.z-o.z,b=x*d.x+y*d.y+z*d.z,q=x*x+y*y+z*z-b*b;return b>0&&q<r*r?b-Math.sqrt(r*r-q):Infinity}

function fire(){
 const me=G.me,gun=G.guns[G.slot],w=W[gun.id];
 if(!me.alive||G.cd>0||G.reload>0||(G.mode==='bomb'&&G.freeze>0))return;
 if(!w.melee){if(gun.ammo<=0){reload();return}gun.ammo--}
 G.cd=w.rate;me.safe=0;if(!w.melee)buzz(18);G.anim=w.melee?{type:'swing',t:0,dur:.45,kind:G.combo=((G.combo??-1)+1)%3}:null;if(!w.melee)G.fireT=0;snd(w.snd,w.melee?.08:.16,w.melee?.15:.4);
 const eye=V(me.p.x,me.p.y+1.62,me.p.z);
 const spread=((gun.id==='sniper'||gun.id==='hammer')&&G.zoom)?0:w.spr*(G.zoom?.5:1)*(G.moving?1.6:1)*(G.ground?1:2.5);
 for(let i=0;i<(w.pel||1);i++){
  const d=V(0,0,-1).applyEuler(new THREE.Euler(G.pitch+(R()-.5)*2*spread,G.yaw+(R()-.5)*2*spread,0,'YXZ'));
  let dist=w.melee?2.2:wallDist(eye,d),hit=null,head=false;
  for(const e of G.ents){
   if(e.me||!e.alive||!hostile(me,e))continue;
   const th=raySphere(eye,d,V(e.p.x,e.p.y+1.67,e.p.z),.23);
   const tb=Math.min(...[.35,.75,1.15].map(y=>raySphere(eye,d,V(e.p.x,e.p.y+y,e.p.z),w.melee?.55:.33)));
   const t=Math.min(th,tb);if(t<dist){dist=t;hit=e;head=th<=tb}
  }
  const end=d.clone().multiplyScalar(dist).add(eye);
  if(hit){damage(hit,w.dmg*(head&&!w.melee?2.6:1),me,w.n,head&&!w.melee);spark(end,0xcc2222)}
  else if(!w.melee&&dist<199)spark(end,0xddccaa,.035);
  if(G.net&&!w.melee&&i===0)G.shot=[++G.shots,Math.round(end.x*10)/10,Math.round(end.y*10)/10,Math.round(end.z*10)/10];
  if(!w.melee&&i<3)tracer(V(.18,-.16,-.9).applyEuler(cam.rotation).add(eye),end);
 }
 G.recoil=Math.min(.12,G.recoil+w.kick);G.pitch=clamp(G.pitch+w.kick*.6,-1.5,1.5);G.yaw+=(R()-.5)*w.kick*.5;
 if(!w.melee){G.flash.visible=true;G.flashT=.04}
 if(gun.id==='sniper'||gun.id==='hammer')G.zoom=false;
}
function inspect(){if(G&&G.me.alive&&G.reload<=0){G.zoom=false;G.anim={type:'inspect',t:0,dur:KNIVES[G.guns[G.slot].id]?2.6:3.4};snd(1800,.08,.15)}}
function reload(){const g=G.guns[G.slot],w=W[g.id];if(w.melee||G.reload>0||g.ammo>=w.mag||g.res<=0)return;G.anim=null;G.reload=w.rl;G.zoom=false;snd(1800,.1,.2)}
function toggleZoom(){const id=G.guns[G.slot].id;if(!W[id].melee&&G.me.alive&&G.reload<=0)G.zoom=!G.zoom}
function throwNade(){
 if(!G.me.alive||G.nade<=0||(G.mode==='bomb'&&G.freeze>0))return;G.nade--;
 const o=new THREE.Mesh(new THREE.SphereGeometry(.13,8,8),mat(0x2f4a2a));o.position.set(G.me.p.x,G.me.p.y+1.5,G.me.p.z);G.sc.add(o);
 const v=V(0,0,-1).applyEuler(cam.rotation).multiplyScalar(15);v.y+=3;G.nades.push({o,v,t:2});snd(900,.1,.2);
}
function updateNades(dt){
 for(const n of [...G.nades]){
  n.t-=dt;n.v.y-=16*dt;const p=n.o.position;
  for(const ax of ['x','y','z']){
   const old=p[ax];p[ax]+=n.v[ax]*dt;
   if((ax==='y'&&p.y<.13)||G.boxes.some(b=>overlap(p.x,p.z,.13,b,p.y))){p[ax]=old;n.v[ax]*=-.45;if(ax==='y'){n.v.x*=.8;n.v.z*=.8}}
  }
  if(n.t>0)continue;
  G.sc.remove(n.o);G.nades.splice(G.nades.indexOf(n),1);
  snd(90,.8,.8);spark(p,0xff9922,1.6);spark(p,0xffee88,.8);
  for(const e of G.ents){
   const d=Math.hypot(e.p.x-p.x,e.p.y+1-p.y,e.p.z-p.z);
   if(d<7&&(e.me||hostile(G.me,e))){const from=V(p.x,p.y+.3,p.z),dir=V(e.p.x,e.p.y+1,e.p.z).sub(from),l=dir.length();if(wallDist(from,dir.normalize())>=l)damage(e,130*(1-d/7),G.me,'Граната')}
  }
 }
}
function botAI(e,dt){
 const D=[{react:.9,acc:.22,dmg:8},{react:.55,acc:.36,dmg:11},{react:.3,acc:.52,dmg:14}][S.diff];
 let target=null,best=55;
 for(const o of G.ents){
  if(o===e||!o.alive||!hostile(e,o))continue;
  const d=e.p.distanceTo(o.p);if(d>=best)continue;
  const facing=((o.p.x-e.p.x)*-Math.sin(e.mesh.rotation.y)+(o.p.z-e.p.z)*-Math.cos(e.mesh.rotation.y))/(d||1);
  if((facing>0||d<8||e.alert===o)&&sees(e.p,o.p)){best=d;target=o}
 }
 let dx=0,dz=0,speed=3.6;
 if(target){
  e.mesh.rotation.y=Math.atan2(e.p.x-target.p.x,e.p.z-target.p.z);
  e.react-=dt;e.think-=dt;if(e.think<=0){e.think=.4+R();e.strafe=R()<.5?-1:1}
  const ux=(target.p.x-e.p.x)/best,uz=(target.p.z-e.p.z)/best,fw=best>14?1:best<6?-1:0;
  dx=ux*fw-uz*e.strafe*.8;dz=uz*fw+ux*e.strafe*.8;speed=2.8;
  if(e.react<=0&&e.cd<=0){
   e.cd=.22+R()*.3;const from=V(e.p.x,e.p.y+1.35,e.p.z),to=V(target.p.x,target.p.y+1.2,target.p.z);
   const hit=R()<D.acc*clamp(1.4-best/40,.35,1.1);if(!hit){to.x+=R()*2-1;to.y+=R()-.3}
   tracer(from,to);snd(380,.12,clamp(.3-best/160,0,.3));
   if(hit){const head=R()<.08;damage(target,D.dmg*(head?2.2:1),e,W.rifle.n,head);if(target.me)G.hurtFrom=e.p}
  }
  e.goal={x:target.p.x,z:target.p.z};
 }else{
  e.react=D.react;
  if(G.mode==='bomb')e.goal=objective(e);
  if(!e.goal||Math.hypot(e.goal.x-e.p.x,e.goal.z-e.p.z)<2||e.stuck>.6){
   const foes=G.ents.filter(o=>o.alive&&hostile(e,o)),f=foes[R()*foes.length|0];
   e.goal=f&&R()<.6&&!(e.stuck>.6)?{x:f.p.x,z:f.p.z}:{x:(R()-.5)*56,z:(R()-.5)*56};e.stuck=0;
  }
  e.pt=(e.pt||0)-dt;if(e.pt<=0||!e.wp||Math.hypot(e.wp.x-e.p.x,e.wp.z-e.p.z)<.5){e.pt=.4;e.wp=nextStep(e.p,e.goal)}
  dx=e.wp.x-e.p.x;dz=e.wp.z-e.p.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
  if(G.mode==='bomb'&&Math.hypot(e.goal.x-e.p.x,e.goal.z-e.p.z)<1)dx=dz=0;
  e.mesh.rotation.y=Math.atan2(-dx,-dz);
 }
 const bx=e.p.x,bz=e.p.z;move(e,dx*speed*dt,dz*speed*dt);
 const went=Math.hypot(e.p.x-bx,e.p.z-bz);
 if(went<speed*dt*.35&&(dx||dz)){e.stuck=(e.stuck||0)+dt;move(e,-dz*speed*dt,dx*speed*dt)}else e.stuck=0;
 gravity(e,dt);e.cd-=dt;
 e.walk+=went*3;e.mesh.userData.legs.forEach((l,i)=>l.rotation.x=Math.sin(e.walk+i*Math.PI)*.6);
 e.mesh.position.copy(e.p);
}
function update(dt){
 const me=G.me,frozen=G.mode==='bomb'&&G.freeze>0;
 if(frozen){G.freeze-=dt;if(G.freeze<=0)closeBuy(false);else if($('buyt'))$('buyt').textContent='Раунд начнётся через '+Math.ceil(G.freeze)+' с · B — открыть/закрыть'}
 else G.time-=dt;
 G.cd-=dt;
 for(const e of G.ents){
  if(e.remote)continue;
  if(!e.alive){if(G.mode==='bomb')continue;e.respawn-=dt;if(e.respawn<=0){spawn(e);if(e.me){G.guns.forEach(g=>{g.ammo=W[g.id].mag;g.res=W[g.id].res});G.nade=2;equip(0)}}continue}
  e.safe-=dt;if(!e.me&&!e.remote&&!frozen)botAI(e,dt);
 }
 G.moving=false;
 if(me.alive){
  let mx=input.mx+(keys.KeyD?1:0)-(keys.KeyA?1:0),mz=input.mz+(keys.KeyS?1:0)-(keys.KeyW?1:0);
  if(frozen)mx=mz=0;
  const l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}
  const sp=(keys.ShiftLeft?2.8:W[G.guns[G.slot].id].melee?6.2:5.2)*(G.zoom?.55:1),s=Math.sin(G.yaw),c=Math.cos(G.yaw);
  move(me,(mx*c+mz*s)*sp*dt,(mz*c-mx*s)*sp*dt);G.moving=l>.1;
  G.ground=gravity(me,dt);if((keys.Space||keys.jump)&&G.ground&&!frozen)me.vy=6.6;
  if(G.moving&&G.ground){const prev=G.bob;G.bob+=dt*sp*1.8;if(!keys.ShiftLeft&&Math.floor(prev/3.14)!==Math.floor(G.bob/3.14))snd(200,.06,.12)}
  if(S.auto&&isTouch&&!keys.fire&&!W[G.guns[G.slot].id].melee&&enemyInSight())fire();
  if(keys.fire){const w=W[G.guns[G.slot].id];if(w.auto||!G.held){fire();G.held=true}}else G.held=false;
  if(G.reload>0){G.reload-=dt;if(G.reload<=0){const g=G.guns[G.slot],n=Math.min(W[g.id].mag-g.ammo,g.res);g.ammo+=n;g.res-=n}}
 }
 if(G.net)netStep(dt);
 stepDoors(dt);
 updateNades(dt);
 for(const f of [...G.fx]){f.t-=dt;f.o.material.opacity=clamp(f.t*5,0,1);if(f.t<=0){G.sc.remove(f.o);f.o.geometry.dispose();f.o.material.dispose();G.fx.splice(G.fx.indexOf(f),1)}}
 G.recoil*=Math.pow(.002,dt);if(G.flashT>0&&(G.flashT-=dt)<=0)G.flash.visible=false;
 cam.position.set(me.p.x,me.p.y+(me.alive?1.62:.4),me.p.z);cam.rotation.set(G.pitch,G.yaw,me.alive?0:.5);
 const w=W[G.guns[G.slot].id],fov=G.zoom?(w.zoom||52):72;cam.fov+=(fov-cam.fov)*Math.min(1,dt*14);cam.updateProjectionMatrix();
 G.vm.visible=me.alive&&!(G.zoom&&w.zoom);
 G.vm.position.set(G.zoom?-.19:Math.sin(G.bob)*.012,G.zoom?.04:Math.abs(Math.cos(G.bob))*.012,G.recoil*.9);
 G.vm.rotation.set(G.recoil*1.4,0,0);
 let o={x:0,y:0,z:0,rx:0,ry:0,rz:0};const gid=G.guns[G.slot].id;
 if(G.inner.userData.wings)G.inner.userData.wings.forEach(h=>h.rotation.x=0);
 if(G.anim){const a=G.anim;a.t+=dt;const p=Math.min(1,a.t/a.dur);
  if(a.type==='draw')o=drawPose(gid,p);
  if(a.type==='swing')o=swingPose(a.kind,p);
  if(a.type==='inspect')o=inspectPose(G.inner,gid,p);
  if(p>=1)G.anim=null}
 const rp=G.reload>0?clamp(1-G.reload/w.rl,0,1):-1;
 if(rp>=0)o=reloadPose(gid,rp);
 if(G.fireT>=0){G.fireT+=dt;if(G.fireT>2)G.fireT=-1}
 if(!w.melee){
  animateParts(G.inner,gid,G.fireT,rp);
  const sm1=SMALL.includes(gid),gr=GRIP[gid],base=sm1?[gr[0]-.03,gr[1]-.045,gr[2]+.01]:[0,-.075,-.34],h=rp<0?0:sm((rp-.08)/.1)-sm((rp-.68)/.1),my=rp<0?0:(rp<.45?-.55*sm((rp-.16)/.2):-.55*(1-sm((rp-.47)/.2)));
  G.off.position.set(base[0]*(1-h),base[1]*(1-h)+(-.2+my)*h,base[2]*(1-h)+(sm1?.07:-.07)*h);
 }
 G.model.position.set(o.x,o.y,o.z);G.model.rotation.set(o.rx+(KNIVES[gid]?.25:0),o.ry+(KNIVES[gid]?.35:0),o.rz);
 G.spin.rotation.set(o.sx||0,0,o.sz||0);
 aimArm(G.armR,moved(G.model,G.right.userData.wrist),[.3,-.5,.45]);
 const two=!SMALL.includes(gid)||rp>=0;G.off.visible=G.armL.visible=!w.melee&&two;
 if(G.armL.visible){const q=G.off.position,lw=G.off.userData.wrist;aimArm(G.armL,moved(G.model,[q.x+lw[0],q.y+lw[1],q.z+lw[2]]),[-.5,-.55,.3])}
 if(G.mode==='bomb'){
  if(!me.alive){const a=G.ents.find(e=>e.alive&&e.team===0);if(a){const y=a.mesh.rotation.y;cam.position.set(a.p.x+Math.sin(y)*.4,a.p.y+2.2,a.p.z+Math.cos(y)*.4);cam.rotation.set(-.2,y,0)}}
  if(!frozen)bombStep(dt);return;
 }
 if(G.net)return;
 const lead=Math.max(...G.ents.map(e=>e.k));
 if(G.time<=0||(G.mode==='tdm'?Math.max(...G.score)>=30:lead>=20))finish();
}
function hud(){
 const me=G.me,g=G.guns[G.slot],w=W[g.id],t=Math.max(0,Math.ceil(G.time));
 const clock=G.net?'🌐 '+(G.ents.length)+' в комнате':`${t/60|0}:${String(t%60).padStart(2,'0')}`;
 $('top').textContent=G.mode!=='dm'?`🔵 ${G.score[0]}  ·  ${G.round?.bomb?'💣 ':''}${clock}  ·  ${G.score[1]} 🔴`:`${clock} · фраги ${me.k}${G.net?'':'/20'}`;
 $('hp').textContent=`✚ ${Math.ceil(me.hp)}  ⛨ ${Math.ceil(me.armor)}`+(G.mode==='bomb'?`  $${G.cash}`:'');
 $('ammo').innerHTML=`${w.melee?'—':G.reload>0?'…':g.ammo+' / '+g.res}<small>${w.n} · гранат ${G.nade}</small>`;
 $('scope').classList.toggle('hide',!(G.zoom&&w.zoom));
 const gap=5+(G.recoil*220)+(w.spr*200)+(G.moving?5:0);
 [...$('cross').children].forEach((c,i)=>c.style.transform=`rotate(${i*90}deg) translateY(${-gap}px)`);
 $('cross').classList.toggle('hide',g.id==='sniper'||g.id==='hammer'||(w.zoom&&G.zoom));
 for(const id of ['hurt','hit']){const el=$(id);el.style.opacity=Math.max(0,(+el.style.opacity||0)-.05)}
 const c=$('map').getContext('2d'),k=110/(G.half*2),P=v=>(v+G.half)*k;
 c.clearRect(0,0,110,110);c.fillStyle='#678';
 G.boxes.forEach(b=>c.fillRect(P(b.x0),P(b.z0),(b.x1-b.x0)*k,(b.z1-b.z0)*k));
 for(const e of G.ents){
  if(!e.alive)continue;const foe=!e.me&&hostile(me,e);
  if(foe&&!(me.p.distanceTo(e.p)<28&&sees(me.p,e.p)))continue;
  c.fillStyle=e.me?'#fff':foe?'#f55':'#59f';c.beginPath();c.arc(P(e.p.x),P(e.p.z),e.me?3.5:3,0,7);c.fill();
 }
 if(G.round?.bomb){c.fillStyle='#ff0';c.fillRect(P(G.round.bomb.x)-3,P(G.round.bomb.z)-3,6,6)}
 c.strokeStyle='#fff';c.beginPath();c.moveTo(P(me.p.x),P(me.p.z));c.lineTo(P(me.p.x-Math.sin(G.yaw)*5),P(me.p.z-Math.cos(G.yaw)*5));c.stroke();
}
const table=()=>'<table><tr><td>Игрок</td><td>У</td><td>С</td></tr>'+[...G.ents].sort((a,b)=>b.k-a.k).map(e=>`<tr style="color:${e.me?'#ffb020':G.mode!=='dm'?(e.team?'#f88':'#8bf'):'#eee'}"><td>${esc(e.name)}</td><td>${e.k}</td><td>${e.d}</td></tr>`).join('')+'</table>';
function overlay(title,buttons){
 $('overbox').innerHTML=`<h2>${title}</h2>${table()}<div class="row" style="justify-content:center">${buttons}</div>`;$('over').classList.remove('hide');
}
function pause(){
 if(!G||G.done||G.paused||G.buying)return;G.paused=true;for(const k in keys)keys[k]=false;
 overlay('Пауза','<button data-o="resume" class="on">Продолжить</button><button data-o="exit">В лобби</button>');
 if(document.pointerLockElement)document.exitPointerLock();
}
function finish(){
 G.done=true;G.buying=false;$('buy').classList.add('hide');const me=G.me;
 const win=G.mode!=='dm'?G.score[0]>G.score[1]:G.ents.every(e=>e===me||e.k<me.k);
 const draw=G.mode!=='dm'&&G.score[0]===G.score[1],reward=50+(win?150:0);S.coins+=reward;save();
 overlay(`${win?'🏆 ПОБЕДА':draw?'НИЧЬЯ':'ПОРАЖЕНИЕ'} · +${reward} ◆`,'<button data-o="again" class="on">Ещё бой</button><button data-o="exit">В лобби</button>');
 if(document.pointerLockElement)document.exitPointerLock();
}
function exit(){
 if(G.net)G.net.leave().catch(()=>{});
 cam.remove(G.vm);G=null;$('hud').classList.add('hide');$('touch').classList.add('hide');$('over').classList.add('hide');$('buy').classList.add('hide');$('lobby').classList.remove('hide');
 cam.fov=45;cam.updateProjectionMatrix();ui();
}
$('over').addEventListener('click',e=>{
 const o=e.target.dataset.o;if(!o)return;
 if(o==='resume'){G.paused=false;$('over').classList.add('hide');if(!isTouch)lock()}
 if(o==='exit')exit();
 if(o==='again'){cam.remove(G.vm);startMatch()}
});
$('pause').onclick=pause;
let intro=1;
$('intro').onclick=()=>{intro=.999;snd(120,1.2,.6);snd(900,.5,.2);$('intro').style.opacity=0;setTimeout(()=>$('intro').classList.add('hide'),700)};

/* ---------- гироскоп и телефон ---------- */
let gyroNote='Гироскоп работает в браузере телефона (Chrome, Safari).',gyroPrev=null,gyroOn=false,gyroSeen=false;
// куда смотрит задняя камера телефона: не зависит от поворота экрана
function deviceDir(alpha,beta,gamma){
 const k=Math.PI/180,a=alpha*k,b=beta*k,c=gamma*k,x=-Math.sin(c),y=Math.cos(c)*Math.sin(b),z=-Math.cos(c)*Math.cos(b);
 return {yaw:Math.atan2(-(x*Math.cos(a)-y*Math.sin(a)),x*Math.sin(a)+y*Math.cos(a)),pitch:Math.asin(clamp(z,-1,1))};
}
function onOrient(e){
 if(e.beta===null||e.beta===undefined)return;gyroSeen=true;
 const d=deviceDir(e.alpha||0,e.beta,e.gamma||0),p=gyroPrev;gyroPrev=d;
 if(!p||!S.gyro||!G||G.paused||G.done||!G.me.alive)return;
 let dy=d.yaw-p.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));const dp=d.pitch-p.pitch;
 if(Math.abs(dy)>.5||Math.abs(dp)>.5)return; // скачок датчика
 const k=S.gsens*(G.zoom?cam.fov/72:1);
 G.yaw+=dy*k;G.pitch=clamp(G.pitch+dp*k,-1.5,1.5);
}
async function enableGyro(){
 if(!gyroOn){gyroOn=true;addEventListener('deviceorientation',onOrient)}
 try{
  if(window.claude?.use){const perm=await window.claude.use('permissions');if(perm)await perm.request(['motion'])}
  if(window.DeviceOrientationEvent?.requestPermission){const r=await DeviceOrientationEvent.requestPermission();if(r!=='granted')throw new Error('denied')}
  setTimeout(()=>{if(!gyroSeen){gyroNote='Гироскоп здесь не отвечает. Откройте игру в браузере телефона, не в приложении.';if(!G&&tab==='settings')ui()}},1500);
 }catch(e){gyroNote='Нет доступа к гироскопу. Разрешите датчики движения для этой страницы.';if(!G&&tab==='settings')ui()}
}
// iOS даёт разрешение только по нажатию
addEventListener('click',e=>{const d=e.target.dataset;if(d&&d.s==='gyro:1')enableGyro();else if(S.gyro&&!gyroOn)enableGyro()},true);
function fullscreen(){
 try{const el=document.documentElement,req=el.requestFullscreen||el.webkitRequestFullscreen;if(req){const p=req.call(el);p?.then?.(()=>screen.orientation?.lock?.('landscape')?.catch?.(()=>{})).catch?.(()=>{})}}catch(e){}
}
const buzz=ms=>{if(S.vib&&isTouch)try{navigator.vibrate?.(ms)}catch(e){}};
function enemyInSight(){
 const me=G.me,eye=V(me.p.x,me.p.y+1.62,me.p.z),d=V(0,0,-1).applyEuler(new THREE.Euler(G.pitch,G.yaw,0,'YXZ')),wall=wallDist(eye,d);
 return G.ents.some(e=>!e.me&&e.alive&&hostile(me,e)&&Math.min(raySphere(eye,d,V(e.p.x,e.p.y+1.67,e.p.z),.22),raySphere(eye,d,V(e.p.x,e.p.y+1.15,e.p.z),.3))<wall);
}

/* ---------- управление ---------- */
function look(dx,dy){if(!G||G.paused||G.done||!G.me.alive)return;const k=.0024*S.sens*cam.fov/72;G.yaw-=dx*k;G.pitch=clamp(G.pitch-dy*k,-1.5,1.5)}
function cycle(){equip((G.slot+1)%G.guns.length)}
addEventListener('keydown',e=>{
 if(!G)return;if(['Space','Tab'].includes(e.code))e.preventDefault();
 if(e.code==='KeyB'){G.buying?closeBuy(false):openBuy();return}
 if(G.buying){if(e.code==='Escape')closeBuy(false);return}
 if(e.code==='Escape'||e.code==='KeyP'){pause();return}
 if(G.paused||G.done)return;keys[e.code]=true;if(e.repeat)return;
 if(e.code==='KeyQ'&&G.me.alive)equip(G.last);if(e.code==='KeyF')inspect();if(e.code==='KeyE')useDoor();if(e.code==='KeyR')reload();if(e.code==='KeyG')throwNade();
 const n=['Digit1','Digit2','Digit3'].indexOf(e.code);if(n>=0&&G.me.alive)equip(n);
 if(e.code==='Tab')overlay('Счёт','');
});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Tab'&&G&&!G.paused&&!G.done)$('over').classList.add('hide')});
let drag=false;
$('c').addEventListener('mousedown',e=>{
 if(!G||isTouch||G.paused||G.done||G.buying)return;
 if(!document.pointerLockElement){lock();drag=true}
 if(e.button===0)keys.fire=true;if(e.button===2)toggleZoom();
});
addEventListener('mouseup',e=>{if(e.button===0&&!isTouch)keys.fire=false;drag=false});
addEventListener('mousemove',e=>{if(document.pointerLockElement||drag)look(e.movementX,e.movementY)});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',()=>{if(G&&!G.paused&&!G.done)cycle()},{passive:true});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement&&G?.buying){document.exitPointerLock();return}if(!document.pointerLockElement&&G&&!isTouch)pause()});
const ptr={};
$('touch').addEventListener('pointerdown',e=>{
 if(!G)return;e.preventDefault();const k=e.target.dataset.k;
 let type=k?'btn':e.clientX<innerWidth*.45?'move':'look';
 ptr[e.pointerId]={type,k,x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY};
 try{$('touch').setPointerCapture(e.pointerId)}catch(_){}
 if(k==='fire'||k==='jump'||k==='use')keys[k]=true;
 if(k==='reload')reload();if(k==='scope')toggleZoom();if(k==='next'&&G.me.alive)cycle();if(k==='nade')throwNade();if(k==='look')inspect();if(k==='use')useDoor();if(k==='last'&&G.me.alive)equip(G.last);
});
$('touch').addEventListener('pointermove',e=>{
 const p=ptr[e.pointerId];if(!p)return;
 if(p.type==='move'){const x=clamp((e.clientX-p.ox)/45,-1,1),y=clamp((e.clientY-p.oy)/45,-1,1);input.mx=x;input.mz=y;$('knob').style.transform=`translate(${x*32}px,${y*32}px)`}
 else if(p.type==='look'||p.k==='fire')look((e.clientX-p.x)*1.9,(e.clientY-p.y)*1.9);
 p.x=e.clientX;p.y=e.clientY;
});
const up=e=>{const p=ptr[e.pointerId];if(!p)return;delete ptr[e.pointerId];if(p.type==='move'){input.mx=input.mz=0;$('knob').style.transform=''}if(p.k==='fire'||p.k==='jump'||p.k==='use')keys[p.k]=false};
$('touch').addEventListener('pointerup',up);$('touch').addEventListener('pointercancel',up);
let spinX=null,spin=0;
$('c').addEventListener('pointerdown',e=>{if(!G)spinX=e.clientX});
addEventListener('pointermove',e=>{if(!G&&spinX!==null){spin+=(e.clientX-spinX)*.01;spinX=e.clientX}});
addEventListener('pointerup',()=>spinX=null);

/* ---------- цикл ---------- */
let last=performance.now(),time=0;
function frame(now){
 const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;time+=dt;
 for(const s of SK)if(s[5]&&texCache[s[0]]?.offset)texCache[s[0]].offset.set((time*.18)%1,(time*.07)%1);
 if(ED3)edFrame(dt);
 else if(G){
  if((!G.paused||G.net)&&!G.done)update(dt);
  if(G){hud();renderer.render(G.sc,cam)}
 }else{
  const narrow=cam.aspect<1;
  cam.position.set(0,1.5,narrow?5.6:4.2);cam.rotation.set(-.08,0,0);if(cam.fov!==45){cam.fov=45;cam.updateProjectionMatrix()}
  const x=narrow?0:-.7,lift=narrow?.9:0;
  hero.visible=!narrow||tab==='play';shown.visible=!narrow||tab!=='play';
  hero.position.set(narrow?0:x-.35,lift,0);stand.position.set(hero.position.x,lift-.1,0);ring.position.set(hero.position.x,lift,0);
  hero.rotation.y=Math.PI+Math.sin(time*.5)*.35+spin;
  shown.position.set(narrow?0:x+.65,1.25+lift+Math.sin(time*1.6)*.04,.8);shown.rotation.y=(KNIVES[shownId]?1.57+Math.sin(time*.8)*.5:time*.7)+spin;
  lobAnim=Math.min(1,lobAnim+dt/3);if(!KNIVES[shownId])animateParts(lobModel,shownId,-1,lobAnim<1?lobAnim:-1);const o=inspectPose(lobModel,shownId,lobAnim);lobModel.position.set(0,o.y*.6,0);lobModel.rotation.set(o.rx+(o.sx||0),o.ry*.5,o.rz+(o.sz||0));
  for(let i=0;i<embers.length;i++){const e=embers[i];e.position.y+=dt*(.15+i%5*.06);e.position.x+=Math.sin(time+i)*dt*.1;if(e.position.y>5)e.position.y=0}
  if(intro>0){if(intro<1)intro=Math.max(0,intro-dt*.7);const k=intro*intro*(3-2*intro),a=Math.sin(time*.35)*.9;cam.position.x+=Math.sin(a)*4*k;cam.position.z+=(Math.cos(a)*1.5-1.5)*k;cam.position.y+=.6*k;cam.rotation.y=a*.7*k}
  renderer.render(lob,cam);
 }
 requestAnimationFrame(frame);
}
/* ---------- предметы и 3D-редактор карт ---------- */
// название, ширина, глубина, высота столкновения
const PROPS={wall:['Стена',4,.6,3],house:['Здание',6,6,5],door:['Дверь',3,.4,2.8],crate:['Ящик',1.6,1.6,1.2],barrel:['Бочка',1,1,1.3],bags:['Мешки',3,1,1.1],car:['Машина',4.4,2,1.5],tower:['Помост',4,4,1.3],palm:['Пальма',.6,.6,5],lamp:['Фонарь',.3,.3,4]};
const ptex={};
function surf(kind){
 return ptex[kind]||(ptex[kind]=mat(0xffffff,{map:canvasTex((g,n)=>{
  const noise=(c,k)=>{for(let i=0;i<k;i++){g.fillStyle=c;g.fillRect(R()*n,R()*n,2,2)}};
  if(kind==='brick'){g.fillStyle='#c9bda8';g.fillRect(0,0,n,n);for(let y=0;y<8;y++)for(let x=-1;x<4;x++){g.fillStyle=['#a5573a','#994e33','#b2623f'][(x+y*3+9)%3];g.fillRect(x*32+(y%2)*16+1,y*16+1,30,14)}noise('#0003',500)}
  if(kind==='wood'){g.fillStyle='#8a6235';g.fillRect(0,0,n,n);g.strokeStyle='#4a3018';g.lineWidth=2;for(let y=0;y<n;y+=21){g.strokeRect(0,y,n,21)}g.lineWidth=9;g.strokeRect(4,4,n-8,n-8);g.beginPath();g.moveTo(8,8);g.lineTo(n-8,n-8);g.stroke();noise('#0004',500)}
  if(kind==='plaster'){g.fillStyle='#d6bb85';g.fillRect(0,0,n,n);noise('#0002',900);noise('#fff3',500);g.fillStyle='#2b3844';for(const x of [20,80]){g.fillRect(x,42,28,34);g.strokeStyle='#6b4a2a';g.lineWidth=4;g.strokeRect(x,42,28,34)}}
  if(kind==='metal'){g.fillStyle='#4f6b4a';g.fillRect(0,0,n,n);g.fillStyle='#0004';for(let y=20;y<n;y+=40)g.fillRect(0,y,n,6);noise('#7a3a17',250)}
  if(kind==='bag'){g.fillStyle='#a8946a';g.fillRect(0,0,n,n);noise('#0003',1200)}
 })}));
}
function makeProp(sc,boxes,doors,p){
 const def=PROPS[p.t];if(!def)return;const [,w,d,h]=def,q=new THREE.Group();q.position.set(p.x,0,p.z);q.rotation.y=p.r?Math.PI/2:0;sc.add(q);
 const solid=(lx,lz,bw,bd,bh)=>{const x=p.x+(p.r?lz:lx),z=p.z+(p.r?-lx:lz),W2=p.r?bd:bw,D=p.r?bw:bd;const b={x0:x-W2/2,x1:x+W2/2,z0:z-D/2,z1:z+D/2,h:bh};boxes.push(b);return b};
 const rod=(m,r,len,x,y,z)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,12),m);o.position.set(x,y,z);q.add(o);return o};
 if(p.t==='wall'){box(q,surf('brick'),w,h,d,0,h/2,0);box(q,mat(0x8d8478),w+.1,.15,d+.15,0,h,0)}
 if(p.t==='house'){box(q,surf('plaster'),w,h,d,0,h/2,0);box(q,mat(0x9c6b45),w+.4,.25,d+.4,0,h,0);box(q,surf('wood'),1.3,2.3,.08,0,1.15,d/2+.03)}
 if(p.t==='crate')box(q,surf('wood'),w,h,d,0,h/2,0);
 if(p.t==='barrel'){rod(surf('metal'),.5,h,0,h/2,0);for(const y of [.1,.65,1.2])rod(DARK,.53,.07,0,y,0)}
 if(p.t==='bags')for(let row=0;row<3;row++)for(let i=0;i<4-row%2;i++)box(q,surf('bag'),.72,.34,.95-row*.08,-1.1+i*.73+(row%2)*.37,.18+row*.35,0);
 if(p.t==='car'){box(q,mat(0x8f2f28),4.4,.7,2,0,.75,0);box(q,mat(0x8f2f28),2.3,.7,1.9,-.3,1.4,0);box(q,mat(0x1d3444),2.32,.45,1.92,-.3,1.45,0);for(const x of [-1.5,1.5])for(const z of [-1,1]){const o=rod(DARK,.42,.3,x,.42,z);o.rotation.x=Math.PI/2}box(q,mat(0xffe9a0),.06,.18,.4,2.22,.85,.6);box(q,mat(0xffe9a0),.06,.18,.4,2.22,.85,-.6)}
 if(p.t==='tower'){box(q,surf('wood'),w,.25,d,0,h-.12,0);for(const x of [-1.8,1.8])for(const z of [-1.8,1.8])box(q,WOOD,.25,h,.25,x,h/2,z)}
 if(p.t==='palm'){rod(mat(0x7a5a35),.24,h,0,h/2,0);for(let i=0;i<7;i++){const a=i*.9,l=box(q,mat(0x3f7a32),2.3,.07,.55,Math.cos(a)*1,h-.15,Math.sin(a)*1);l.rotation.y=-a;l.rotation.z=-.28}}
 if(p.t==='lamp'){rod(DARK,.09,h,0,h/2,0);box(q,new THREE.MeshBasicMaterial({color:0xfff0b0}),.5,.3,.5,0,h,0)}
 if(p.t==='door'){
  for(const s of [-1,1]){box(q,surf('brick'),.5,3.2,.6,s*1.75,1.6,0);solid(s*1.75,0,.5,.6,3.2)}
  box(q,surf('brick'),4,.4,.6,0,3.2,0);
  const leaf=new THREE.Group();q.add(leaf);box(leaf,surf('wood'),3,2.9,.18,0,1.45,0);box(leaf,STEEL,.1,.1,.34,1.1,1.3,0);
  doors.push({box:solid(0,0,3,.3,2.9),leaf,x:p.x,z:p.z,t:0,user:false,k:0});
  return;
 }
 solid(0,0,w,d,h);
}
function stepDoors(dt){
 for(const d of G.doors){
  const near=(e,r)=>e.alive&&Math.hypot(e.p.x-d.x,e.p.z-d.z)<r;
  if(G.ents.some(e=>(!e.me||G.net)&&near(e,2.6)))d.t=1.2;else d.t-=dt;
  const inside=G.ents.some(e=>e.alive&&overlap(e.p.x,e.p.z,.4,d.box,0)||e.alive&&d.k>.5&&near(e,1.2));
  const open=d.user||d.t>0||(inside&&d.k>.5);
  if(open&&d.k<.05)snd(350,.25,clamp(.3-Math.hypot(G.me.p.x-d.x,G.me.p.z-d.z)/80,0,.3));
  d.k=clamp(d.k+(open?dt:-dt)*3,0,1);d.leaf.position.x=d.k*2.85;d.box.h=d.k>.6?0:2.9;
 }
}
function useDoor(){
 if(!G||!G.me.alive)return;
 const d=G.doors.find(d=>Math.hypot(G.me.p.x-d.x,G.me.p.z-d.z)<3);if(d)d.user=!d.user;
}
const isAdmin=()=>cloud.owner||cloud.admin;
const edDefault=()=>({b:[],o:[{t:'wall',x:0,z:0,r:0},{t:'door',x:-10,z:6,r:0},{t:'crate',x:10,z:-6,r:0}],A:[20,-20],B:[-20,-20],me:[0,27],en:[0,-27]});
// проверка карты, пришедшей из хранилища
function cleanMap(c){
 const n=(v,a=-31,b=31)=>Number.isFinite(+v)?clamp(+v,a,b):0,pt=(v,d)=>Array.isArray(v)?[n(v[0]),n(v[1])]:d,D=edDefault();
 return {b:(Array.isArray(c?.b)?c.b:[]).slice(0,150).map(a=>[n(a[0]),n(a[1]),n(a[2],.5,64),n(a[3],.5,64),n(a[4],.3,8),n(a[5],0,0xffffff)]),
  o:(Array.isArray(c?.o)?c.o:[]).slice(0,200).filter(p=>Object.hasOwn(PROPS,p?.t)).map(p=>({t:p.t,x:n(p.x),z:n(p.z),r:p.r?1:0})),
  A:pt(c?.A,D.A),B:pt(c?.B,D.B),me:pt(c?.me,D.me),en:pt(c?.en,D.en)};
}
const mapData=()=>cleanMap(cloud.shared||S.custom||edDefault());
function applyCustom(){
 const c=mapData(),cl=v=>clamp(v,-30,30),around=([x,z])=>[-4,-2,0,2,4].map(d=>[cl(x+d),cl(z)]);
 const sp=[around(c.me),around(c.en),[[-28,0],[28,0],[-28,-28],[28,28],[-28,28],[28,-28]]],pts=sp.flat();
 const free=(x,z,w,d)=>!pts.some(([px,pz])=>Math.abs(px-x)<w/2+.6&&Math.abs(pz-z)<d/2+.6);
 MAPS.custom={n:'Моя карта',sky:0xbfd9f0,floor:'#b79f72',wall:0xc9a46b,half:32,sp,sites:[['A',...c.A],['Б',...c.B]],
  b:c.b.filter(a=>free(a[0],a[1],a[2],a[3])),o:c.o.filter(p=>{const [,w,d]=PROPS[p.t];return free(p.x,p.z,p.r?d:w,p.r?w:d)})};
}
let ED3=null;
function openEditor(){
 if(!isAdmin()||ED3)return;
 const el=document.createElement('div');el.id='editor';el.style.cssText='position:fixed;inset:0;z-index:15;pointer-events:none';
 const b=(t,n)=>`<button data-t="${t}" style="pointer-events:auto;padding:6px 9px">${n}</button>`;
 el.innerHTML='<div class="row" style="justify-content:center;padding:6px">'+Object.keys(PROPS).map(k=>b(k,PROPS[k][0])).join('')+b('A','Точка А')+b('B','Точка Б')+b('me','Моя база')+b('en','База врага')+b('erase','🗑 Удалить')+'</div>'+
  '<div class="row" style="position:absolute;bottom:8px;left:8px">'+b('fwd','▲')+b('back','▼')+b('left','◀')+b('right','▶')+b('up','Выше')+b('down','Ниже')+'</div>'+
  '<div class="row" style="position:absolute;bottom:8px;right:8px">'+b('rot','⟳ Повернуть (R)')+b('clear','Очистить')+b('save','✔ Сохранить')+b('close','Выйти')+'</div>';
 document.body.appendChild(el);$('lobby').classList.add('hide');
 const c=mapData();
 ED3={el,c,tool:'wall',r:0,pos:V(0,22,34),yaw:0,pitch:-.62,hold:{},ptr:null,at:null};
 edBuild();
 el.onclick=e=>{const t=e.target.dataset.t;if(!t)return;
  if(t==='close')return closeEditor();
  if(t==='save'){S.custom=JSON.parse(JSON.stringify(c));S.map='custom';if(cloud.shared)cloud.shared=S.custom;save();applyCustom();closeEditor();
   (cloud.publishMap?cloud.publishMap(S.custom):Promise.reject()).then(()=>{cloud.shared=S.custom;applyCustom();alertLobby('Карта сохранена для всех игроков')},err=>alertLobby('Карта сохранена только у вас'+(err?.message?': '+err.message:'')));return}
  if(t==='rot'){ED3.r^=1;edGhost();return}
  if(t==='clear'){c.o=[];c.b=[];edBuild();return}
  if(['fwd','back','left','right','up','down'].includes(t))return;
  ED3.tool=t;edGhost();edButtons()};
 el.onpointerdown=e=>{const t=e.target.dataset.t;if(t&&ED3)ED3.hold[t]=true};
}
function edButtons(){ED3.el.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===ED3.tool))}
function closeEditor(){if(!ED3)return;ED3.el.remove();ED3=null;$('lobby').classList.remove('hide');cam.fov=45;cam.updateProjectionMatrix();ui()}
function edBuild(){
 const c=ED3.c,sc=new THREE.Scene();sc.background=new THREE.Color(0xbfd9f0);lights(sc);
 buildMap(sc,{floor:'#b79f72',wall:0xc9a46b,half:32,b:c.b,sites:[['A',...c.A],['Б',...c.B]]});
 for(const p of c.o)makeProp(sc,[],[],p);
 for(const [k,col] of [['me',0x2f6fd0],['en',0xc0392b]]){const s=soldier(col);s.position.set(c[k][0],0,c[k][1]);sc.add(s)}
 ED3.sc=sc;edGhost();edButtons();
}
function edGhost(){
 if(ED3.ghost)ED3.sc.remove(ED3.ghost);
 const [,w,d,h]=PROPS[ED3.tool]||['',1,1,.2];
 const gh=new THREE.Mesh(new THREE.BoxGeometry(ED3.r?d:w,h,ED3.r?w:d),new THREE.MeshBasicMaterial({color:ED3.tool==='erase'?0xff3030:0x40ff80,transparent:true,opacity:.35}));
 gh.userData.h=h;ED3.ghost=gh;ED3.sc.add(gh);edMove();
}
function edMove(){if(ED3.at)ED3.ghost.position.set(ED3.at[0],ED3.ghost.userData.h/2,ED3.at[1]);ED3.ghost.visible=!!ED3.at}
// точка на земле под курсором
function edPick(e){
 const t=Math.tan(cam.fov*Math.PI/360),d=V((e.clientX/innerWidth*2-1)*t*cam.aspect,(1-e.clientY/innerHeight*2)*t,-1).normalize().applyEuler(cam.rotation);
 if(d.y>-.02)return null;const k=-cam.position.y/d.y,x=Math.round(cam.position.x+d.x*k),z=Math.round(cam.position.z+d.z*k);
 return Math.abs(x)<=31&&Math.abs(z)<=31?[x,z]:null;
}
function edPlace(){
 const {c,tool,at}=ED3;if(!at)return;const [x,z]=at;
 if(tool==='erase'){
  const hit=(px,pz,w,d)=>Math.abs(x-px)<=w/2+.3&&Math.abs(z-pz)<=d/2+.3;
  let i=c.o.map(p=>{const [,w,d]=PROPS[p.t];return hit(p.x,p.z,p.r?d:w,p.r?w:d)}).lastIndexOf(true);
  if(i>=0)c.o.splice(i,1);else{i=c.b.findIndex(a=>hit(a[0],a[1],a[2],a[3]));if(i<0)return;c.b.splice(i,1)}
 }else if(PROPS[tool]){if(c.o.length>=200)return;c.o.push({t:tool,x,z,r:ED3.r})}
 else c[tool]=[x,z];
 snd(900,.08,.2);edBuild();
}
function edFrame(dt){
 const k={...ED3.hold},s=Math.sin(ED3.yaw),co=Math.cos(ED3.yaw),f=(keys.KeyW||k.fwd?1:0)-(keys.KeyS||k.back?1:0),r=(keys.KeyD||k.right?1:0)-(keys.KeyA||k.left?1:0),u=(keys.Space||k.up?1:0)-(keys.ShiftLeft||k.down?1:0),v=18*dt;
 ED3.pos.x=clamp(ED3.pos.x+(-s*f+co*r)*v,-45,45);ED3.pos.z=clamp(ED3.pos.z+(-co*f-s*r)*v,-45,55);ED3.pos.y=clamp(ED3.pos.y+u*v,2,60);
 cam.position.copy(ED3.pos);cam.rotation.set(ED3.pitch,ED3.yaw,0);if(cam.fov!==65){cam.fov=65;cam.updateProjectionMatrix()}
 renderer.render(ED3.sc,cam);
}
$('c').addEventListener('pointerdown',e=>{if(ED3)ED3.ptr={x:e.clientX,y:e.clientY,moved:0,button:e.button}});
addEventListener('pointermove',e=>{
 if(!ED3)return;const p=ED3.ptr;
 if(p){const dx=e.clientX-p.x,dy=e.clientY-p.y;p.moved+=Math.abs(dx)+Math.abs(dy);p.x=e.clientX;p.y=e.clientY;if(p.moved>8){ED3.yaw+=dx*.004;ED3.pitch=clamp(ED3.pitch+dy*.004,-1.5,.2)}}
 if(e.target===$('c')){ED3.at=edPick(e);edMove()}
});
addEventListener('pointerup',e=>{
 if(!ED3)return;ED3.hold={};const p=ED3.ptr;ED3.ptr=null;
 if(p&&p.moved<=8&&p.button!==2){ED3.at=edPick(e);edMove();edPlace()}
});
addEventListener('keydown',e=>{if(!ED3)return;keys[e.code]=true;if(e.code==='KeyR'){ED3.r^=1;edGhost()}if(e.code==='Space')e.preventDefault()});
applyCustom();
show(S.primary);ui();requestAnimationFrame(frame);initCloud();
