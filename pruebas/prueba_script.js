// Prueba del script con una hoja y una red simuladas: node pruebas/prueba_script.js
const fs=require('fs'),assert=require('assert');
class Hoja{constructor(n){this.n=n;this.d=[];this.mr=1000}
 getLastRow(){for(let i=this.d.length;i--;)if((this.d[i]||[]).some(x=>x!==''&&x!==undefined))return i+1;return 0}getLastColumn(){return Math.max(0,...this.d.map(f=>(f||[]).length))}
 getMaxRows(){return this.mr}insertRowsAfter(a,n){this.mr+=n}deleteRow(i){this.d.splice(i-1,1)}setFrozenRows(){}
 getRange(r,c,R=1,C=1){const s=this,o={getValues:()=>Array.from({length:R},(_,i)=>Array.from({length:C},(_,j)=>s.d[r-1+i]?.[c-1+j]??'')),getDisplayValues:()=>o.getValues().map(f=>f.map(String)),setValues:v=>{assert(v.length==R&&v.every(f=>f.length==C));v.forEach((f,i)=>f.forEach((x,j)=>(s.d[r-1+i]??=[])[c-1+j]=x));return o}};for(const k of['setNumberFormat','setFontWeight','setVerticalAlignment'])o[k]=()=>o;return o}}
const L={h:[],getSheetByName:n=>L.h.find(h=>h.n==n)||null,insertSheet(n){const h=new Hoja(n);L.h.push(h);return h}},P={},RED={};
global.SpreadsheetApp={getActive:()=>L,flush(){}};global.PropertiesService={getScriptProperties:()=>({getProperty:k=>P[k]||null,setProperty:(k,v)=>P[k]=v})};
global.Utilities={getUuid:()=>'12345678-1234-1234-1234-123456789012'};global.LockService={getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})};global.ContentService={MimeType:{JSON:1},createTextOutput:t=>({setMimeType:()=>JSON.parse(t)})};
global.UrlFetchApp={fetch:u=>({getResponseCode:()=>RED[u]?200:503,getContentText:()=>RED[u]||''})};
const S=new Function(fs.readFileSync(__dirname+'/../script/Codigo.gs','utf8')+';return{preparar,doPost,doGet,precio_}')();S.preparar();S.preparar();assert.equal(L.h.length,3);
const pide=(op,x)=>S.doPost({postData:{contents:JSON.stringify({k:P.CLAVE,op,...x})}}),lee=(u,h)=>{RED[u]=h;return pide('leer',{u})};
assert.equal(S.doPost({postData:{contents:'{"k":"no","op":"todo"}'}}).error,'clave');assert.deepEqual(S.doGet(),{ok:true});
assert(pide('lote',{h:'deseos',c:[{id:'d1',d:{id:'d1',n:'Botas',niv:'Prioritario',nota:'=1+1'}},{id:'d2',d:{id:'d2',n:'Gorra'}},{id:'mal id',d:{}}]}).ok);
let r=pide('todo').r;assert.deepEqual([r.deseos.length,r.deseos[0].nota,r.regalos.length],[2,'=1+1',0]);
pide('lote',{h:'deseos',c:[{id:'d1',d:null},{id:'d2',d:{id:'d2',n:'Gorra 2'}}]});r=pide('todo').r;assert.deepEqual(r.deseos,[{id:'d2',n:'Gorra 2'}]);assert(!pide('lote',{h:'constructor',c:[]}).ok);
for(const[a,b]of[['1.234,56 €','1234.56'],['1,234.56','1234.56'],['59,9','59.90'],[59.9,'59.90'],['1.234.567','' ],['gratis',''],['1,299','1299.00'],['1.299 €','1299.00']])assert.equal(S.precio_(a),b,a);
const ld=o=>`<script type="application/ld+json">${JSON.stringify(o)}</script>`;
r=lee('https://t.es/1',ld({'@graph':[{'@type':'BreadcrumbList'},{'@type':'Product',name:'Botas &amp; m&aacute;s',image:['http://t.es/a.jpg'],offers:[{'@type':'Offer',price:'129,95',priceCurrency:'EUR'}]}]})+'<meta property="og:site_name" content="Tienda">').r;assert.deepEqual(r,{n:'Botas & más',img:'https://t.es/a.jpg',p:'129.95',tienda:'Tienda',url:'https://t.es/1'});
r=lee('https://t.es/2',ld({'@type':'Product',name:'X',offers:{'@type':'AggregateOffer',lowPrice:10,priceCurrency:'USD'}})).r;assert.deepEqual([r.p,r.otra],['','10.00 USD']);
r=lee('https://www.t.es/3','<title>Solo título</title><meta property="product:price:amount" content="20.5"><meta property="product:price:currency" content="EUR">').r;assert.deepEqual([r.n,r.p,r.tienda],['Solo título','20.50','t.es']);
assert(!lee('https://t.es/5','<title>Client Challenge</title>').ok);assert.equal(lee('https://t.es/6','<title>Y</title><meta property="og:site_name" content="https://t.es/">').r.tienda,'t.es');assert(!lee('https://t.es/4','<title>Amazon.es</title>').ok);assert(!pide('leer',{u:'https://t.es/no'}).ok);assert(!pide('leer',{u:'http://127.0.0.1/'}).ok);
console.log('Script: correcto');
