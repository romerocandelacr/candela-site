import {get,list} from '@vercel/blob'
import {handleUpload} from '@vercel/blob/client'
import {createHmac,timingSafeEqual} from 'node:crypto'
import {Readable} from 'node:stream'
import {pipeline} from 'node:stream/promises'

export const config={api:{bodyParser:{sizeLimit:'8kb'},responseLimit:false}}
const prefix='allma/'
const valid=/^allma\/(Referencia|Investigación)\/[a-f0-9]{32}-[\p{L}\p{N} _().-]{1,140}\.pdf$/u
const cookie='allma_session'
function equal(a,b){
 const x=Buffer.from(a),y=Buffer.from(b)
 return x.length===y.length && timingSafeEqual(x,y)
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 const post=req.method==='POST'
 if(post && (req.headers['x-allma']!=='1'||req.headers['sec-fetch-site']==='cross-site'))return res.status(403).end()
 const key=process.env.ALLMA_TEAM_KEY
 const session=(value,seconds)=>res.setHeader('Set-Cookie',cookie+'='+value+'; Path=/api/allma; HttpOnly; SameSite=Strict; Max-Age='+seconds+(process.env.VERCEL?'; Secure':''))
 if(post&&req.body?.action==='logout'){session('',0);return res.status(204).end()}
 if(!key||key.length<16||!process.env.BLOB_READ_WRITE_TOKEN)return res.status(503).json({setup:true})
 const sign=t=>createHmac('sha256',key).update('session:'+t).digest('hex')
 if(post&&req.body?.action==='login'){
  if(typeof req.body.key!=='string'||!equal(req.body.key,key))return res.status(401).end()
  const t=String(Date.now()+8*3600000)
  session(t+'.'+sign(t),28800)
  return res.status(204).end()
 }
 const [t,sig]=(req.cookies[cookie]||'').split('.')
 if(!sig||Number(t)<=Date.now()||!equal(sig,sign(t)))return res.status(401).end()
 try{
  if(post){
   const path=req.body?.payload?.pathname
   if(typeof path!=='string'||!valid.test(path))return res.status(400).end()
   const result=await handleUpload({request:req,body:req.body,onBeforeGenerateToken:async()=>({
    allowedContentTypes:['application/pdf'],maximumSizeInBytes:25*1024*1024,allowOverwrite:false,addRandomSuffix:false,validUntil:Date.now()+600000
   })})
   return res.json(result)
  }
  if(req.method!=='GET')return res.status(405).end()
  const path=req.query.file
  if(path!==undefined){
   if(typeof path!=='string'||!valid.test(path))return res.status(400).end()
   const file=await get(path,{access:'private'})
   if(!file?.stream)return res.status(404).end()
   res.setHeader('Content-Type','application/pdf')
   res.setHeader('Content-Disposition',"inline; filename*=UTF-8''"+encodeURIComponent(path.split('/')[2].slice(33)))
   return await pipeline(Readable.fromWeb(file.stream),res)
  }
  const docs=[]
  let cursor
  do{
   const result=await list({prefix,cursor})
   for(const {pathname,size,uploadedAt} of result.blobs){
    if(valid.test(pathname))docs.push({path:pathname,name:pathname.split('/')[2].slice(33),type:pathname.split('/')[1],size,date:uploadedAt})
   }
   cursor=result.cursor
  }while(cursor)
  res.json(docs.sort((a,b)=>b.date-a.date))
 }catch{
  if(!res.headersSent)res.status(502).json({error:'Archivo no disponible'})
  else res.destroy()
 }
}
