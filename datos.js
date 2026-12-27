// Conexión con la hoja privada. Sin enlace personal no hay datos: la página pública está vacía.
// Cada cambio se guarda primero en el dispositivo y después se envía: se puede usar sin cobertura.
const DATOS=(()=>{
const G=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},P=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const lee=t=>{const m=String(t).match(/#enlace=(.+)$/);if(!m)return;let a;try{a=decodeURIComponent(m[1].trim()).split('|')}catch{return}
  if(/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(a[0])&&/^\w{20,}$/.test(a[1]||''))return{u:a[0],k:a[1]}};
const n=lee(location.hash);if(n){P('eb-enlace',n);history.replaceState(null,'',location.pathname+location.search)}
let E=G('eb-enlace'),temp,enviando=false,cambios=0,avisa=()=>{};
const pide=async(op,x)=>{if(!E)throw Error('Falta su enlace personal.');const r=await fetch(E.u,{method:'POST',body:JSON.stringify({k:E.k,op,...x})}).then(r=>r.json());if(!r.ok)throw Error(r.error);return r.r};
const luego=t=>{clearTimeout(temp);temp=setTimeout(envia,t)};
const almacen=h=>{const kd='eb-'+h,kc='eb-cola-'+h;let D=G(kd,{}),cola=G(kc,{});return{todas:()=>Object.values(D),una:id=>D[id],pend:()=>Object.keys(cola).length,
  pon(d){cambios++;d={...d,id:String(d.id)};D[d.id]=d;cola[d.id]=d;const ok=P(kc,cola)&&P(kd,D);luego(700);return ok},
  quita(id){cambios++;delete D[id];cola[id]=null;P(kc,cola);P(kd,D);luego(700)},
  recibe(r){D=Object.fromEntries(r.map(x=>[x.id,x]));for(const[i,d]of Object.entries(cola))if(d)D[i]=d;else delete D[i];P(kd,D)},
  async envia(){for(let l;(l=Object.keys(cola).slice(0,40)).length;){const c=l.map(id=>({id,d:cola[id]})),antes=c.map(x=>JSON.stringify(x.d));await pide('lote',{h,c});l.forEach((id,i)=>{if(JSON.stringify(cola[id])==antes[i])delete cola[id]});P(kc,cola)}}}};
const H={deseos:almacen('deseos'),precios:almacen('precios'),regalos:almacen('regalos')},pend=()=>Object.values(H).reduce((n,h)=>n+h.pend(),0);
const estado=e=>avisa(e?(e.message=='clave'?'clave':pend()?'Cambios guardados en este dispositivo, pendientes de enviar a la hoja.':'Sin conexión con la hoja. Se muestran los últimos datos.'):'');
async function envia(){clearTimeout(temp);if(enviando||!E)return;enviando=true;let err;try{for(const h of Object.values(H))await h.envia()}catch(e){err=e;temp=setTimeout(envia,30000)}enviando=false;if(!err&&pend())luego(50);estado(err)}
return{hay:()=>!!E,...H,pide,envia,pendientes:pend,al(f){avisa=f},
  enlace:()=>E?location.origin+location.pathname+'#enlace='+encodeURIComponent(E.u+'|'+E.k):'',
  conecta(t){const n=lee(t);if(!n)return false;P('eb-enlace',E=n);return true},
  async trae(){if(!E)return;try{let r,n,i=0;do{n=cambios;r=await pide('todo')}while(n!=cambios&&++i<4);if(n==cambios)for(const h in H)H[h].recibe(r[h]||[]);await envia()}catch(e){estado(e)}}}
})();
addEventListener('online',()=>DATOS.envia());
