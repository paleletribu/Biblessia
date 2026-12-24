# Sceglie dal registro di Mozilla il miglior modello en-it e lo salva in motore/enit
import json,urllib.request,gzip,os,hashlib,sys
B='https://storage.googleapis.com/moz-fx-translations-data--303e-prod-translations-data/'
reg=json.load(urllib.request.urlopen(B+'db/models.json'))
base=reg.get('baseUrl','').rstrip('/')
m=reg['models'].get('en-it') or []
for x in m: print(json.dumps({k:(v if k!='files' else {a:(b.get('path'),b.get('uncompressedSize')) for a,b in v.items() if b}) for k,v in x.items() if k in('architecture','releaseStatus','modelStatistics','flores1012','files','byteSize')})[:900])
print('baseUrl',base)
rank=lambda x:({'Release':2,'Release Android':1}.get(x.get('releaseStatus'),0),{'base-memory':2,'base':1}.get(x.get('architecture'),0))
x=sorted(m,key=rank)[-1];f=x['files'];print('SCELTO',x['architecture'],x.get('releaseStatus'),list(f))
os.makedirs('motore/enit',exist_ok=True)
def giu(k,out):
    p=f[k]['path'];d=urllib.request.urlopen(((base or B.rstrip('/'))+'/'+p.lstrip('/')) if not p.startswith('http') else p).read()
    raw=gzip.decompress(d) if d[:2]==b'\x1f\x8b' else d
    h=f[k].get('uncompressedHash')
    if h and hashlib.sha256(raw).hexdigest()!=h: sys.exit('impronta sbagliata '+k)
    open('motore/enit/'+out,'wb').write(gzip.compress(raw,9,mtime=0));print(k,len(raw))
giu('model','model.bin.gz');giu('lexicalShortlist' if 'lexicalShortlist' in f else 'lex','lex.bin.gz')
if f.get('vocab'): giu('vocab','vocab.spm.gz')
else: giu('srcVocab','srcvocab.spm.gz');giu('trgVocab','trgvocab.spm.gz')
