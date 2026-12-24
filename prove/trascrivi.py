# Controllo: un riconoscitore vocale riscrive quello che le voci dicono
import glob
from faster_whisper import WhisperModel
m=WhisperModel('small',device='cpu',compute_type='int8')
for f in sorted(glob.glob('voci/prova/*.mp3')):
    s,_=m.transcribe(f,language='it',word_timestamps=True);s=list(s)
    print(f.split('/')[-1],'|',''.join(x.text for x in s),'|',[(w.word.strip(),round(w.start,1)) for x in s for w in x.words][::4])
# (av<14)
# ok
