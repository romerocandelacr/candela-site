// Regenerate the initial HTML after changing the book data.
const fs=require('node:fs'),vm=require('node:vm')
const root='public/allmacorp/'
const read=name=>fs.readFileSync(root+name,'utf8')
const main={},nav={classList:{remove(){}}}
const document={documentElement:{classList:{add(){}}},querySelector:q=>q==='main'?main:q==='nav'?nav:{close(){}},querySelectorAll:()=>[]}
vm.runInNewContext(read('app.js')+`
main.innerHTML+=books.map(([name,sub],i)=>'<article class="fallback" id="libro/'+(i+1)+'"><a href="#biblioteca">← Biblioteca de marca</a><h2>ALLMA '+name+'</h2>'+sub+chapters.map((chapter,j)=>'<details><summary>'+num(j)+' · '+chapter+'</summary><small>Pendiente de desarrollo</small><p>'+prompts[j]+'</p></details>').join('')+'</article>').join('')
`,{document,window:{},location:{hash:''}})
const html=read('index.html').replace(/<main>[^]*?<\/main>/,'<main>'+main.innerHTML+'</main>')
fs.writeFileSync(root+'index.html',html)
