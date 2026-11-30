import {api,el} from './common.js';
let password='',request=0;
function duration(ms){const s=Math.floor(ms/1000);return Math.floor(s/60)+' min '+s%60+' s'}
function percent(c,n){return n?(100*c/n).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%':'—'}
async function refresh(candidate){
  const ticket=++request;
  try{
    const data=await api(candidate);
    if(ticket!==request)return;
    password=candidate;el('password').value='';el('login').hidden=true;el('dashboard').hidden=false;
    document.querySelector('tbody').replaceChildren(...data.map(row=>{
      const tr=document.createElement('tr');
      for(const value of ['AV'+row.av+' · '+row.topic,duration(row.ms),row.correct,row.attempts,percent(row.correct,row.attempts)]){
        const td=tr.insertCell();td.textContent=value;
      }
      return tr;
    }));
    const sum=field=>data.reduce((n,r)=>n+r[field],0);
    el('total').textContent=duration(sum('ms'))+' de prática · '+sum('correct')+' acertos em '+sum('attempts')+' tentativas';
    el('status').textContent='Atualizado às '+new Date().toLocaleTimeString('pt-BR')+'.';
  }catch(e){if(ticket===request)el('status').textContent=e.message}
}
el('login').onsubmit=e=>{e.preventDefault();refresh(el('password').value)};
el('refresh').onclick=()=>refresh(password);
el('logout').onclick=()=>location.reload();
setInterval(()=>{if(password&&!document.hidden)refresh(password)},30000);
