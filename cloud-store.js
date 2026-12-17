'use strict';
const {randomUUID}=require('node:crypto');
const UUID=/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
class SaveConflict extends Error { constructor(){super('Outra instância alterou o save. Execute apenas um servidor cloud.');this.name='SaveConflict';} }
function cloudStore(env=process.env,request=fetch){
 const url=env.SUPABASE_URL, key=env.SUPABASE_SECRET_KEY;
 if(!url&&!key&&!env.RENDER)return null;
 if(!url||!key||!/^sb_secret_\S+$/.test(key))throw Error('Cloud exige SUPABASE_URL e SUPABASE_SECRET_KEY (chave sb_secret_).');
 const origin=new URL(url);
 if(origin.protocol!=='https:'||!origin.hostname.endsWith('.supabase.co')||origin.username||origin.password||origin.port||origin.pathname!=='/'||origin.search||origin.hash)throw Error('SUPABASE_URL inválida; use o URL HTTPS do projeto.');
 const endpoint=origin.origin+'/rest/v1/aetherion_save';
 let revision, pending;
 async function api(query,options={}){
  let res;try{res=await request(endpoint+query,{...options,headers:{apikey:key,'Content-Type':'application/json',...options.headers},signal:AbortSignal.timeout(6000),redirect:'error'});}catch{throw Error('Não foi possível acessar o Supabase.');}
  if(!res.ok)throw Error('Supabase HTTP '+res.status+' (verifique chave, tabela e disponibilidade).');
  try{return await res.json();}catch{throw Error('Resposta inválida do Supabase.');}
 }
 async function read(){
  const rows=await api('?id=eq.1&select=payload,revision');const row=Array.isArray(rows)&&rows.length===1&&rows[0];
  if(!row||!UUID.test(row.revision)||!row.payload||Array.isArray(row.payload)||typeof row.payload!=='object')throw Error('Save cloud ausente ou inválido; não será sobrescrito.');return row;
 }
 async function load(){const row=await read();revision=row.revision;return row.payload;}
 async function commit(){
  const {before,after,payload,updated_at}=pending;
  // Compare-and-swap protects saves against a second server. The unique revision
  // also identifies a commit whose response was lost, making retries idempotent.
  const rows=await api('?id=eq.1&revision=eq.'+before+'&select=revision',{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({payload,revision:after,updated_at})});
  if(!Array.isArray(rows))throw Error('Resposta de save inválida.');
  if(rows.length!==1||rows[0].revision!==after){const row=await read();if(row.revision!==after)throw new SaveConflict();}
  revision=after;pending=null;
 }
 async function write(payload){
  if(!revision)throw Error('Save cloud ainda não carregado.');
  if(pending)await commit();
  pending={before:revision,after:randomUUID(),payload,updated_at:new Date().toISOString()};await commit();
 }
 return {load,write};
}
module.exports={cloudStore,SaveConflict};
