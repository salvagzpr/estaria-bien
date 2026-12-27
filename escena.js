// La calle: cielo y tejados según la hora, letrero y papel de regalo de cada persona.
const ESCENA=(()=>{
const azar=s=>()=>(s=(s*16807)%2147483647)/2147483647,HORAS={dia:'#c2274b',tarde:'#8d1f55',noche:'#3a1236'};
let ya='';
function calle(){
  const d=new Date,h=d.getHours()+d.getMinutes()/60,m=h>=8&&h<18.5?'dia':h>=6.5&&h<8||h>=18.5&&h<20.5?'tarde':'noche';if(m==ya)return;ya=m;document.body.dataset.h=m;
  document.querySelector('meta[name=theme-color]').content=m=='dia'?'#5fb4f5':m=='tarde'?'#7a2f7a':'#12103a';
  const r=azar(4242),luz=m!='dia';let t='',v='',x=-6;
  // Tejados: casas de altura distinta, con torre, antenas y ventanas encendidas al caer la tarde.
  for(let i=0;x<800;i++){const w=34+r()*46,y=52+r()*26;t+=i%7==3?`<path d="M${x} 110V40h${w*.6}v70zM${x-3} 41 ${x+w*.3} 12 ${x+w*.6+3} 41z"/><circle cx="${x+w*.3}" cy="10" r="2.4"/>`:i%3==1?`<path d="M${x} 110V${y+12}l${w/2}-16 ${w/2} 16v${98-y}z"/>`:`<path d="M${x} 110V${y}h${w}v${110-y}z"/><path d="M${x+w*.7} ${y}v-13m-6 3h12m-10 4h8" stroke="currentColor" stroke-width="1.6"/>`;
    if(luz)for(let k=0;k<3;k++)if(r()>.4)v+=`<rect x="${x+7+k*w/4}" y="${y+20+r()*8}" width="5" height="7"/>`;x+=i%7==3?w*.6:w}
  document.querySelector('#cielo').innerHTML=(m=='noche'?Array.from({length:40},()=>`<circle cx="${r()*800}" cy="${r()*64}" r="${.5+r()}" fill="#fff" opacity="${.4+r()*.6}"/>`).join(''):m=='dia'?'<g fill="#fff" class="nube"><path d="M150 34q4-15 20-12 10-12 24-2 17-1 15 14zM470 24q3-10 14-8 8-9 17-1 12-1 11 9z"/></g>':'')+`<circle cx="${m=='noche'?318:300}" cy="${m=='tarde'?58:28}" r="${m=='noche'?13:18}" fill="${m=='noche'?'#fff3dc':m=='tarde'?'#ffd08a':'#ffe066'}"/><g class="tej" fill="currentColor">${t}</g><g fill="#ffc53a">${v}</g>`;
}
// Papel de regalo: sale siempre igual para el mismo nombre.
const PAPEL=[['#e8402f','#ffd034'],['#2746c7','#ff8fb0'],['#0f8a78','#fff3dc'],['#ffb81f','#c2274b'],['#7a3fc4','#5fd6bf'],['#ff8fb0','#3a1236'],['#1a2158','#ffb81f'],['#8ecbff','#e0342b']],
MOTIVO=[c=>`<path d="M-4 16 16-4M4 28 28 4" stroke="${c}" stroke-width="6"/>`,c=>`<circle cx="6" cy="6" r="4" fill="${c}"/><circle cx="18" cy="18" r="4" fill="${c}"/>`,c=>`<path d="M0 8l6-6 6 6 6-6 6 6M0 20l6-6 6 6 6-6 6 6" fill="none" stroke="${c}" stroke-width="3.4"/>`,c=>`<path d="M12 3v18M3 12h18" stroke="${c}" stroke-width="4.4"/>`,c=>`<path d="M12 3 21 20H3z" fill="${c}"/>`,c=>`<path d="M12 21Q-2 11 6 5q4-2 6 3 2-5 6-3 8 6-6 16z" fill="${c}"/>`];
const papel=n=>{const k=[...String(n).toLowerCase()].reduce((a,c)=>(a*31+c.charCodeAt())%9973,7),[a,b]=PAPEL[k%PAPEL.length],m=MOTIVO[(k>>3)%MOTIVO.length](b);return{a,b,m,css:`background:${a} url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24">${m}</svg>`)}")`}};
let np=0;
function paquete(n){const p=papel(n),i='pp'+(++np);return`<svg viewBox="0 0 120 120" class="dib" aria-hidden="true"><defs><pattern id="${i}" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="${p.a}"/>${p.m}</pattern></defs><path d="M12 44h96v70H12z" fill="url(#${i})"/><path d="M6 32h108v18H6z" fill="url(#${i})"/><path d="M6 46h108v5H6z" fill="#2a1030" opacity=".25"/><path d="M52 32h16v82H52z" fill="${p.b}"/><path d="M60 32Q30 34 27 17 31 2 60 32 89 2 93 17q-3 17-33 15z" fill="${p.b}" stroke="#2a1030" stroke-opacity=".35" stroke-width="2"/></svg>`}
calle();setInterval(calle,3e5);
return{papel,paquete,caja:'<svg viewBox="0 0 120 120" class="tapa" aria-hidden="true"><path d="M8 66h104v48H8z" fill="#c98a4b"/><path d="M8 66h104v9H8z" fill="#8f5c31"/><path d="M8 66-2 54h38l10 12zM112 66l10-12H84L74 66z" fill="#e0ab72"/><path d="M52 75h16v39H52z" fill="#fff3dc" opacity=".8"/></svg>'};
})();
