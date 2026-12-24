# Quante parole sbagliate o ripetute per velocita, passi e virgolette (Supertonic)
import onnxruntime as o,json,numpy as np,unicodedata,re,sys,time
from faster_whisper import WhisperModel
D='voci/supertonic/';J=lambda f:json.load(open(D+f));ix=J('unicode_indexer.json');c=J('tts.json');S={k:o.InferenceSession(D+k+'.onnx') for k in('duration_predictor','text_encoder','vector_estimator','vocoder')}
T=['C\'era una volta un pezzo di legno. Non era un legno di lusso, ma un semplice pezzo da catasta, di quelli che d\'inverno si mettono nelle stufe e nei caminetti.',
'"Davvero leggerai tutto il libro per me?", chiese lui. "Certo!", risposi. "Pagina dopo pagina, con calma."',
'La nonna aprì la finestra e guardò la neve che cadeva piano sul paese. Nessuno parlava. Poi, all\'improvviso, si sentì bussare alla porta.',
'"Vieni?", chiese lei. "Non lo so", rispose lui, "ma ci proverò!"',
'Perché scegliere sempre la strada più facile? Gli uomini coraggiosi, diceva il maestro, camminano anche quando hanno paura.']
V=['F1','F2','F3','F4','F5','M1','M2','M3','M4','M5'];st={v:J(v+'.json') for v in V}
A=lambda x:np.array(x['data'],'f4').reshape(x['dims'])
def parla(t,v,vel,passi,seed):
    rng=np.random.default_rng(seed);x=[ix[ord(q)] for q in unicodedata.normalize('NFKD',f'<it>{t}</it>')];tm=np.ones((1,1,len(x)),'f4');s=st[v]
    d=float(S['duration_predictor'].run(None,{'text_ids':[x],'style_dp':A(s['style_dp']),'text_mask':tm})[0].flat[0])/vel
    e=S['text_encoder'].run(None,{'text_ids':[x],'style_ttl':A(s['style_ttl']),'text_mask':tm})[0]
    hz=c['ae']['sample_rate'];W=int(d*hz);L=-(-W//(c['ae']['base_chunk_size']*c['ttl']['chunk_compress_factor']));z=rng.standard_normal((1,c['ttl']['latent_dim']*c['ttl']['chunk_compress_factor'],L)).astype('f4')
    for i in range(passi): z=S['vector_estimator'].run(None,{'noisy_latent':z,'text_emb':e,'style_ttl':A(s['style_ttl']),'latent_mask':np.ones((1,1,L),'f4'),'text_mask':tm,'current_step':np.array([i],'f4'),'total_step':np.array([passi],'f4')})[0]
    return S['vocoder'].run(None,{'latent':z})[0].flatten()[:W],hz
n=lambda t:re.findall(r'\w+',t.lower())
def ed(a,b):
    p=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        q=[i]
        for j,y in enumerate(b,1): q.append(min(p[j]+1,q[-1]+1,p[j-1]+(x!=y)))
        p=q
    return p[-1]
m=WhisperModel('small',device='cpu',compute_type='int8')
def rs(w,hz): 
    k=int(len(w)*16000/hz);return np.interp(np.arange(k)*hz/16000,np.arange(len(w)),w).astype('f4')
for nome,vel,passi,vir in [('1.0 p8',1,8,1),('1.2 p8',1.2,8,1),('1.35 p8',1.35,8,1),('1.2 p8 senza virgolette',1.2,8,0),('1.35 p8 senza virgolette',1.35,8,0),('1.2 p5 senza virgolette',1.2,5,0)]:
    E={};mal=[];sec=0
    for v in V:
        e=0
        for i,t in enumerate(T):
            t2=t if vir else t.replace('"','').replace('?,','?').replace('!,','!')
            w,hz=parla(t2,v,vel,passi,i);sec+=len(w)/hz
            h=' '.join(x.text for x in m.transcribe(rs(w,hz),language='it',beam_size=1,condition_on_previous_text=False)[0]);k=ed(n(t),n(h));e+=k
            if k>1: mal.append((v,i,k,h.strip()))
        E[v]=e
    print('RIS',nome,'errori',sum(E.values()),'su',sum(len(n(t)) for t in T)*10,'secondi',round(sec),E,flush=True)
    for x in mal[:9]: print('RIS    ',x,flush=True)
