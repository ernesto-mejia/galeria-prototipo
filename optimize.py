from pathlib import Path
import json,struct,re,io,copy
from PIL import Image
ROOT=Path(r'C:\xampp\htdocs\kc2026')
OUT=Path(__file__).parent/'models'
OUT.mkdir(exist_ok=True)
CARS=[('ev3','ev3','017GTL','1d3270',4.3),('ev4','ev4','328','022a69',4.7),('ev5_en','ev5','GTL002','435b55',4.6),('ev9','ev9','H860','204971',5.05),('pv5','pv5','ZT654','c4c4c4',4.7),('seltos','seltos','XLine','715a3f',4.4)]
codes={'ev3':['017GTL','079GTL','D077','D078','S005','G113'],'ev5_en':['G375','G376','G009','K015','GT002','GTL002','GTL056'],'ev9':['B0QQ','H859','H860','D660','K416','K417','K418','P634','S101'],'pv5':['ZL006','ZT654'],'seltos':['LXawd','LXfwd','EX','EXPremium','XLine','XLineLimited']}
patterns={'ev3':r'^MAT_E_UD','ev4':r'^MAT_Ext_ACX_YachtBlue','ev5_en':r'^MAT_OVK_IEGGravityGrey','ev9':r'^MAT_SWP_COMMON','pv5':r'^MAT_ABP_bodycolor','seltos':r'^MAT_APG_PaleGreye'}
# Match the two original EV4 visibility dictionaries, where the second overrides the first.
src=(ROOT/'ev4/js/versiones.js').read_text(encoding='utf-8',errors='replace')
ev4map={k:re.findall(r'"(\d+)"',v) for k,v in re.findall(r'^\s*(\w+):\s*\[([^\]]*)\]',src,re.M)}
def visible(n,f,t):
 n=re.sub(r'\.\d+$| \(\d+\)$','',n)
 if re.search(r'material.?cube|material_sphere|^(MAT_Cube_|MTL_Cube_|15_mtl_01|B_Cubes|mtl_04_)',n,re.I):return False
 if f=='pv5' and n.startswith('Giro'):return False
 if f=='ev4':
  if n in ev4map:return t in ev4map[n]
  if n.endswith('_GT') or '_l_w_wp' in n.lower():return False
  return True
 # Some versions have no Trim label at all (e.g. Seltos headlights).
 tokens=re.split(r'[^A-Za-z0-9]+',n.lower())
 matches=[c for c in codes[f] if c.lower() in tokens]
 if f=='ev3' and 'trim' in n.lower() and not matches:
  # 017GTL and 079GTL may have numeric suffix in the source.
  matches=[c for c in codes[f] if c.lower() in n.lower()]
 return not matches or t in matches
def linear(x):return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
def optimize(f,model,trim,col,length):
 p=ROOT/f/'models'/(model+'.glb'); b=p.read_bytes(); n=struct.unpack_from('<I',b,12)[0]; j=json.loads(b[20:20+n]); data=b[28+n:]; nodes=j['nodes']
 kept=[]
 def walk(i):
  if not visible(nodes[i].get('name',''),f,trim):return False
  children=[k for k in nodes[i].get('children',[]) if walk(k)]
  if children:nodes[i]['children']=children
  else:nodes[i].pop('children',None)
  if 'mesh' not in nodes[i] and not children:return False
  kept.append(i);return True
 for sc in j['scenes']:sc['nodes']=[i for i in sc['nodes'] if walk(i)]
 j.pop('animations',None);j.pop('skins',None);j.pop('cameras',None)
 for i in kept:
  for k in ('skin','camera'):nodes[i].pop(k,None)
 def prune(key, ids):
  ids=sorted(set(ids)); old=j.get(key,[]); mapping={x:i for i,x in enumerate(ids)}; j[key]=[old[i] for i in ids];return mapping
 nm=prune('nodes',kept)
 for sc in j['scenes']:sc['nodes']=[nm[i] for i in sc['nodes']]
 for nd in j['nodes']:
  if 'children' in nd:nd['children']=[nm[i] for i in nd['children']]
 mm=prune('meshes',[nd['mesh'] for nd in j['nodes'] if 'mesh' in nd])
 for nd in j['nodes']:
  if 'mesh' in nd:nd['mesh']=mm[nd['mesh']]
 prim=[p for m in j['meshes'] for p in m['primitives']]
 ma=prune('materials',[p['material'] for p in prim if 'material' in p])
 for p0 in prim:
  if 'material' in p0:p0['material']=ma[p0['material']]
 # Keep actual maps, clearcoat, normals and material properties; adjust only body paint.
 changed=[]
 for m in j['materials']:
  if re.search(patterns[f],m.get('name',''),re.I):
   pb=m.setdefault('pbrMetallicRoughness',{})
   pb['baseColorFactor']=[linear(int(col[i:i+2],16)/255) for i in (0,2,4)]+[1]
   pb['metallicFactor']=.28;pb['roughnessFactor']=.19
   ext=m.setdefault('extensions',{});ext['KHR_materials_clearcoat']={'clearcoatFactor':.85,'clearcoatRoughnessFactor':.095}
   # Preserve any existing maps including metalness/roughness.
   changed.append(m.get('name'))
  if f=='ev4' and m.get('name','').startswith('MAT_Ext_ACX'):
   # All body panels get the same Yacht Blue, including roof details.
   pass
  if f=='seltos' and re.match(r'^(MAT_Light_[ABCE]|MTL_Light(?:ON|OFF)_(?:Red|White)|MAT_LightON_Ambar)',m.get('name',''),re.I):
   m.pop('emissiveFactor',None);m.get('extensions',{}).pop('KHR_materials_emissive_strength',None)
 def texture_refs(obj):
  if isinstance(obj,dict):
   for k,v in obj.items():
    if k.lower().endswith('texture') and isinstance(v,dict) and 'index' in v: yield v
    else: yield from texture_refs(v)
  elif isinstance(obj,list):
   for v in obj:yield from texture_refs(v)
 refs=list(texture_refs(j['materials'])); tm=prune('textures',[v['index'] for v in refs])
 for v in refs:v['index']=tm[v['index']]
 sources=[]; samplers=[]
 for t in j['textures']:
  if 'source' in t:sources.append(t)
  if 'sampler' in t:samplers.append(t)
  for e in t.get('extensions',{}).values():
   if isinstance(e,dict) and 'source' in e:sources.append(e)
 im=prune('images',[t['source'] for t in sources]);sm=prune('samplers',[t['sampler'] for t in samplers])
 for t in sources:t['source']=im[t['source']]
 for t in samplers:t['sampler']=sm[t['sampler']]
 # Draco buffers and accessor indices are independent. Never decode/re-encode geometry.
 ar=[]
 for q in prim:
  ar.extend(q['attributes'].values())
  if 'indices' in q:ar.append(q['indices'])
  for target in q.get('targets',[]):ar.extend(target.values())
 am=prune('accessors',ar)
 for q in prim:
  q['attributes']={k:am[v] for k,v in q['attributes'].items()}
  if 'indices' in q:q['indices']=am[q['indices']]
  if 'targets' in q:q['targets']=[{k:am[v] for k,v in t.items()} for t in q['targets']]
 br=[]
 for a in j['accessors']:
  if 'bufferView' in a:br.append(a)
  if 'sparse' in a:br.extend([a['sparse']['indices'],a['sparse']['values']])
 for q in prim:
  dr=q.get('extensions',{}).get('KHR_draco_mesh_compression')
  if dr:br.append(dr)
 br.extend([i for i in j['images'] if 'bufferView' in i])
 bm=prune('bufferViews',[x['bufferView'] for x in br])
 for x in br:x['bufferView']=bm[x['bufferView']]
 images={i['bufferView']:i for i in j['images'] if 'bufferView' in i}
 new=bytearray()
 for i,v in enumerate(j['bufferViews']):
  raw=data[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
  if i in images:
   try:
    img=Image.open(io.BytesIO(raw)); img.load()
    if max(img.size)>1024:
     img.thumbnail((1024,1024),Image.Resampling.LANCZOS)
     buf=io.BytesIO();fmt=img.format or {'image/png':'PNG','image/jpeg':'JPEG','image/webp':'WEBP'}[images[i]['mimeType']]
     if fmt=='JPEG' and img.mode!='RGB':img=img.convert('RGB')
     img.save(buf,format=fmt,quality=88,optimize=True)
     if len(buf.getvalue())<len(raw):raw=buf.getvalue()
   except Exception as e:print('image preserved:',e)
  v['byteOffset']=len(new);v['byteLength']=len(raw);v['buffer']=0
  new.extend(raw);new.extend(b'\0'*(-len(new)%4))
 j['buffers']=[{'byteLength':len(new)}]
 raw=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode();raw+=b' '*(-len(raw)%4)
 out=struct.pack('<4sIIII',b'glTF',2,12+8+len(raw)+8+len(new),len(raw),0x4e4f534a)+raw+struct.pack('<II',len(new),0x004e4942)+new
 (OUT/(f+'.glb')).write_bytes(out)
 stats={'id':f,'trim':trim,'color':'#'+col,'length':length,'original':len(b),'bytes':len(out),'nodes':len(j['nodes']),'meshes':len(j['meshes']),'materials':len(j['materials']),'textures':len(j['images']),'paint':changed,'triangles':sum(j['accessors'][q['indices']]['count']//3 for q in prim if 'indices' in q)}
 print(stats,flush=True);return stats
stats=[optimize(*c) for c in CARS]
(OUT/'manifest.json').write_text(json.dumps(stats,indent=2))
