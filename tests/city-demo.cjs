// Input/state regressions. This DOM/WebGL harness does not assert browser layout.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
function harness(mobile=true,width=390,height=844){
 const nodes=new Map();
 function node(tag='div'){
  const classes=new Set(),listeners=new Map(),attributes={};let id='',markup='';
  const n={tagName:tag.toUpperCase(),hidden:false,inert:false,children:[],dataset:{},textContent:'',parentNode:null,style:{setProperty(k,v){this[k]=v;}},
   get id(){return id},set id(value){id=value;nodes.set('#'+value,n)},get innerHTML(){return markup},set innerHTML(value){markup=value;for(const m of value.matchAll(/\bid="([^"]+)"/g))if(!nodes.has('#'+m[1])){const child=node();child.id=m[1];n.appendChild(child);}},
   classList:{add(...xs){xs.forEach(x=>classes.add(x))},remove(...xs){xs.forEach(x=>classes.delete(x))},contains(x){return classes.has(x)},toggle(x,on=!classes.has(x)){on?classes.add(x):classes.delete(x);return on;}},
   addEventListener(t,fn){if(!listeners.has(t))listeners.set(t,[]);listeners.get(t).push(fn)},emit(t,e={}){for(const fn of listeners.get(t)||[])fn({target:n,preventDefault(){},...e});},click(){n.emit('click')},focus(){},scrollIntoView(){},setAttribute(k,v){attributes[k]=String(v)},getAttribute(k){return attributes[k]},
   appendChild(child){if(child.parentNode)child.parentNode.children=child.parentNode.children.filter(c=>c!==child);n.children.push(child);child.parentNode=n;return child;},prepend(child){n.appendChild(child);n.children=[child,...n.children.filter(c=>c!==child)]},contains(child){return child===n||n.children.some(c=>c.contains(child))},closest(){return n},querySelectorAll(){return[]},remove(){},setPointerCapture(){},
   getBoundingClientRect(){return id==='mobileJoystick'?{left:24,top:height-164,width:112,height:112}:{left:0,top:0,width,height}},clientWidth:width,clientHeight:height,offsetWidth:330,offsetHeight:320};return n;
 }
 const document={...node(),body:node('body'),getElementById:id=>nodes.get('#'+id),hidden:false,querySelector(s){if(!nodes.has(s)){const n=node();if(s.startsWith('#'))n.id=s.slice(1);nodes.set(s,n);}return nodes.get(s)},querySelectorAll(){return[]},createElement:node};
 const gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,getUniformLocation:()=>({})},{get:(o,k)=>o[k]||(()=>({}))});document.querySelector('#glCanvas').getContext=()=>gl;
 const eventBus=node();const window={innerWidth:width,innerHeight:height,addEventListener:eventBus.addEventListener,emit:eventBus.emit,matchMedia:q=>({matches:mobile&&q.includes('pointer: coarse')})};
 const memory=new Map();const localStorage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};
 const ctx={location:{href:'https://demo.invalid/'},URL:class{static createObjectURL(){return 'blob:fixture'}},localStorage,window,document,navigator:{userAgent:mobile?'Mozilla/5.0 iPhone':'Windows NT',maxTouchPoints:mobile?5:0},console,Math,performance:{now:()=>1000},requestAnimationFrame(){},setTimeout(){},clearTimeout(){},setInterval(){},fetch:()=>new Promise(()=>{}),AbortSignal,Float32Array,Uint16Array,devicePixelRatio:3,testGame:{}};
 const expose=`Object.assign(testGame,{soundFx,mute:()=>soundEnabled=false,albumMarkup,requestPhoto,flushPhotos,pinTool,quickTools,connectedLots,enterCity,backToHome,speedNow:()=>runningSpeed,saveCity,newState,setState:x=>S=x,getState:()=>S,calc,advance,idx,build,citySnapshot,restoreCity,uniqueBuildings,renderUI,checkMilestones,perClockHour,loanTerms,sceneryGeometryKey,ensureRoadTopology,demoRead,render3D,earnPostcards,treasuryForecast,demoWrite,clockHours});})();`;
 vm.createContext(ctx);vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/\}\)\(\);\s*$/,expose),ctx);
 const g=ctx.testGame,s=g.getState();return {g,s,nodes,document,window,localStorage};
}
function start(g,s){
 s.river.fill(false);
 const place=(x,z,t)=>{const i=g.idx(x,z);g.build(i,t);assert.equal(s.grid[i]?.type,t,'build '+t+' '+x+','+z);};
 place(20,18,'road');place(16,16,'water');place(15,16,'commercial');place(19,16,'commercial');
 for(const x of [15,16,17,18,19])place(x,18,'residential');
}

function test(title,run){run();console.log('PASS',title);}
test('Early town grows on supplies and jobs, awards both commissions once and survives reload',()=>{
 const {g,s}=harness(false,1280,720);start(g,s);
 const original=Math.random;Math.random=()=>.51;
 try{for(let i=0;i<240&&s.cityLevel===1;i++){s.clock+=g.clockHours(.25);g.advance(.25);}}
 finally{Math.random=original;}
 assert.equal(s.cityLevel,2);assert.deepEqual([...s.postcards],['keys','market']);
 assert(s.money>0);const snapshot=g.citySnapshot();
 g.restoreCity(JSON.parse(JSON.stringify(snapshot)));g.earnPostcards();
 assert.equal(g.getState().money,s.money);assert.equal(g.getState().postcards.length,2);
 delete snapshot.postcards;g.restoreCity(snapshot);assert.equal(g.getState().postcards.length,0);
});
test('Album requires simultaneous goals and skips debug and insolvency',()=>{
 const {g,s}=harness(false);Object.assign(s,{pop:20,employed:9,money:300});
 g.earnPostcards();assert.equal(s.postcards.length,0);
 s.employed=10;s.debug=true;g.earnPostcards();assert.equal(s.postcards.length,0);
 s.debug=false;s.money=-1;g.earnPostcards();assert.equal(s.postcards.length,0);
 s.money=0;g.earnPostcards();assert.equal(s.money,450);assert.equal(s.postcards[0],'keys');
 Object.assign(s,{cityLevel:8,pop:35000,happiness:90,employed:20000,balance:1500,goodsDelivered:120,education:95,researchCap:5,avgTraffic:30.1,pollution:20});
 g.earnPostcards();assert.equal(s.postcards.length,7);
 s.avgTraffic=30;g.earnPostcards();assert.equal(s.postcards.length,8);
});
test('Cash projection uses the visible clock and limits repayments to the outstanding debt',()=>{
 const {g,s}=harness(false);start(g,s);
 for(const h of g.uniqueBuildings())if(h.type==='residential')h.occ=16;
 s.loan={...g.loanTerms(2000,3),remaining:.22};g.calc();
 const {commerce,industrialIncome,taxIncome,upkeep}=s.budget;
 assert(Math.abs(commerce+industrialIncome+taxIncome-upkeep-s.debtService-s.balance)<1e-8);
 assert(Math.abs(g.treasuryForecast()-s.money-24*g.perClockHour(s.operatingBalance)+.22)<1e-7);
 g.advance(1);assert.equal(s.loan,null);assert.equal(s.balance,s.operatingBalance);
});
test('A week is seven calendar days even with a faster economic clock',()=>{
 const {g,s}=harness(false);s.day=600;s.clock=8+167.99;g.checkMilestones();assert.equal(s.milestones.length,0);
 s.clock=8+168;g.checkMilestones();assert.deepEqual([...s.milestones],['week']);
 const money=s.money;g.checkMilestones();assert.equal(s.money,money);
});
test('Exports earn less on excess output without changing deliveries',()=>{
 const {g}=harness(false),s=g.newState(false);g.setState(s);
 s.landUnlocked.fill(true);s.river.fill(false);s.money=1000000;s.cityLevel=8;s.manualRotation=0;
 function add(x,z,type,level=1,occ=0){
  const i=g.idx(x,z);g.build(i,type);const b=s.grid[i];assert.equal(b?.type,type);b.level=level;b.occ=occ;return b;
 }
 for(let x=4;x<19;x++)add(x,8,'road');
 add(4,9,'residential',8,600);add(6,9,'water',5);add(7,9,'water',5);add(8,9,'coal',5);
 const a=add(11,9,'heavy_industry'),b=add(14,9,'heavy_industry');g.calc();
 assert.equal(a.goodsOutput,34);assert.equal(b.goodsOutput,34);assert.equal(a.salesFactor,.825);
 const baseline=a.currentIncome;add(17,9,'commercial');g.calc();
 assert(a.currentIncome>baseline);assert.equal(s.goodsDelivered,s.goodsUse);
 assert.equal(a.salesFactor,b.salesFactor);
});
test('Editing terrain and upgrading roads invalidate caches, while time alone does not',()=>{
 const {g,s}=harness(false),buildings=g.uniqueBuildings();
 const key=g.sceneryGeometryKey(buildings),net=g.ensureRoadTopology();s.clock+=.5;
 assert.equal(g.sceneryGeometryKey(buildings),key);assert.equal(g.ensureRoadTopology(),net);
 s.landUnlocked[0]=!s.landUnlocked[0];assert.notEqual(g.sceneryGeometryKey(buildings),key);
 s.grid[s.civicRoad].level++;assert.notStrictEqual(g.ensureRoadTopology(),net);
});
for(const mobile of [false,true])test('Open accounts and eight prints, then return to the plan · '+(mobile?'mobile':'desktop'),()=>{
 const {g,nodes,document}=harness(mobile,844,390);g.renderUI();
 document.emit('click',{target:nodes.get('#budgetShortcut')});
 nodes.get('#budgetShortcut').click();if(mobile)assert.equal(nodes.get('#dataDrawer').inert,false);
 assert(nodes.get('#planBody').innerHTML.includes('Mantenimiento'));
 nodes.get('#albumShortcut').click();assert(nodes.get('#planBody').innerHTML.includes('Las primeras llaves'));
 assert.equal((nodes.get('#planBody').innerHTML.match(/<article/g)||[]).length,8);
 nodes.get('#tabPlan').click();assert(nodes.get('#planBody').innerHTML.includes('PRÓXIMA META'));
 if(mobile){nodes.get('#mobileClose-dataDrawer').click();assert.equal(nodes.get('#dataDrawer').inert,true);}
 g.render3D();
});
test('A failed browser storage write keeps the session copy and can be retried',()=>{
 const {g,s,localStorage}=harness(false);const write=localStorage.setItem;
 const saved={version:1,state:g.citySnapshot()};g.demoWrite(saved);
 localStorage.setItem=()=>{throw Error('quota')};s.money=9000;
 const newer={version:2,state:g.citySnapshot()};g.demoWrite(newer);assert.equal(g.demoRead().state.money,9000);
 localStorage.setItem=write;g.demoWrite(newer);assert.equal(g.demoRead().version,2);
});

test('Reject a stale write after another tab has saved',()=>{
 const {g,s}=harness(false);
 const saved={version:1,state:g.citySnapshot()};g.demoWrite(saved);
 s.money=20;assert.throws(()=>g.demoWrite({version:1,state:g.citySnapshot()}),/Otra pestaña/);
 assert.equal(g.demoRead().state.money,15000);
});

test('The harbour is drawn and connected plots update after building',()=>{
 const {g,s,nodes}=harness(false,1280,720);
 assert.match(nodes.get('#harbour').innerHTML,/bayTrain/);
 assert.equal(nodes.get('#bayStart').textContent,'Fundar mi ciudad');
 s.river.fill(false);s.tool='residential';g.render3D();
 const lots=g.connectedLots();assert(lots.length>0);assert.strictEqual(g.connectedLots(),lots);
 const cell=lots[0].c;g.build(cell,'residential');g.render3D();
 assert.equal(s.grid[cell].type,'residential');assert(!g.connectedLots().some(p=>p.c===cell));
});
for(const mobile of [false,true])test('Separate service metrics from the album and budget · '+(mobile?'mobile':'desktop'),()=>{
 const {nodes}=harness(mobile,1024,600);
 nodes.get('#budgetShortcut').click();
 assert(nodes.get('#servicePane').hidden);assert(!nodes.get('#financePane').hidden);
 assert.match(nodes.get('#planBody').innerHTML,/ledgerBar/);
 assert(!nodes.get('#planBody').innerHTML.includes('NaN'));
 nodes.get('#tabServicios').click();
 assert(!nodes.get('#servicePane').hidden);assert(nodes.get('#planBody').hidden);
 nodes.get('#tabÁlbum').click();
 assert(nodes.get('#servicePane').hidden&&nodes.get('#financePane').hidden);
 nodes.get('#titleLevel').click();assert(!nodes.get('#nextGoals').hidden);
});
for(const mobile of [false,true])test('Pin, swap, build and restore slots · '+(mobile?'mobile':'desktop'),()=>{
 const {g,s,nodes}=harness(mobile,1280,720);
 g.pinTool('coal');assert.equal(g.quickTools()[0],'road');
 s.cityLevel=4;g.pinTool('coal');assert.equal(g.quickTools()[0],'coal');
 g.pinTool('water');assert.equal(g.quickTools()[3],'coal');assert.equal(g.quickTools()[0],'water');
 nodes.get('#quick-water').click();assert.equal(s.tool,'water');
 const snapshot=g.citySnapshot();g.restoreCity(snapshot);assert.equal(g.quickTools()[3],'coal');
 snapshot.quickTools.fill('coal');g.restoreCity(snapshot);assert.equal(g.quickTools()[0],'road');
});
test('Capture a clean map once per frame, retain references and offer photos for older saves',()=>{
 const {g,s,nodes,document}=harness(false,1280,720);
 let draws=0,frames=0;
 const source=nodes.get('#glCanvas');source.width=1920;source.height=1080;
 const create=document.createElement;
 document.createElement=tag=>tag==='canvas'?{
  getContext:()=>({drawImage:(img,x,y,w,h)=>{draws++;assert.strictEqual(img,source);assert.equal(w,1280);assert.equal(h,720);}}),
  toBlob:(done,codec)=>{assert.equal(codec,'image/jpeg');frames++;done({});}
 }:create(tag);
 s.pop=19;s.employed=10;g.earnPostcards();assert.equal(draws,0);
 g.flushPhotos();g.flushPhotos();assert.equal(draws,1);assert.equal(frames,1);
 const snapshot=g.citySnapshot();assert.equal(snapshot.photos.keys.pop,19);assert.equal(snapshot.photos.keys.manual,false);
 assert(!JSON.stringify(snapshot).includes('blob:'));
 g.restoreCity(snapshot);assert.match(g.albumMarkup(),/data-zoom="keys"/);
 delete snapshot.photos;g.restoreCity(snapshot);assert.match(g.albumMarkup(),/data-shoot="keys"/);
 g.requestPhoto([{id:'keys'}],true);g.flushPhotos();assert.equal(g.citySnapshot().photos.keys.manual,true);
 g.requestPhoto([{id:'keys'}]);g.setState(g.newState());g.flushPhotos();assert.equal(draws,2);
});
test('Construction sounds schedule on the audio bus and respect mute',()=>{
 const {g,window}=harness(false);let hits=0;
 const param={value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}};
 const node=()=>({gain:param,frequency:param,connect(o){return o;},start(){hits++},stop(){}});
 window.AudioContext=class {constructor(){this.sampleRate=24000;this.currentTime=1;}createGain(){return node();}createOscillator(){return node();}createBufferSource(){return node();}createBiquadFilter(){return node();}createBuffer(k,n){return {getChannelData:()=>new Float32Array(n)};}};
 g.soundFx('page');g.soundFx('shutter');g.soundFx('postcard');assert(hits>=10);
 const before=hits;g.mute();g.soundFx('postcard');assert.equal(hits,before);
});
;(async()=>{
for (const mobile of [false,true]){
 const {g,s,nodes,localStorage,window}=harness(mobile,mobile?390:1440,mobile?844:900);
 s.cityName='Mi partida';s.money=11377;
 g.demoWrite({version:1,state:g.citySnapshot()});
 const original=localStorage.getItem('dgcity-demo-city');
 await g.enterCity(true);
 const town=g.getState();
 assert.equal(town.cityName,'Ribera');assert.equal(town.cityLevel,4);assert(town.pop>750);
 assert(town.waterCap>town.waterUse&&town.powerCap>town.powerUse&&town.balance>0);
 if(mobile){
  assert.equal(g.speedNow(),0);
  window.innerWidth=844;window.innerHeight=390;window.emit('resize');
 }
 assert.equal(g.speedNow(),1);
 assert.match(nodes.get('#assignment').innerHTML,/Ciudad de ideas/);
 town.money=31111;
 await g.saveCity();await g.backToHome();
 assert.equal(localStorage.getItem('dgcity-demo-city'),original);
 await g.enterCity(false);assert.equal(g.getState().cityName,'Mi partida');assert.equal(g.getState().money,11377);
 await g.backToHome();await g.enterCity(true);assert.equal(g.getState().money,31111);
 if(!mobile){
  nodes.get('#quick-residential').click();assert.equal(g.getState().tool,'residential');
  nodes.get('#quick-residential').click();assert.equal(g.getState().tool,'inspect');
 }
 console.log('PASS Ribera stays isolated from the saved game',mobile?'mobile':'desktop');
}
})().catch(error=>{console.error(error);process.exitCode=1;});
