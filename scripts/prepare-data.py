import json,gzip,re,unicodedata,zipfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]
out=root/'dist'/'data';out.mkdir(exist_ok=True)
def clean(s):
 s=re.sub(r'\[ESEMPIO:.*?\]','',s,flags=re.S);s=re.sub(r'##(.*?)##',r'(\1) ',s);s=re.sub(r'\{\{.*?\}\}','',s);s=re.sub(r"\[\[(?:[^]|]*\|)?([^]]+)\]\]",r'\1',s);s=re.sub(r"'{2,}",'',s);return re.sub(r'\s+',' ',s).strip()
def wordok(w):return len(w)<=32 and all(unicodedata.category(c).startswith('L') for c in w)
eng=json.load(open(root/'data-source'/'english.json',encoding='utf-8'))
english={w.lower():[w.lower(),clean(d),'','webster'] for w,d in eng.items() if wordok(w) and d}
wn={}
z=zipfile.ZipFile(root/'data-source'/'wordnet.zip')
for part in ['noun','verb','adj','adv']:
 for line in z.read('wordnet/data.'+part).decode().splitlines():
  if not line or not line[0].isdigit() or '|' not in line:continue
  header,gloss=line.split('|',1);fields=header.split();num=int(fields[3],16)
  for j in range(num):
   word=fields[4+j*2].split('(')[0].lower()
   if not wordok(word):continue
   record=wn.setdefault(word,{'defs':[],'pos':part})
   definition=clean(gloss)
   if definition not in record['defs']:record['defs'].append(definition)
for word,record in wn.items():english[word]=[word,' / '.join(record['defs']),record['pos'],'wordnet']
en=[r for r in english.values() if r[1]]
(root/'dist'/'WORDNET-LICENSE.txt').write_bytes(z.read('wordnet/LICENSE'))
itraw=json.load(gzip.open(root/'data-source'/'italian.json.gz','rt',encoding='utf-8'))
it=[]
for w,v in itraw.items():
 if not wordok(w):continue
 meanings=v.get('meanings',{})
 descriptions=[d for m in meanings.values() if m.get('glossa') and (d:=clean(m.get('glossa','')))]
 if not descriptions:continue
 pos=next(iter(meanings),'').split('_')[0]
 it.append([w.lower(),' / '.join(descriptions)[:4000],pos])
for lang,rows in [('en',en),('it',it)]:
 rows.sort(key=lambda r:r[0])
 with gzip.open(out/(lang+'.json.gz'),'wt',encoding='utf-8',compresslevel=9) as f:json.dump(rows,f,ensure_ascii=False,separators=(',',':'))
 print(lang,len(rows),(out/(lang+'.json.gz')).stat().st_size)
manifest=json.loads((out/'manifest.json').read_text()) if (out/'manifest.json').exists() else {}
manifest.update({'en':len(en),'it':len(it)})
(out/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
