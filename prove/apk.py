# Prova dell'APK nell'emulatore: apre l'app, carica un libro di prova, preme i tasti del volume
import subprocess as S,json,time,urllib.request,sys
from websocket import create_connection
sh=lambda c:S.run(c,shell=True,capture_output=True,text=True).stdout.strip()
P='it.paleletribu.biblessia'
sh('adb reverse tcp:8790 tcp:8790')
print('APK installa',sh('adb install -r -g debug.apk'))
def apri():
    sh(f'adb shell am start -n {P}/.Principale');time.sleep(14);pid=sh(f'adb shell pidof {P}');sh(f'adb forward tcp:9333 localabstract:webview_devtools_remote_{pid}');return pid
print('APK pid',apri())
def J(js):
    t=[x for x in json.load(urllib.request.urlopen('http://127.0.0.1:9333/json')) if x['type']=='page'][0]
    w=create_connection(t['webSocketDebuggerUrl'],suppress_origin=True,timeout=90);w.send(json.dumps({'id':1,'method':'Runtime.evaluate','params':{'expression':js,'awaitPromise':True,'returnByValue':True,'userGesture':True}}))
    while True:
        r=json.loads(w.recv())
        if r.get('id')==1: w.close();return r['result'].get('result',{}).get('value',r)
def prova(n,f):
    try: print('APK',n,f(),flush=True)
    except Exception as e: print('APK',n,'ERR',repr(e)[:200],flush=True)
print('APK pagina',J("document.querySelector('footer').textContent+' | ponte '+!!window.BibApp+' | voci del telefono '+speechSynthesis.getVoices().length+' | '+navigator.userAgent.split(') ').pop()"))
J("['tourL','tourR'].forEach(k=>localStorage.setItem('lettoreEpub.'+k,'1'));document.querySelector('#stMia').click();1");time.sleep(2)
print('APK libro',J("(async()=>{const t=Array.from({length:400},(_,i)=>'Paragraph number '+i+', a short line.').join('\\n\\n');if(S.mode!=='solo') goSolo();await new Promise(r=>setTimeout(r,800));if(!U) await addUser('Prova');S.full=false;applyS();await importFiles([new File([t],'Libro di prova.txt',{type:'text/plain'})]);await new Promise(r=>setTimeout(r,1500));if(!cur) await openBook(books[0].id);await new Promise(r=>setTimeout(r,1500));return !!cur+' tasti '+S.keys})()"))
pos=lambda:J("Math.round($('#content').scrollLeft+$('#content').scrollTop)")
def vol():
    a=pos();sh('adb shell input keyevent 25');time.sleep(2);b=pos();sh('adb shell input keyevent 25');time.sleep(2);c=pos();sh('adb shell input keyevent 24');time.sleep(2);d=pos()
    return f'{a} {b} {c} {d} '+('OK' if a<b<c and d==b else 'ROTTO')
prova('volume',vol);sh('adb exec-out screencap -p > lettura.png')
def spento(voce):
    J("(async()=>{pauseTTS();cur.meta.voice='"+voce+"';tts.bi=0;tts.si=0;if('"+voce+"'.startsWith('bib:')){$('#stInst');await nvScarica('riccardo');}toggleTTS();return 1})()");time.sleep(12)
    a=J("tts.bi+':'+tts.si+' '+tts.playing+' '+($('#toast').textContent||'')");sv=sh('adb shell dumpsys activity services it.paleletribu.biblessia | grep -c isForeground=true');sh('adb shell input keyevent 26');time.sleep(2);sc=sh('adb shell dumpsys power | grep mWakefulness=');b=J("tts.bi");time.sleep(60);c=J("tts.bi+' '+tts.playing");sh('adb shell input keyevent 224');sh('adb shell wm dismiss-keyguard');time.sleep(2);J("pauseTTS();1")
    return f'inizio {a} | servizio {sv} | {sc} | schermo spento da {b} a {c} dopo 60 s'
prova('schermo spento, voce del telefono',lambda:spento('auto'));prova('schermo spento, voce di Biblessia',lambda:spento('bib:riccardo:riccardo'))
def indietro():
    sh('adb shell input keyevent 4');time.sleep(2);a=J("!cur");sh('adb exec-out screencap -p > lista.png');sh('adb shell input keyevent 4');time.sleep(2);return f'torna alla lista {a}, poi esce {P not in sh("adb shell dumpsys activity activities | grep -E topResumed")}'
def appunti():
    f="(t=>{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();const r=document.execCommand('copy');a.remove();return r+' ['+BibApp.appunti()+']'})"
    return J(f+"('ciao segreto 123')")+' | '+J(f+"('Ti invito: https://paleletribu.github.io/Biblessia/#invito=abcDEF_123-x\\n\\n1. Tocca')")
prova('appunti',appunti)
prova('telefono',lambda:J("BibApp.telefono().length+' '+BibApp.telefono().slice(0,6)"))
prova('indietro',indietro)
def arrivo():
    sh('adb push prova.epub /sdcard/Download/Dono.epub');sh('adb shell am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Download/Dono.epub');time.sleep(3)
    q=sh("adb shell content query --uri content://media/external/file --projection _id:_display_name | grep Dono");i=q.split('_id=')[1].split(',')[0]
    print('APK apertura',sh(f"adb shell am start -a android.intent.action.VIEW -t application/epub+zip -d content://media/external/file/{i} --grant-read-uri-permission -n {P}/.Principale")[-160:]);time.sleep(8);return J("books.map(b=>b.key).join(' ; ')")
prova('libro aperto da un\'altra app',arrivo)

def avviso():
    open('finta.json','w').write(json.dumps({'files':[{'id':'a','name':'a.epub'},{'id':'b','name':'b.epub'},{'id':'c','name':'c.epub'}]}))
    J("BibApp.sorveglia(JSON.stringify([{u:'http://localhost:8790/finta.json',l:'b1',t:'x',n:'Pbiblio',v:['a']}]));1");time.sleep(1);sh('adb shell input keyevent 3');time.sleep(1)
    r=sh(f'adb shell cmd jobscheduler run -f {P} 77');time.sleep(6);n=sh('adb shell dumpsys notification --noredact')
    i=n.find('id=78');q=n[i:i+3500];sh('adb shell cmd statusbar expand-notifications');time.sleep(2);sh('adb exec-out screencap -p > lista.png')
    return r[:80]+' | titolo '+('2 libri nuovi' in q and 'OK' or 'ROTTO')+' | numero '+str('number=2' in q)
prova('avviso ad app chiusa',avviso)
