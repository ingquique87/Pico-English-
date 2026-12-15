import os,re,glob
import pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent
base=open(ROOT/'src/index.template.html',encoding='utf-8').read()
packs=[]
for lv in ['A1','A2','B1','B2','C1']:
    fs=sorted(glob.glob(str(ROOT/f'src/packs/{lv}x.txt')))+sorted(glob.glob(str(ROOT/f'src/packs/{lv}n*.txt')))
    if not fs: continue
    txt='\n'.join(open(f,encoding='utf-8').read() for f in fs)
    assert '`' not in txt and '${' not in txt and '\\' not in txt, lv
    packs.append(f"loadPack('{lv}',String.raw`{txt}`);")
for tp in ['work','travel','sci']:
    f=ROOT/f'src/packs/T{tp}.txt'
    if not f.exists(): continue
    txt=open(f,encoding='utf-8').read()
    assert '`' not in txt and '${' not in txt and '\\' not in txt, tp
    packs.append(f"loadPack('{tp}',String.raw`{txt}`);")
f=ROOT/'src/packs/DLG.txt'
if f.exists():
    txt=open(f,encoding='utf-8').read()
    assert '`' not in txt and '${' not in txt and '\\' not in txt, 'DLG'
    packs.append(f"loadDlg(String.raw`{txt}`);")
f=ROOT/'src/packs/VOC.txt'
if f.exists():
    txt=open(f,encoding='utf-8').read()
    assert '`' not in txt and '${' not in txt and '\\' not in txt, 'VOC'
    packs.append(f"loadVoc(String.raw`{txt}`);")
assert base.count('/*PACKS*/')==1
out=base.replace('/*PACKS*/','\n'.join(packs))
# firebase-config.js va dentro de index.html: así la app no espera otra descarga antes de arrancar.
tag='<script src="firebase-config.js"></script>'
assert out.count(tag)==1
cfg=open(ROOT/'firebase-config.js',encoding='utf-8').read()
assert '</script' not in cfg
out=out.replace(tag,'<script id="cfg">'+cfg+'</script>')
# La versión de la página es la misma que CACHE en sw.js (la app la compara con la publicada para actualizarse).
ver=re.search(r"const CACHE = '([^']+)'",open(ROOT/'sw.js',encoding='utf-8').read()).group(1)
assert out.count("'__APPV__'")==1
out=out.replace("'__APPV__'","'"+ver+"'")
open(ROOT/'index.html','w',encoding='utf-8').write(out)
print('index.html generado')
js=re.findall(r'<script>(.*?)</script>',out,re.S)[0];open('/tmp/pico_app.js','w').write(js)
a=js.index('/* ---------- contenido');b=js.index('/* ---------- estado');c=js.index('/* ---------- motor de lecciones');d=js.index('function startPractice')
check=r"""
const ART_KEYS=Object.keys(ART);let bad=0;const e=(l,u,m)=>{bad++;if(bad<60)console.log(' ',l.id,u.t,'→',m)};
const isBig2=u=>u.w.length>=16&&u.q.length>=12&&u.f.length>=8&&u.d&&u.d2&&u.dq2;
LV.forEach(l=>{const big=l.units.filter(isBig2).length;console.log(l.id,'units',l.units.length,'complete',big);
 l.units.forEach((u,i)=>{ if(!isBig2(u)){ if(l.units.length>20) e(l,u,'incomplete w'+u.w.length+' q'+u.q.length+' f'+u.f.length+' d2 '+!!u.d2);return}
  if(u.w.length!==16)e(l,u,'words '+u.w.length);if(new Set(u.w.map(w=>w.es)).size!==u.w.length)e(l,u,'dup es '+u.w.map(w=>w.es).filter((x,j,a)=>a.indexOf(x)!==j));
  if(new Set(u.w.map(w=>w.en.toLowerCase())).size!==u.w.length)e(l,u,'dup en '+u.w.map(w=>w.en).filter((x,j,a)=>a.indexOf(x)!==j));
  if(u.q.length!==12)e(l,u,'q '+u.q.length);u.q.forEach(q=>{if(q.length!==4||new Set(q.slice(1)).size!==3)e(l,u,'opts '+q.join('|'));if(!q[0].includes('___')&&!/=$/.test(q[0]))e(l,u,'blank '+q[0])});
  if(u.f.length!==8)e(l,u,'f '+u.f.length);u.f.forEach(f=>{if(f.length!==2||/[,.?!¿¡]/.test(f[1]))e(l,u,'phrase '+f.join('|'))});
  [u.dq,u.dq2].forEach(dq=>{if(!dq||dq.length!==4||new Set(dq.slice(1)).size!==3)e(l,u,'dq '+dq)});
  if(u.d.length<4||u.d2.length<4)e(l,u,'dialog short');if(!ART_KEYS.includes(u.art))e(l,u,'art '+u.art);if(!u.te)e(l,u,'no te');if(!u.g||!u.g[1])e(l,u,'no grammar');
  for(let k=0;k<3;k++){const n=stageSteps(u,l,k).length;if(n!==20)e(l,u,'stage '+k+' has '+n)}})});
TOP.forEach(t=>{console.log(t.id,'units',t.units.length,'levels',['b','i','a'].map(x=>t.units.filter(u=>u.lv===x).length).join('/'));
 if(t.units.length!==10)e(t,{t:''},'topic units '+t.units.length);
 t.units.forEach(u=>{if(!['b','i','a'].includes(u.lv))e(t,u,'lv '+u.lv);if(u.w.length<8)e(t,u,'words '+u.w.length);if(u.q.length<7)e(t,u,'q '+u.q.length);if(u.f.length<6)e(t,u,'f '+u.f.length);
  if(new Set(u.w.map(w=>w.es)).size!==u.w.length||new Set(u.w.map(w=>w.en.toLowerCase())).size!==u.w.length)e(t,u,'dup words');
  u.q.forEach(q=>{if(q.length!==4||new Set(q.slice(1)).size!==3||!q[0].includes('___'))e(t,u,'opts '+q.join('|'))});
  u.f.forEach(f=>{if(f.length!==2||/[,.?!¿¡]/.test(f[1]))e(t,u,'phrase '+f.join('|'))});
  if(!u.d||u.d.length<4||!u.d2||u.d2.length<4)e(t,u,'dialog');[u.dq,u.dq2].forEach(dq=>{if(!dq||dq.length!==4||new Set(dq.slice(1)).size!==3)e(t,u,'dq '+dq)});
  if(!isTema(u))e(t,u,'no es lección con etapas');else for(let k=0;k<3;k++){const n=stageSteps(u,t,k).length;if(n!==12)e(t,u,'stage '+k+' has '+n)}if(!ART_KEYS.includes(u.art))e(t,u,'art '+u.art);if(!u.g||!u.g[1])e(t,u,'no grammar')})});
VOC.forEach(s=>{const n=s.k==='verbs'?s.verbs.length:s.cats.reduce((a,c)=>a+c.items.length,0);console.log('vocab',s.k,n,s.k==='verbs'?'tenses '+s.tenses.length:'cats '+s.cats.length);
 if(s.k==='verbs'){if(s.tenses.length!==14)e({id:'VOC'},{t:s.k},'tenses');s.verbs.forEach(v=>{if(v.ex){if(Object.values(v.ex).some(x=>!x||!x[0]||!x[1]))e({id:'VOC'},{t:v.base},'be ex')}else if([v.base,v.past,v.pp,v.ing,v.inf,v.pres,v.pret,v.pes,v.ger,v.ce,v.cs].some(x=>!x))e({id:'VOC'},{t:v.base},'verb fields')})}
 else s.cats.forEach(c=>c.items.forEach(it=>{if(!it.en||!it.es||!it.xe||!it.xs)e({id:'VOC'},{t:it.en},'item fields');if(it.wr&&it.wr.length!==3)e({id:'VOC'},{t:it.en},'wr');
   if(s.k!=='talk'&&!(it.xe.toLowerCase().includes(it.en.replace(/\s*\(.*?\)/g,'').split('…')[0].trim().toLowerCase())))e({id:'VOC'},{t:it.en},'example lacks item')}))});
console.log('problems',bad);
"""
open('/tmp/pico_check.js','w').write(js[a:b]+"\nconst shuf=a=>a.slice().sort(()=>Math.random()-.5);\n"+js[c:d].replace('let L=null;','')+"\n"+re.search(r"const isBig=.*?\n(?=function startUnit)",js,re.S).group(0)+check)

import subprocess
subprocess.run(['node','--check','/tmp/pico_app.js'],check=True)
subprocess.run(['node','/tmp/pico_check.js'],check=True)
