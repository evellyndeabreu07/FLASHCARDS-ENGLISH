export const el=id=>document.getElementById(id);
export async function api(code,events){
  const options={headers:{Authorization:'Bearer '+encodeURIComponent(code)},cache:'no-store'};
  if(events){options.method='POST';options.body=JSON.stringify(events)}
  const response=await fetch('/.netlify/functions/training',options);
  if(!response.ok){
    const body=await response.json().catch(()=>({}));
    throw new Error(body.error||'Falha na conexão com o painel.');
  }
  return response.json();
}
export function shuffled(items){
  const copy=items.slice();
  for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
  return copy;
}
