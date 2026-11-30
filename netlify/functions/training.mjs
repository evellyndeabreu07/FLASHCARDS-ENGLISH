import {getStore} from '@netlify/blobs';
import {createHash,timingSafeEqual} from 'node:crypto';
import cards from '../../public/cards.json' with {type:'json'};

const byId=new Map(cards.map(c=>[c.id,c]));
const hash=value=>createHash('sha256').update(value).digest();
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});

export default async function handler(req){
  const report=req.method==='GET';
  if(!report && req.method!=='POST') return json({},405);
  const teacher=process.env.TEACHER_PASSWORD, student=process.env.STUDENT_CODE;
  if(!teacher||!student||teacher===student) return json({error:'Configure duas senhas diferentes na Netlify e publique novamente.'},503);
  const key=req.headers.get('Authorization')||'';
  if(!timingSafeEqual(hash(key),hash('Bearer '+encodeURIComponent(report?teacher:student)))) return json({error:'Código de acesso incorreto.'},401);
  const store=getStore({name:'english-training-v1',consistency:'strong'});
  if(report){
    const totals=new Map(cards.map(c=>[c.topic,{topic:c.topic,av:c.av,ms:0,attempts:0,correct:0}]));
    for await(const page of store.list({paginate:true})){
      // Each key is immutable and encodes one validated time increment or answer.
      for(const {key} of page.blobs){
        const [id,kind,value]=key.split('/');
        const card=byId.get(id); if(!card)continue;
        const t=totals.get(card.topic);
        if(kind==='time') t.ms+=Number(value);
        if(kind==='answer'){t.attempts++;if(value==='0')t.correct++}
      }
    }
    return json([...totals.values()]);
  }
  let events; try{events=await req.json()}catch{return json({},400)}
  if(!Array.isArray(events)||events.length>30)return json({},400);
  for(const e of events){
    if(!e||!byId.has(e.card)||!/^[-a-f0-9]{36}$/.test(e.id)||!Number.isInteger(e.value))return json({},400);
    if(e.kind==='time' ? e.value<1||e.value>60000 : e.kind!=='answer'||e.value<0||e.value>3)return json({},400);
  }
  await Promise.all(events.map(e=>store.set([e.card,e.kind,e.value,e.id].join('/'),'1')));
  return json({saved:events.length});
}
