import Head from 'next/head'
import {useEffect,useState} from 'react'
import {upload} from '@vercel/blob/client'

const url='/api/allma'
export async function getServerSideProps({req,res}){
 const {authorized}=await import('../../lib/session')
 res.setHeader('Cache-Control','private, no-store')
 if(!authorized(req))return {redirect:{destination:'/allmacorp',permanent:false}}
 return {props:{}}
}
export default function Archivo(){
 const [docs,setDocs]=useState(null),[status,setStatus]=useState('Cargando…'),[busy,setBusy]=useState(false),[query,search]=useState('')
 async function load(){
  const r=await fetch(url,{cache:'no-store'})
  if(r.status===401){setDocs(null);setStatus('Sesión finalizada. Vuelve a ingresar en la biblioteca.');return}
  if(r.status===503){setStatus('El archivo privado está pendiente de activación en Vercel.');return}
  if(!r.ok)throw Error('No se pudo consultar el archivo.')
  setDocs(await r.json());setStatus('')
 }
 useEffect(()=>{load().catch(()=>setStatus('No se pudo conectar. Vuelve a intentarlo.'))},[])
 async function submit(e){
  e.preventDefault()
  const form=e.currentTarget,fields=new FormData(form)
  setBusy(true);setStatus('')
  try{
   const file=fields.get('pdf')
   if(file.size>25*1024*1024)throw Error('El PDF supera los 25 MB.')
   if(!/\.pdf$/i.test(file.name)||await file.slice(0,5).text()!=='%PDF-')throw Error('Selecciona un PDF válido.')
   const name=file.name.slice(0,-4).normalize('NFC').replace(/[^\p{L}\p{N} _().-]/gu,'_').slice(0,140)||'Documento'
   const path='allma/'+fields.get('type')+'/'+crypto.randomUUID().replaceAll('-','')+'-'+name+'.pdf'
   setStatus('Subiendo PDF…')
   await upload(path,file,{access:'private',handleUploadUrl:url,headers:{'X-Allma':'1'},contentType:'application/pdf'})
   form.reset();search('');await load();setStatus('PDF guardado.')
  }catch(err){setStatus(err.message.startsWith('Vercel')?'No se pudo subir el PDF. Verifica tu sesión y la conexión.':err.message)}
  finally{setBusy(false)}
 }
 return <><Head><title>ALLMA · Archivo privado</title><meta name="robots" content="noindex"/></Head>
 <style jsx global>{`
 @font-face{font-family:M;src:url(/allmacorp/m.woff2)}
 *{box-sizing:border-box}body{margin:0;color:#39273a;font:14px M,Arial;padding:32px 1px}
 h2{font-size:22px;font-weight:450;margin:0}form,section,a{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:15px 0}
 section,a{justify-content:space-between}input,select,button{padding:12px 16px;font:inherit;max-width:100%;border:1px solid #dedbe0;border-radius:6px;color:inherit;background:white}
 button{background:#46223f;color:white;border:none;cursor:pointer;border-radius:32px}
 button:disabled{opacity:.55}a{border-top:1px solid #dedbe0;padding:16px 0;text-decoration:none;color:inherit;overflow-wrap:anywhere}
 small,p{color:#705773;line-height:1.55}input[type=search]{width:100%}
 `}</style>
 <section><h2>Archivo de miembros</h2></section>
 {docs&&<><p>Comparte documentos con el equipo · PDF de hasta 25 MB</p>
 <form onSubmit={submit}><select name="type" aria-label="Categoría"><option>Referencia</option><option>Investigación</option></select><input name="pdf" type="file" accept=".pdf,application/pdf" aria-label="PDF" required/>
 <button disabled={busy}>Subir PDF</button></form></>}
 <p role="status">{status}</p>
 {docs&&<><input type="search" placeholder="Buscar por nombre o categoría" value={query} onChange={e=>search(e.target.value)}/>
 {!docs.length&&<p>Aún no hay documentos compartidos.</p>}
 {docs.filter(d=>(d.name+' '+d.type).toLowerCase().includes(query.toLowerCase())).map(d=><a target="_blank" rel="noopener" key={d.path} href={url+'?file='+encodeURIComponent(d.path)}>{d.name}<small>{d.type} · {Math.ceil(d.size/1024)} KB ↗</small></a>)}</>}
 </>
}
