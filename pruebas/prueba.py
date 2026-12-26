# Prueba de la página con una hoja simulada: python3 pruebas/prueba.py carpeta_capturas
import json,sys,urllib.parse as U
from pathlib import Path
from playwright.sync_api import sync_playwright
cap=Path(sys.argv[1]);cap.mkdir(exist_ok=True,parents=True);raiz=Path(__file__).parent.parent
O='https://salvagzpr.github.io/estaria-bien/';G='https://script.google.com/macros/s/PRUEBA/exec';K='a'*40
D=[('Funda de piano','Prioritario','Música'),('Chaqueta de montaña','Prioritario','Montaña y naturaleza'),('Botas','No prioritario','Montaña y naturaleza'),('Americana','No prioritario','Ropa'),('Prismáticos','Aleatorio','Montaña y naturaleza'),('Polainas','Aleatorio','Montaña y naturaleza')]
H={'deseos':{f'd{i}':{'id':f'd{i}','n':n,'niv':v,'cat':c,'ord':str(i+1),'est':'Pendiente','alta':'2026-01-10' if i<2 else '2099-01-01'} for i,(n,v,c) in enumerate(D)},'precios':{},'regalos':{'r0':{'id':'r0','per':'Ana','n':'Libro','oca':'Reyes','fecha':'2025-01-06','est':'Entregado','pfin':'20.00'}}};err=[]
SIN=[0]
def red(r):
    if SIN[0]:return r.abort()
    u=r.request.url;j=lambda o:r.fulfill(json=o,headers={'access-control-allow-origin':'*'})
    if u.startswith(O):
        f=raiz/(U.urlparse(u).path.split('/estaria-bien/')[1] or 'index.html');return r.fulfill(path=f) if f.exists() else r.fulfill(status=404)
    if u.startswith(G):
        q=json.loads(r.request.post_data);op=q['op']
        if q['k']!=K:return j({'ok':False,'error':'clave'})
        if op=='todo':return j({'ok':True,'r':{k:list(v.values()) for k,v in H.items()}})
        if op=='lote':
            for c in q['c']:
                if c['d']:H[q['h']][c['id']]=c['d']
                else:H[q['h']].pop(c['id'],None)
            return j({'ok':True})
        if op=='leer':return j({'ok':False,'error':'Esa tienda no deja leer la página.'} if 'amazon' in q['u'] else {'ok':True,'r':{'n':'Crampones <b>','img':'','p':'89.95','tienda':'Tienda','url':q['u']}})
    r.abort()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    c=b.new_context(viewport={'width':390,'height':844},locale='es-ES',service_workers='block',permissions=['clipboard-read','clipboard-write']);c.route('**/*',red);g=c.new_page();g.on('pageerror',lambda x:err.append(str(x)))
    s=lambda n:g.screenshot(path=cap/f'{n}.png');ck=lambda t,ex=True:g.get_by_role('button',name=t,exact=ex).first.click();w=lambda t=300:g.wait_for_timeout(t);por=lambda n:[x for x in H['deseos'].values() if x['n']==n][0]
    g.goto(O);assert g.get_by_text('Falta su enlace personal').is_visible();g.goto('about:blank');g.goto(O+'#enlace='+U.quote(G+'|'+K,safe=''));g.wait_for_selector('[data-d]');w(500);assert '#' not in g.url;assert g.locator('#niveles [data-d]').count()==6
    # Precios: el actual es el más barato entre los últimos de cada tienda; el mínimo antiguo se conserva.
    g.locator('[data-d=d2]').click();ck('Editar');g.fill('#o','100');ck('Guardar')
    for pr,t,f in[('80','Uno','2026-01-01'),('1.120,50','Uno','2026-02-01'),('95,5','Dos','2026-03-01')]:
        ck('Anotar un precio');g.fill('#p',pr);g.fill('#t',t);g.fill('#f',f);ck('Guardar')
    x=g.locator('.cif').inner_text().replace('\xa0',' ');assert '95,50' in x and '80 €' in x and 'En precio' in x,x
    ck('Prestado');g.fill('#qn','Luis');g.fill('#cn','Pregunté ayer');g.locator('[data-cn]').click();s('2-ficha');ck('Prioritario');w();ck('Cerrar');w(1000);z=por('Botas');assert (z['via'],z['quien'],z['niv'])==('Prestado','Luis','Prioritario') and 'Pregunté ayer' in z['nota'],z
    # Mover y ordenar
    g.locator('[data-m=d4]').click();ck('Prioritario');w();g.locator('[data-m=d4]').click();ck('Al principio');w();ck('Cerrar');w(1000);assert [x['n'] for x in sorted((v for v in H['deseos'].values() if v['niv']=='Prioritario'),key=lambda v:int(v['ord']))]==['Prismáticos','Funda de piano','Chaqueta de montaña','Botas']
    # Añadir con enlace, compartido desde el móvil y con tienda que no deja leer
    ck('Añadir');g.fill('#x','https://t.es/1');ck('Para mí');g.wait_for_selector('#n');assert g.input_value('#n')=='Crampones <b>';ck('Guardar');w();assert any(v['p']=='89.95' for v in H['precios'].values()) or not w(1000)
    g.goto(O+'?ctitulo=Gorra&ctexto='+U.quote('Gorra https://amazon.es/x'));w(500);ck('Para mí');g.wait_for_selector('#n');assert g.input_value('#n')=='Gorra' and g.input_value('#u')=='https://amazon.es/x';ck('Aleatorio');ck('Guardar');w();s('1-deseos')
    # Presupuesto: no cuenta lo prestado
    ck('¿Qué me cabe?');g.fill('#p','90');x=g.locator('#r').inner_text().replace('\xa0',' ');assert 'Crampones' in x and 'Sobran 0,05' in x and 'Botas' not in x,x;s('3-cabe');ck('Cerrar');w()
    # Repaso
    assert g.locator('#repasa').inner_text().replace('\xa0',' ')=='Repasar (2)';g.locator('#repasa').click();s('4-repaso');ck('Lo sigo queriendo');ck('Ya no lo quiero');assert g.get_by_text('Repaso terminado').is_visible();ck('Cerrar');w()
    # Conseguido
    g.locator('[data-d=d3]').click();ck('Ya lo tengo');g.fill('#p','60');ck('Pasar a conseguidos');w();ck('Historial');assert '60 €' in g.locator('#lh').inner_text().replace('\xa0',' ');s('5-historial')
    # Regalos
    ck('Regalos');ck('Añadir');g.fill('#w','ana');assert 'Libro (2025)' in g.locator('#ya').inner_text().replace('\xa0',' ');g.fill('#n','Bufanda');g.fill('#oc','Reyes');g.fill('#f','2099-01-06');ck('Guardar');w();s('6-regalos');g.locator('[data-g]').first.click();ck('Entregado');g.fill('#pf','25');g.fill('#op','Mucho');g.locator('h2').last.click();w();ck('Cerrar');w(1000);z=[v for v in H['regalos'].values() if v['n']=='Bufanda'][0];assert (z['est'],z['pfin'],z['op'])==('Entregado','25.00','Mucho'),z
    # Lista compartida: sin comentarios ni precios, y sin enlace personal
    ck('Deseos');g.locator('#comp').click();g.locator('.chk input').nth(0).check();g.evaluate('navigator.share=undefined');g.locator('.cu .pri').click();w();u=g.evaluate('navigator.clipboard.readText()');c2=b.new_context(viewport={'width':390,'height':844},service_workers='block');c2.route('**/*',red);h=c2.new_page();h.goto(u);h.wait_for_selector('#ajena li');assert h.locator('#ajena li').count()==1 and h.locator('nav').is_hidden();h.screenshot(path=cap/'7-compartida.png');ck('Cerrar');w()
    # Escritorio: arrastrar entre niveles
    g.set_viewport_size({'width':1280,'height':800});g.locator('[data-li=d5]').drag_to(g.locator('[data-li=d0]'));w(1200);assert H['deseos']['d5']['niv']=='Prioritario',H['deseos']['d5'];s('8-escritorio')
    g.emulate_media(color_scheme='dark');g.set_viewport_size({'width':390,'height':844});s('9-oscuro');assert g.evaluate('document.documentElement.scrollWidth')<=390
    # Sin cobertura: se guarda y se envía al volver
    SIN[0]=1;g.locator('[data-m=d5]').click();ck('Aleatorio');w(1200);assert g.locator('#aviso').is_visible();SIN[0]=0;g.evaluate('DATOS.envia()');w(800);assert H['deseos']['d5']['niv']=='Aleatorio'
    # Iconos
    h=b.new_page(viewport={'width':512,'height':512});h.set_content('<style>body{margin:0}svg{display:block;width:100vw}</style>'+(raiz/'icono.svg').read_text());h.screenshot(path=raiz/'icono-512.png');h.set_viewport_size({'width':192,'height':192});h.screenshot(path=raiz/'icono-192.png')
    assert not err,err;print('Página: correcto')
