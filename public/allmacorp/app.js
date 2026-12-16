const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog'), panel=$('section')
const tabs=['Biblioteca de marca','Arquitectura del ecosistema','Documentos de referencia'], routes=['biblioteca','ecosistema','documentos']
const books=[['Corporación','Manual maestro'],['LAB','Casa de diseño'],['Diseño, Proyectos y Calidad',''],['Constructora, Servicios y Mantenimiento',''],['PRO A','Sistemas y acabados'],['PRO B','Materiales y equipamiento']]
const roles={
 'Diseño, Proyectos y Calidad':'Soluciones estéticas, técnicas y operativas.',
 'Constructora, Servicios y Mantenimiento':'Gestión técnica, mantenimiento y optimización de espacios.',
 'PRO B':'Representación y comercialización de marcas líderes.'
}
const chapters=['Fundamentos y filosofía de marca','Misión, visión y valores','Rol dentro del ecosistema','Público objetivo','Posicionamiento y propuesta de valor','Personalidad e identidad verbal','Identidad visual','Dirección artística','Pilares de comunicación','Aplicaciones de marca']
const prompts=['Definir el propósito y los principios que orientan las decisiones de marca.','Incorporar las formulaciones aprobadas y ejemplos de cómo se expresa cada valor.','Documentar las responsabilidades y los vínculos con las demás marcas.','Identificar los públicos prioritarios, sus necesidades y sus criterios de decisión.','Precisar la promesa de marca y las evidencias que la respaldan.','Describir el tono de voz y reunir ejemplos por canal.','Incorporar los recursos gráficos aprobados y sus reglas de uso. Las portadas son propuestas editoriales provisionales.','Seleccionar referencias de composición, iluminación, materiales y fotografía.','Definir los temas, mensajes y objetivos de comunicación.','Reunir ejemplos aprobados para soportes físicos y digitales.']
const num=i=>String(i+1).padStart(2,'0'), esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'), arrow='<img src="/allmacorp/arrow-up-right.svg" alt="">'
let entries={},list=false
const wave='<svg aria-hidden="true" viewBox="0 0 900 310" preserveAspectRatio="none">'+Array.from({length:115},(_,i)=>{let t=i/114;return `<path d="M0 ${270+t*60} C260 ${285-t*180} 340 ${-170+t*590} 635 ${125+t*80} S910 ${270-t*590} 1050 20"/>`}).join('')+'</svg>'
function row(href,title,sub='',extra=''){return `<a class="row" href="${href}" ${extra}><div>${title}<small>${sub}</small></div>${arrow}</a>`}
function cover(i){let [name,sub]=books[i];return `<a class="book b${i}" style="--x:${i%3*50}%;--y:${i>2?100:0}%" href="#libro/${i+1}"><div><b>ALLMA</b> <span>${name}</span><small>${sub}</small></div><aside>VOL. ${num(i)} <i>${arrow}</i></aside></a>`}
function render(){
 dialog.close?.();$('nav').classList.remove('open')
 let [route,b,c]=location.hash.slice(1).split('/'),i=+b-1,j=+c-1
 let tab=Math.max(0,routes.indexOf(route))
 $('nav').innerHTML=tabs.map((t,k)=>`<a class="${k===tab?'active':''}" href="#${routes[k]}">${t}</a>`).join('')
 const hero=title=>`<div class="hero">${wave}<label>Archivo de identidad</label><h1>${title}<em>.</em></h1></div>`
 if(route==='libro'&&books[i]){
 let name='ALLMA '+books[i][0],id=b+'-'+c,body=entries[id],reading=!!chapters[j]
 main.innerHTML=`<article><a class="back" href="${reading?'#libro/'+b:'#biblioteca'}">← &nbsp; ${reading?name:'Biblioteca de marca'}</a><div class="reader"><div>${cover(i)}</div><div><label>${reading?'Capítulo '+num(j):'Volumen '+num(i)}</label><h2>${reading?chapters[j]:name}</h2>${reading?`<small>● &nbsp; ${body?'Borrador por validar':'Pendiente de desarrollo'}</small><p>${body?esc(body):prompts[j]}</p><div class="bar"><a href="#libro/${b}">Índice</a>${j<9?`<a href="#libro/${b}/${j+2}">Siguiente capítulo →</a>`:''}</div>`:'<div class="bar">Índice interactivo</div>'+chapters.map((t,k)=>row('#libro/'+b+'/'+(k+1),num(k)+'　'+t,entries[b+'-'+(k+1)]?'Por validar':'Por desarrollar')).join('')}</div></div></article>`
 }else if(tab===0){
 main.innerHTML=hero(tabs[0])+`<div class="bar"><div>Libros de marca <sup>${num(books.length-1)}</sup></div><div class="views"><button aria-label="Cuadrícula" aria-pressed="${!list}"><img src="/allmacorp/layout-grid.svg"></button><button aria-label="Lista" aria-pressed="${list}"><img src="/allmacorp/list.svg"></button></div></div><div class="grid ${list?'list':''}">${books.map((_,k)=>cover(k)).join('')}</div>`
 document.querySelectorAll('.views button').forEach((el,k)=>el.onclick=()=>{list=!!k;render()})
 }else if(tab===1)main.innerHTML=hero(tabs[1])+'<article><label>Corporación ALLMA SAC</label><h2>Mapa de marcas</h2><p>Relaciones y jerarquías pendientes de validación estratégica.</p>'+books.map(([n,s],k)=>row('#libro/'+(k+1)+'/3','ALLMA '+n,roles[n]||s||'Rol dentro del ecosistema')).join('')+'</article>'
 else{
 main.innerHTML=hero(tabs[2])+'<iframe title="Archivo de PDF para miembros" src="/allmacorp/archivo" style="border:0;width:100%;height:70vh"></iframe>'
 }
}
function modal(html){panel.innerHTML=html;dialog.showModal()}
$('#menu').onclick=()=>$('nav').classList.toggle('open')
$('#close').onclick=()=>dialog.close()
$('nav').onclick=()=>$('nav').classList.remove('open')
$('#search').onclick=()=>{
 modal('<input type="search" aria-label="Buscar" placeholder="Buscar libros, capítulos"><div id="results"></div>')
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),input=$('input')
 input.focus();input.oninput=()=>{
 let q=norm(input.value.trim()),match=s=>norm(s).includes(q)
 let html=books.map(([n,s],i)=>{let name='ALLMA '+n,link='#libro/'+(i+1)
 return (match(name+' '+s+' '+(roles[n]||''))?row(link,name,s):'')+chapters.map((t,j)=>q&&match(t+' '+(entries[(i+1)+'-'+(j+1)]||''))?row(link+'/'+(j+1),t,name):'').join('')}).join('')
 $('#results').innerHTML=html||'<p>Sin resultados</p>'}
 input.oninput();$('#results').onclick=()=>dialog.close()
}
window.onhashchange=()=>{render();scrollTo(0,0)}
render();document.documentElement.classList.add("ready")
