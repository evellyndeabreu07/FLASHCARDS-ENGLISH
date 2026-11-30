import {api,el,shuffled} from './common.js';
const prefix='english.cards.event.';
let cards=[],queue=[],errors=[],index=0,correct=0,answered=false,paused=false;
let code='',busy=false,clock=null,lastActivity=0,ms=0;
const card=()=>queue[index];
function pendingKeys(){return Object.keys(localStorage).filter(k=>k.startsWith(prefix))}
function record(kind,value){
  const id=crypto.randomUUID();
  localStorage.setItem(prefix+id,JSON.stringify({id,kind,value,card:card().id}));
}
async function sync(){
  if(!code||busy)return;
  busy=true;
  try{
    let keys;
    while((keys=pendingKeys().slice(0,30)).length){
      await api(code,keys.map(k=>JSON.parse(localStorage.getItem(k))).filter(Boolean));
      keys.forEach(k=>localStorage.removeItem(k));
    }
    el('status').textContent='Resultados sincronizados.';
  }catch{el('status').textContent='Sincronização pendente. Os registros ficam neste navegador para reenvio.'}
  finally{busy=false}
}
function tick(){
  const now=performance.now();
  if(clock!==null)ms+=Math.max(0,Math.min(now,lastActivity+60000)-clock);
  clock=card()&&!paused&&!document.hidden&&document.hasFocus()?now:null;
}
function activity(){tick();lastActivity=performance.now()}
function checkpoint(){
  tick();
  if(card()&&ms>=1){record('time',Math.round(ms));ms=0}
}
for(const event of ['pointerdown','keydown','scroll','touchstart'])document.addEventListener(event,activity,{passive:true});
document.addEventListener('visibilitychange',()=>{checkpoint();if(!document.hidden)activity();sync()});
window.addEventListener('blur',()=>{checkpoint();clock=null;sync()});
window.addEventListener('focus',activity);
window.addEventListener('pagehide',()=>{checkpoint();clock=null});
window.addEventListener('online',sync);
setInterval(()=>{checkpoint();sync()},15000);
function topics(){
  const names=[...new Set(cards.filter(c=>c.av==el('av').value).map(c=>c.topic))];
  el('topic').replaceChildren(new Option('Todos os temas',''),...names.map(n=>new Option(n,n)));
}
function render(){
  const c=card();
  el('practice').hidden=!c;el('summary').hidden=!!c;
  if(!c){
    el('score').textContent='Você acertou '+correct+' de '+queue.length+' cartões.';
    el('retry').hidden=!errors.length;return;
  }
  for(const node of ["question","choices","feedback"])el(node).hidden=false;
  el('position').textContent='Cartão '+(index+1)+' de '+queue.length;
  el('tag').textContent=c.topic;el('question').textContent=c.question;
  el('feedback').textContent='';el('next').hidden=true;el('pause').hidden=false;el('pause').textContent='Pausar';
  el('choices').replaceChildren(...shuffled([0,1,2,3]).map(i=>{
    const button=document.createElement('button');button.textContent=c.choices[i];button.dataset.index=i;
    button.onclick=()=>choose(i);return button;
  }));
  activity();
}
function choose(i){
  if(answered||paused)return;
  checkpoint();record('answer',i);answered=true;
  if(i===0)correct++;else errors.push(card());
  for(const b of el('choices').children){
    b.disabled=true;
    if(+b.dataset.index===0)b.className='correct';
    else if(+b.dataset.index===i)b.className='wrong';
  }
  el('feedback').textContent=(i===0?'Acertou! ':'Resposta correta: '+card().choices[0]+'. ')+card().explanation;
  el('next').textContent=index===queue.length-1?'Ver resultado':'Próximo cartão';
  el('next').hidden=false;sync();
}
function start(items){
  checkpoint();queue=shuffled(items);index=correct=0;errors=[];answered=paused=false;ms=0;clock=null;
  render();sync();
}
el('login').onsubmit=async event=>{
  event.preventDefault();
  try{
    const candidate=el('code').value;
    await api(candidate,[]);const response=await fetch('cards.json');cards=await response.json();
    code=candidate;el('code').value='';el('login').hidden=true;el('controls').hidden=false;topics();sync();
  }catch(e){el('status').textContent=e.message}
};
el('av').onchange=topics;
el('start').onclick=()=>start(cards.filter(c=>c.av==el('av').value&&(!el('topic').value||el('topic').value===c.topic)));
el('retry').onclick=()=>start(errors);
el('next').onclick=()=>{checkpoint();clock=null;index++;answered=paused=false;render();sync()};
el('pause').onclick=()=>{
  checkpoint();paused=!paused;clock=null;
  for(const node of ['question','choices','feedback'])el(node).hidden=paused;
  el('next').hidden=paused||!answered;el('pause').textContent=paused?'Continuar':'Pausar';
  if(!paused)activity();sync();
};
