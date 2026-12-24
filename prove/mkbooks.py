import zipfile
def epub(fn,title,author,lang,chs):
    z=zipfile.ZipFile(fn,'w')
    z.writestr('mimetype','application/epub+zip')
    z.writestr('META-INF/container.xml','<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/c.opf" media-type="application/oebps-package+xml"/></rootfiles></container>')
    it=''.join(f'<item id="c{i}" href="c{i}.xhtml" media-type="application/xhtml+xml"/>' for i in range(len(chs)))
    sp=''.join(f'<itemref idref="c{i}"/>' for i in range(len(chs)))
    z.writestr('OEBPS/c.opf',f'<package xmlns="http://www.idpf.org/2007/opf" version="2.0"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>{title}</dc:title><dc:creator>{author}</dc:creator><dc:language>{lang}</dc:language><dc:date>1925-01-01</dc:date></metadata><manifest>{it}</manifest><spine>{sp}</spine></package>')
    for i,ps in enumerate(chs):
        z.writestr(f'OEBPS/c{i}.xhtml','<html xmlns="http://www.w3.org/1999/xhtml"><head><title>x</title></head><body><h1>Chapter %d</h1>%s</body></html>'%(i+1,''.join('<p>%s</p>'%p for p in ps)))
    z.close()
epub('t/prova.epub','Libro di prova','Autore Uno','it',[['Paragrafo <i>numero</i> %d del capitolo %d, con un testo abbastanza lungo da riempire la pagina e provare le citazioni.'%(k,c) for k in range(30)] for c in range(3)])
epub('t/inglese.epub','The English Book','G. K. Tester','en',[['This is sentence %d of chapter %d. The cave was &lt;dark&gt; and <i>very</i> quiet.'%(k,c) for k in range(6)] for c in range(2)])
