# Prueba de la página con una hoja simulada: python3 pruebas/prueba.py carpeta_capturas [hora]
import json,sys,urllib.parse as U
from datetime import date,timedelta
from pathlib import Path
from playwright.sync_api import sync_playwright
cap=Path(sys.argv[1]);cap.mkdir(exist_ok=True,parents=True);hora=sys.argv[2] if len(sys.argv)>2 else '12';raiz=Path(__file__).parent.parent
O='https://salvagzpr.github.io/estaria-bien/';G='https://script.google.com/macros/s/PRUEBA/exec';K='a'*40;hoy=date.today();f=lambda n:(hoy+timedelta(days=n)).isoformat()
D=[('Piano portátil','Prioritario','Música'),('Chaqueta de montaña','Prioritario','Montaña y naturaleza'),('Botas','No prioritario','Montaña y naturaleza'),('Abrigo gris','No prioritario','Ropa'),('Gorra azul','No prioritario','Deporte'),('Sudadera verde','No prioritario','Ropa'),('Prismáticos','Aleatorio','Montaña y naturaleza'),('Polainas','Aleatorio','Montaña y naturaleza'),('Camiseta roja, azul y verde','Aleatorio','Ropa'),('Cosa rara','Aleatorio','')]
H={'deseos':{f'd{i}':{'id':f'd{i}','n':n,'niv':v,'cat':c,'ord':str(i+1),'est':'Pendiente','alta':f(-300) if i<2 else f(0)} for i,(n,v,c) in enumerate(D)},'precios':{},'regalos':{'r0':{'id':'r0','per':'Ana','n':'Libro','oca':'Reyes','fecha':'2025-01-06','est':'Entregado','pfin':'20.00'},'r1':{'id':'r1','per':'Luis','n':'Reloj','oca':'Boda','fecha':f(40),'est':'Buscando'}}};err=[];SIN=[0];LEN=[0]
def red(r):
    if SIN[0]:return r.abort()
    u=r.request.url;j=lambda o:r.fulfill(json=o,headers={'access-control-allow-origin':'*'})
    if u.startswith(O):
        a=raiz/(U.urlparse(u).path.split('/estaria-bien/')[1] or 'index.html');return r.fulfill(path=a) if a.exists() else r.fulfill(status=404)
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
    c=b.new_context(viewport={'width':390,'height':844},locale='es-ES',service_workers='block',permissions=['clipboard-read','clipboard-write']);c.route('**/*',red);g=c.new_page();g.on('pageerror',lambda x:err.append(str(x)));g.add_init_script(f'Date.prototype.getHours=()=>{hora}')
    w=lambda t=450:g.wait_for_timeout(t);tx=lambda s:g.locator(s).first.inner_text().replace('\xa0',' ');por=lambda n:[x for x in H['deseos'].values() if x['n']==n][0]
    def s(n,todo=False):w(900);g.screenshot(path=cap/f'{n}.png',full_page=todo)
    ck=lambda t:g.get_by_role('button',name=t,exact=True).first.click()
    nav=lambda v:(g.locator(f'nav [data-v={v}]').click(),w(700))
    g.goto(O);assert g.get_by_text('Falta su enlace personal').is_visible();g.goto('about:blank');g.goto(O+'#enlace='+U.quote(G+'|'+K,safe=''));g.wait_for_selector('[data-d]');s('01-tienda',True);assert '#' not in g.url;assert g.locator('#niveles [data-d]').count()==len(D);assert not g.get_by_text('enlace personal').is_visible()
    # Precios: el actual es el más barato entre los últimos de cada tienda; el mínimo antiguo se conserva.
    g.locator('[data-d=d2]').click();ck('Editar');g.fill('#o','cien');ck('Guardar');assert g.get_by_text('no es un precio').is_visible();g.fill('#o','100');g.fill('#u','www.tienda.es/botas');ck('Guardar')
    for pr,t,fe in[('80','Uno','2026-01-01'),('1.120,50','Uno','2026-02-01'),('95,5','Dos','2026-03-01')]:
        ck('Anotar un precio');g.fill('#p',pr);g.fill('#t',t);g.fill('#f',fe);ck('Guardar')
    x=tx('.cif');assert '95,50' in x and '80 €' in x and 'En precio' in x,x;assert g.locator('.graf').count()==1;s('02-ficha')
    # Atrás desde «Anotar un precio» vuelve a la ficha; desde la ficha, cierra.
    ck('Anotar un precio');g.go_back();w();assert g.locator('[data-ap]').is_visible();ck('✕') if 0 else g.locator('[data-bp]').last.click();assert g.locator('.pl li').count()==2;ck('Deshacer');assert g.locator('.pl li').count()==3
    # Tocar el nivel en el que ya está no lo cambia de puesto; lo escrito se guarda aunque se salga con Atrás.
    ck('Conveniente');ck('Prestado');g.locator('#qn').press_sequentially('Luis');g.fill('#cn','Pregunté ayer');g.locator('[data-cn]').click();g.fill('#qn','Luis M');g.go_back();w(1300);assert not g.locator('#dlg').is_visible();z=por('Botas');assert (z['via'],z['quien'],z['niv'],z['ord'],z['url'])==('Prestado','Luis M','No prioritario','3','https://www.tienda.es/botas') and 'Pregunté ayer' in z['nota'],z
    # Renombrar arrastra el nombre a sus precios
    g.locator('[data-d=d2]').click();ck('Editar');g.fill('#n','Botas altas');ck('Guardar');ck('Cerrar');w(1300);assert {v['n'] for v in H['precios'].values()}=={'Botas altas'}
    # Formulario a medias: se recupera
    g.locator('#anade').click();g.fill('#x','Bici');ck('Para mí');g.fill('#k','talla M');g.go_back();w(600);ck('Recuperar');assert g.input_value('#k')=='talla M' and g.input_value('#n')=='Bici';assert g.locator('#vp svg').count()==1;s('03-nuevo');ck('Guardar');w();assert g.get_by_text('Bici').first.is_visible()
    # Repetido
    g.locator('#anade').click();g.fill('#x','polainas');ck('Para mí');g.locator('#n').press_sequentially(' ');assert 'Ya está en «¿Capricho?»' in tx('#rep');ck('Cerrar');w()
    # Ordenar y deshacer
    ck('Ordenar');g.locator('[data-d=d6]').click();s('04-mover');ck('Prioritario');w(700);assert g.locator('.e1 [data-li=d6]').count()==1;ck('Deshacer');w();assert g.locator('.e3 [data-li=d6]').count()==1
    g.locator('[data-d=d6]').click();ck('Prioritario');w(700);g.locator('[data-d=d6]').click();ck('Al principio');ck('Cerrar');w(1200);ck('Hecho');assert [x['n'] for x in sorted((v for v in H['deseos'].values() if v['niv']=='Prioritario'),key=lambda v:int(v['ord']))]==['Prismáticos','Piano portátil','Chaqueta de montaña']
    # Enlace, compartir desde el móvil y tienda que no deja leer
    g.locator('#anade').click();g.fill('#x','https://t.es/1');ck('Para mí');g.wait_for_selector('#n');assert g.input_value('#n')=='Crampones <b>';ck('Guardar');w(1200);assert any(v['p']=='89.95' for v in H['precios'].values())
    g.goto(O+'?ctitulo=Gorra&ctexto='+U.quote('Gorra https://amazon.es/x'));w(500);ck('Para mí');g.wait_for_selector('#n');assert g.input_value('#n')=='Gorra' and g.input_value('#u')=='https://amazon.es/x';ck('¿Capricho?');ck('Guardar');w(700)
    # Presupuesto: no cuenta lo prestado
    ck('¿Qué puedo permitirme?');ck('+50');ck('+20');ck('+20');x=tx('#r');assert 'Crampones' in x and '0,05 €' in x and 'Botas' not in x,x;s('05-cabe');ck('Cerrar');w()
    # Repaso, con deshacer
    assert tx('#repasa')=='Repasar (2)';g.locator('#repasa').click();s('06-repaso');ck('Ya no lo quiero');ck('Deshacer');assert 'Piano' in tx('.vit h2');ck('Lo sigo queriendo');ck('Ya no lo quiero');assert g.get_by_text('Repaso terminado').is_visible();ck('Cerrar');w(1200);assert por('Piano portátil')['est']=='Pendiente' and por('Chaqueta de montaña')['est']=='Descartado'
    # Al azar
    g.locator('#azar').click();w(1300);assert g.locator('#dlg .e3').is_visible();ck('Cerrar');w()
    g.locator('[data-d=d3]').click();ck('Ya lo tengo');g.fill('#p','60');ck('Pasar a conseguidos');w();nav('historial');assert '60 €' in tx('#lh');s('07-historial')
    # Regalos
    nav('regalos');g.locator('#anade').click();g.fill('#w','ana');assert 'Libro (2025)' in tx('#ya');g.fill('#n','Bufanda roja');g.fill('#oc','Reyes');g.fill('#f',f(10));ck('Guardar');w(700);s('08-regalos',True);assert [x.strip() for x in g.locator('.per h2').all_inner_texts()]==['Ana','Luis']
    g.locator('[data-g]').first.click();assert 'calendar.google.com' in g.locator('a.bot').first.get_attribute('href');ck('Comprado');s('09-comprado');ck('Entregado');g.fill('#pf','25');g.fill('#op','Mucho');g.go_back();w(1300);z=[v for v in H['regalos'].values() if v['n']=='Bufanda roja'][0];assert (z['per'],z['est'],z['pfin'],z['op'],z['fecha'])==('Ana','Entregado','25.00','Mucho',f(0)),z;g.locator('#fr button').last.click();s('10-hechos')
    # Borrar y deshacer
    nav('deseos');g.locator('[data-d=d7]').click();ck('Borrar');w(1200);assert 'd7' not in H['deseos'];ck('Deshacer');w(1200);assert 'd7' in H['deseos'] and g.locator('[data-d=d7]').count()==1
    # Lista compartida: sin comentarios ni precios, y sin enlace personal
    ck('Compartir');g.locator('.chk input').nth(0).check();g.evaluate('navigator.share=undefined');g.locator('.cu .pri').click();w();u=g.evaluate('navigator.clipboard.readText()');c2=b.new_context(viewport={'width':390,'height':844},service_workers='block');c2.route('**/*',red);h=c2.new_page();h.goto(u);h.wait_for_selector('#ajena li');assert h.locator('#ajena li').count()==1 and h.locator('nav').is_hidden();h.wait_for_timeout(800);h.screenshot(path=cap/'11-compartida.png');ck('Cerrar');w()
    # Lectura antigua que llega tarde: no pisa un cambio hecho mientras tanto.
    g.evaluate("""async()=>{const f=window.fetch;let suelta,n=0;window.fetch=async(u,o)=>{const r=await f(u,o);if(o&&JSON.parse(o.body).op=='todo'&&!n++)await new Promise(k=>suelta=k);return r};const t=DATOS.trae();await new Promise(r=>setTimeout(r,300));DATOS.deseos.pon({...DATOS.deseos.una('d5'),nota:'reciente'});await DATOS.envia();suelta();await t;window.fetch=f}""");assert g.evaluate("DATOS.deseos.una('d5').nota")=='reciente'
    # Escritorio: arrastrar entre espacios
    g.set_viewport_size({'width':1280,'height':900});w(700);s('12-escritorio');g.locator('[data-li=d5]').drag_to(g.locator('[data-li=d0]'));w(1500);assert H['deseos']['d5']['niv']=='Prioritario',H['deseos']['d5']
    g.set_viewport_size({'width':390,'height':844});w()
    for v in['deseos','regalos','historial']:
        nav(v);assert g.evaluate('document.documentElement.scrollWidth')<=390,v
    nav('deseos')
    # Sin cobertura: se guarda y se envía al volver
    SIN[0]=1;g.locator('[data-d=d5]').click();ck('¿Capricho?');ck('Cerrar');w(1200);assert g.locator('#aviso').is_visible();SIN[0]=0;g.evaluate('DATOS.envia()');w(900);assert H['deseos']['d5']['niv']=='Aleatorio'
    # Enlace que deja de valer: se vuelve a pedir
    K='b'*40;g.evaluate('DATOS.trae()');w(600);assert g.get_by_text('ya no vale').is_visible()
    # Iconos
    h=b.new_page(viewport={'width':512,'height':512});h.set_content('<style>body{margin:0}svg{display:block;width:100vw}</style>'+(raiz/'icono.svg').read_text());h.screenshot(path=raiz/'icono-512.png');h.set_viewport_size({'width':192,'height':192});h.screenshot(path=raiz/'icono-192.png')
    assert not err,err;print('Página: correcto')
