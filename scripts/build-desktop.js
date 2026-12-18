'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process');
const root=path.join(__dirname,'..'),version=require('../package.json').version;
const toolchain=process.env.AETHERION_BUILD_TOOLS;
if(!toolchain)throw new Error('Defina AETHERION_BUILD_TOOLS com o caminho da instalação de esbuild e postject.');
const target=process.argv[2]||'win-x64',source=process.argv[3]||process.execPath;
if(!['win-x64','linux-x64'].includes(target))throw new Error('Destino desconhecido.');
const out=path.join(root,'dist');fs.mkdirSync(out,{recursive:true});
const work=fs.mkdtempSync(path.join(os.tmpdir(),'aeth-sea-'));
const exe=path.join(out,'Aetherion-Online-'+version+'-'+target+(target.startsWith('win')?'.exe':''));
function run(cmd,args){const r=cp.spawnSync(cmd,args,{stdio:'inherit',cwd:root});if(r.status!==0)throw new Error('Comando falhou: '+cmd+' '+args.join(' '));}
try{
 const bundled=path.join(work,'launcher.cjs'),blob=path.join(work,'sea.blob'),config=path.join(work,'sea.json');
 // Use same Node release for the SEA blob and the target executable; no machine-dependent code cache.
 const esbuild=require(path.join(toolchain,'node_modules','esbuild'));esbuild.buildSync({entryPoints:[path.join(root,'desktop','launcher.js')],outfile:bundled,bundle:true,platform:'node',format:'cjs',target:'node24',external:['bufferutil','utf-8-validate'],legalComments:'inline'});
 const assets={'index.html':path.join(root,'public','index.html'),'rpg.js':path.join(root,'public','rpg.js'),'weapons.js':path.join(root,'public','weapons.js'),'city.js':path.join(root,'public','city.js'),'world.js':path.join(root,'public','world.js'),'three.min.js':path.join(root,'node_modules','three','build','three.min.js'),'gltf-loader.js':path.join(root,'node_modules','three','examples','js','loaders','GLTFLoader.js')};
 for(const name of ['city-houses','city-houses-lod','forest-elf','ghoul','wendigo','orc-weapons','medieval-kit','adventurer','pure3d-house','living-props','living-people','living-outfits','avatar-outfits','twin-weapon-models','beast-boar','beast-slime','beast-forest','beast-sentinel','beast-centipede','beast-centaur','beast-noxariel','beast-dragon']){const f=path.join(root,'public','assets',name+'.glb');if(fs.existsSync(f))assets[name+'.glb']=f;}
 for(const n of ['media-manifest.js','polish.js','polish.css','living-world.js','performance.js','cloud-client.js','creatures.js','gait.js','atmosphere.js'])assets[n]=path.join(root,'public',n);
 for(const n of require('../public/media-manifest')){const f=path.join(root,'public','assets','media',n);if(fs.existsSync(f))assets['media/'+n]=f;}
 for(const n of fs.readdirSync(path.join(root,'public','bestiary'))){if(n.endsWith('.webp'))assets['bestiary/'+n]=path.join(root,'public','bestiary',n);}
 const motion=path.join(root,'public','assets','motion.json');if(fs.existsSync(motion))assets['motion.json']=motion;
 fs.writeFileSync(config,JSON.stringify({main:bundled,output:blob,disableExperimentalSEAWarning:true,useSnapshot:false,useCodeCache:false,assets}));
 run(process.execPath,['--experimental-sea-config',config]);
 const bin=fs.readFileSync(source);
 if(target==='win-x64'){
   if(bin.toString('ascii',0,2)!=='MZ')throw new Error('Runtime não é um PE Windows.');
   const pe=bin.readUInt32LE(0x3c);if(bin.readUInt16LE(pe+4)!==0x8664||bin.readUInt16LE(pe+24)!==0x20b)throw new Error('Runtime não é Windows x64.');
   // A assinatura original do Node não pode permanecer após modificar o PE.
   // Removemos o diretório de certificados antes da injeção; o resultado precisa de assinatura própria se distribuído publicamente.
   const certificate=pe+24+112+4*8;bin.writeUInt32LE(0,certificate);bin.writeUInt32LE(0,certificate+4);
 }
 fs.writeFileSync(exe,bin,{mode:0o755});
 const cli=path.join(toolchain,'node_modules','postject','dist','cli.js');
 run(process.execPath,[cli,exe,'NODE_SEA_BLOB',blob,'--sentinel-fuse','NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2']);
 console.log('Executável criado:',exe);
}finally{fs.rmSync(work,{recursive:true,force:true})}
