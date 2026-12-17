'use strict';
// Empacotado com Node SEA: a aplicação inclui runtime, cliente, servidor e dependências.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn,spawnSync}=require('node:child_process'),crypto=require('node:crypto');
const version=require('../package.json').version;
const args=process.argv.slice(2);
if(args.includes('--version')){console.log('Aetherion Online '+version);process.exit(0)}
const onlyServer=args.includes('--server-only'), internet=args.includes('--internet');
const idx=args.indexOf('--port'),port=Number(idx>=0?args[idx+1]:process.env.PORT||3000);
if(!Number.isInteger(port)||port<1024||port>65535){console.error('Porta inválida. Use --port 3000.');process.exit(1)}
const base=process.platform==='win32'?(process.env.LOCALAPPDATA||os.homedir()):path.join(os.homedir(),'.local','share');
const home=path.join(base,'AetherionOnline');
process.env.DATA_FILE=process.env.DATA_FILE||path.join(home,'data','chars.json');
const lockPath=process.env.DATA_FILE+'.lock';
let locked=false;
function unlock(){if(!locked)return;try{if(fs.readFileSync(lockPath,'utf8')===String(process.pid))fs.unlinkSync(lockPath)}catch{}locked=false}
function acquire(){
 fs.mkdirSync(path.dirname(process.env.DATA_FILE),{recursive:true});
 for(let attempt=0;attempt<2;attempt++)try{fs.writeFileSync(lockPath,String(process.pid),{flag:'wx',mode:0o600});locked=true;process.on('exit',unlock);return;}catch(e){
  if(e.code!=='EEXIST')throw e;
  let pid;try{pid=Number(fs.readFileSync(lockPath,'utf8'))}catch{}
  if(!Number.isInteger(pid)||pid<1)throw new Error('Arquivo de trava inválido: '+lockPath);
  try{process.kill(pid,0);throw new Error('O jogo já está aberto. Use a janela do servidor existente.')}catch(err){if(err.code!=='ESRCH')throw err;fs.unlinkSync(lockPath)}
 }
 throw new Error('Não foi possível proteger o arquivo de progresso.');
}
let appChild=null,tunnelChild=null;
function startTunnel(url){
 process.env.AETHERION_TUNNEL_STATUS='starting';
 // Optional: host installs cloudflared separately, and chooses the internet launcher.
 const localExe=path.join(path.dirname(process.execPath),'cloudflared.exe');
 const bin=process.platform==='win32'&&fs.existsSync(localExe)?localExe:'cloudflared';
 try{
  const child=spawn(bin,['tunnel','--no-autoupdate','--url',url],{stdio:['ignore','pipe','pipe'],windowsHide:true});tunnelChild=child;
  let tail='',announced=false;
  const consume=b=>{tail=(tail+b.toString()).slice(-6000);const match=tail.match(/https:\/\/[a-z0-9]+(?:-[a-z0-9]+)+\.trycloudflare\.com\b/i);
   if(match&&!announced){announced=true;process.env.AETHERION_INVITE_URL=match[0];process.env.AETHERION_TUNNEL_STATUS='ready';console.log('Link de internet: '+match[0]+' (compartilhe pelo menu do jogo).');}
  };
  child.stdout.on('data',consume);child.stderr.on('data',consume);
  child.on('error',()=>{process.env.AETHERION_TUNNEL_STATUS='missing';console.log('Cloudflared não encontrado. Instale a versão oficial ou coloque cloudflared.exe ao lado do jogo. O jogo local continua disponível.');});
  child.on('exit',()=>{delete process.env.AETHERION_INVITE_URL;process.env.AETHERION_TUNNEL_STATUS='closed';console.log('Túnel encerrado. O mundo local continua ativo.');});
  const timeout=setTimeout(()=>{if(!announced&&process.env.AETHERION_TUNNEL_STATUS==='starting'){process.env.AETHERION_TUNNEL_STATUS='waiting';console.log('Túnel ainda não disponível; verifique a internet / configuração Cloudflare.');}},35000);timeout.unref();
 }catch{process.env.AETHERION_TUNNEL_STATUS='missing';}
}

function openApp(url){
 if(process.platform==='win32'){
  const roots=[process.env['ProgramFiles(x86)'],process.env.ProgramFiles,process.env.LOCALAPPDATA].filter(Boolean);
  const paths=roots.flatMap(r=>[path.join(r,'Microsoft','Edge','Application','msedge.exe'),path.join(r,'Google','Chrome','Application','chrome.exe')]);
  const browser=paths.find(x=>fs.existsSync(x));
  if(browser){const c=spawn(browser,['--app='+url,'--user-data-dir='+path.join(home,'browser')],{detached:true,stdio:'ignore',windowsHide:true});appChild=c;c.on('error',()=>console.log('Abra manualmente: '+url));c.unref();return}
  const c=spawn(process.env.ComSpec||'cmd.exe',['/d','/c','start','',url],{detached:true,stdio:'ignore',windowsHide:true});c.on('error',()=>console.log('Abra manualmente: '+url));c.unref();return;
 }
 const opener=process.platform==='darwin'?'open':'xdg-open';
 const c=spawn(opener,[url],{detached:true,stdio:'ignore'});c.on('error',()=>console.log('Abra manualmente: '+url));c.unref();
}
(async()=>{
 try{
  acquire();
  if(!onlyServer)process.env.AETHERION_EXIT_TOKEN=crypto.randomBytes(24).toString('hex');else delete process.env.AETHERION_EXIT_TOKEN;
  const {startServer,stopServer}=require('../server.js');
  await startServer(port);
  const url='http://127.0.0.1:'+port;
  console.log('\n=== AETHERION ONLINE '+version+' ===');
  console.log('Jogo neste PC: '+url);
  try{for(const list of Object.values(os.networkInterfaces()))for(const n of list||[])if(n.family==='IPv4'&&!n.internal)console.log('Amigos na mesma rede/VPN: http://'+n.address+':'+port);}catch{console.log('Endereços de rede não disponíveis. Consulte o IP local para jogar em LAN.')}
  console.log('Saves: '+process.env.DATA_FILE);
  if(internet){console.log('Modo internet solicitado: o túnel disponibiliza somente o servidor do jogo. Use um código de mundo aleatório e senha exclusiva.');startTunnel(url);} 
  process.on('exit',()=>{try{tunnelChild?.kill()}catch{}});
  console.log('Mantenha esta janela aberta enquanto estiver jogando. Use Salvar e sair no jogo, Enter ou Ctrl+C para salvar e encerrar.');
  let stopping=false;const stop=()=>{if(stopping)return;stopping=true;console.log('Salvando personagens...');stopServer()};
  process.on('SIGINT',stop);process.on('SIGTERM',stop);if(process.platform==='win32')process.on('SIGBREAK',stop);
  process.on('exit',()=>{if(process.platform==='win32'&&appChild?.pid&&appChild.exitCode===null)try{spawnSync('taskkill.exe',['/PID',String(appChild.pid),'/T','/F'],{stdio:'ignore',windowsHide:true,timeout:3000});}catch{}});
  if(process.stdin.isTTY){process.stdin.resume();process.stdin.once('data',stop);}
  if(!onlyServer)openApp(url+'/?'+(internet||args.includes('--local')?'local=1':'cloud=1')+'#exit='+process.env.AETHERION_EXIT_TOKEN);
 }catch(e){console.error('\nNão foi possível iniciar: '+e.message);if(process.stdin.isTTY&&!onlyServer){console.log('Pressione Enter para sair.');process.stdin.resume();process.stdin.once('data',()=>process.exit(1))}else process.exit(1)}
})();
