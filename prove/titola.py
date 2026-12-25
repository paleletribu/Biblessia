# copia di prova.epub con altro titolo e autore: titola.py uscita titolo autore
import sys,zipfile,re,os
a=zipfile.ZipFile(os.path.join(os.path.dirname(os.path.abspath(__file__)),'prova.epub'));b=zipfile.ZipFile(sys.argv[1],'w')
for i in a.infolist():
    d=a.read(i)
    if i.filename.endswith('.opf'):
        t=d.decode();t=re.sub(r'(<dc:title[^>]*>).*?(</dc:title>)',lambda m:m[1]+sys.argv[2]+m[2],t);t=re.sub(r'(<dc:creator[^>]*>).*?(</dc:creator>)',lambda m:m[1]+sys.argv[3]+m[2],t);d=t.encode()
    b.writestr(i,d)
b.close()
