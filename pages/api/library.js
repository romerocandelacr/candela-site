import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {authorized,login,setSession} from '../../lib/session'
export const config={api:{bodyParser:{sizeLimit:'4kb'}}}
const types={html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',svg:'image/svg+xml',webp:'image/webp',woff2:'font/woff2',txt:'text/plain'}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store, max-age=0')
 res.setHeader('X-Robots-Tag','noindex, nofollow')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('X-Frame-Options','SAMEORIGIN')
 const file=req.query.asset
 if(typeof file!=='string'||!/^[-\w]+\.[a-z0-9]+$/.test(file))return res.status(404).end()
 const type=types[file.split('.')[1]]
 if(typeof type!=='string')return res.status(404).end()
 let failed=false
 if(req.method==='POST'){
  if(req.headers['sec-fetch-site']==='cross-site'||!req.headers.origin||new URL(req.headers.origin).host!==req.headers.host)return res.status(403).end()
  if(req.body?.action==='logout'){
   setSession(res)
   return res.redirect(303,'/allmacorp#biblioteca')
  }
  const token=await login(req.body?.user,req.body?.password)
  if(token){setSession(res,token);return res.redirect(303,'/allmacorp')}
  failed=true
 }else if(!['GET','HEAD'].includes(req.method))return res.status(405).end()
 if(!authorized(req)||failed){
  if(file!=='index.html')return res.status(401).end()
  const html=await readFile(path.join(process.cwd(),'library','login.html'),'utf8')
  return res.status(failed?401:200).setHeader('Content-Type',types.html).send(html.replace('<!--error-->',failed?'Usuario o contraseña incorrectos.':''))
 }
 try{
  const data=await readFile(path.join(process.cwd(),'library',file))
  res.setHeader('Content-Type',type)
  res.end(data)
 }catch{res.status(404).end()}
}
