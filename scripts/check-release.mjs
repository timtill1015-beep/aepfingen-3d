#!/usr/bin/env node
import {readFile,realpath} from 'node:fs/promises';
import {resolve,relative,isAbsolute} from 'node:path';
import {createHash} from 'node:crypto';
const hash=b=>createHash('sha256').update(b).digest('hex');
const origin='https://release-check.invalid';
const prefix='/pages-probe/';
const localBase=new URL(prefix,origin);
const required=['index.html','viewer.js','data/village.json','vendor/LICENSE-Three.txt'];
try {
  const [directory,option,url,...rest]=process.argv.slice(2);
  if(!directory||rest.length||(option!==undefined&&(option!=='--url'||!url)))
    throw Error('Usage: node check-aepfingen-release38.mjs PROJECT_ROOT [--url https://HOST/PROJECT/]');
  const root=await realpath(directory), files=new Map(), seen=new Set(), pending=[];
  function add(raw,from='index.html',force=false){
    if(!raw||raw.startsWith('#'))return;
    if(/^([a-z][a-z\d+.-]*:|\/\/)/i.test(raw)){
      if(force)throw Error(from+': expected local asset '+raw);
      return;
    }
    const u=new URL(raw,new URL(from,localBase));
    if(u.origin!==origin||!u.pathname.startsWith(prefix)||raw.includes('\\'))
      throw Error(from+': reference escapes project directory: '+raw);
    const path=decodeURIComponent(u.pathname.slice(prefix.length));
    if(!path||path.split('/').some(s=>!s||s==='.'||s==='..')||path.includes('\\')||path.includes('\0'))
      throw Error(from+': invalid local asset path '+raw);
    if(!seen.has(path)){seen.add(path);pending.push([path,from]);}
  }
  for(const file of required)add(file);
  while(pending.length){
    const [path,from]=pending.shift();
    let real,b;
    try{
      real=await realpath(resolve(root,path));
      const rel=relative(root,real);
      if(rel==='..'||rel.startsWith('../')||isAbsolute(rel))throw Error('symlink escapes project directory');
      b=await readFile(real);
    }catch(e){throw Error(from+': cannot read '+path+' ('+e.message+')');}
    files.set(path,hash(b));
    const find=(src,re)=>{for(const [,ref] of src.matchAll(re))add(ref,path);};
    if(path.endsWith('.html')){
      const src=b.toString();
      find(src,/<(?:script|link|img|source)\b[^>]*?\b(?:src|href)\s*=\s*["']([^"']+)["']/gi);
      for(const [,map] of src.matchAll(/<script\b[^>]*\btype=["']importmap["'][^>]*>([\s\S]*?)<\/script>/gi))
        for(const ref of Object.values(JSON.parse(map).imports??{}))if(!ref.endsWith('/'))add(ref,path);
    }else if(path.endsWith('.css')){
      find(b.toString(),/\burl\(\s*["']?([^)"'\s]+)/gi);
    }else if(path.endsWith('.js')&&path!=='vendor/three.module.js'){
      // Literal project-relative references/imports; aliases come via the import map.
      find(b.toString(),/["'](\.{1,2}\/[^"'\s]+?\.(?:m?js|json|webp|jpe?g|png|svg|css|glb|gltf|bin))(?:[?#][^"'\s]*)?["']/gi);
    }else if(path==='data/village.json'){
      const d=JSON.parse(b);
      if(!Array.isArray(d.origin)||!d.terrain||!Array.isArray(d.buildings))throw Error('data/village.json: unexpected model schema');
      if(d.orthophoto)add(d.orthophoto,'index.html',true);
    }
  }
  console.log('PASS local: '+files.size+' assets and references; valid under a GitHub Pages subpath.');
  if(url){
    const base=new URL(url);
    if(base.protocol!=='https:'||base.username||base.password||base.search||base.hash)
      throw Error('--url must be an HTTPS Pages base without credentials, query or fragment');
    if(!base.pathname.endsWith('/'))base.pathname+='/';
    const checks=[...files];
    let cursor=0;
    await Promise.all(Array.from({length:5},async()=>{while(cursor<checks.length){
      const [path,expected]=checks[cursor++];
      const remote=new URL(path.split('/').map(encodeURIComponent).join('/'),base);
      const res=await fetch(remote,{signal:AbortSignal.timeout(15000),redirect:'error'});
      if(!res.ok)throw Error(remote.href+': HTTP '+res.status);
      const actual=hash(Buffer.from(await res.arrayBuffer()));
      if(actual!==expected)throw Error(remote.href+': SHA-256 does not match local release (possibly stale deployment)');
    }}));
    console.log('PASS Pages: all '+checks.length+' assets SHA-256 match '+base.href);
  }
}catch(e){console.error('FAIL release check: '+e.message);process.exitCode=1;}
