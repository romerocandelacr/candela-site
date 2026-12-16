import {randomBytes,scrypt,createPrivateKey,createPublicKey,sign,verify} from 'node:crypto'
import {promisify} from 'node:util'

// The password unlocks a signing key. Only its public verifier is stored.
const salt='d94a9608f78a5ef7fcb853132a497706d5dd3809b02f7071'
const verifier='MCowBQYDK2VwAyEAUKom6xSZGy21Gt5QLwFa5Nqqs9w+ObrwKy3ycKNgj6o='
const pub=createPublicKey({key:Buffer.from(verifier,'base64'),format:'der',type:'spki'})
const duration=8*3600
const cookie='allma_session'
export function setSession(res,value=''){
 res.setHeader('Set-Cookie',cookie+'='+value+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+(value?duration:0)+(process.env.NODE_ENV==='production'?'; Secure':''))
}
export async function login(user,password){
 if(typeof user!=='string'||user.trim()!=='allmaTEAM'||typeof password!=='string'||password.length>256)return ''
 const seed=await promisify(scrypt)(password,salt,32,{N:65536,r:8,p:2,maxmem:128*1024*1024})
 const key=createPrivateKey({key:Buffer.concat([Buffer.from('302e020100300506032b657004220420','hex'),seed]),format:'der',type:'pkcs8'})
 if(createPublicKey(key).export({format:'der',type:'spki'}).toString('base64')!==verifier)return ''
 const payload=(Date.now()+duration*1000)+'.'+randomBytes(16).toString('hex')
 return payload+'.'+sign(null,Buffer.from(payload),key).toString('base64url')
}
export function authorized(req){
 const token=req.cookies[cookie]||''
 if(!/^\d{13}\.[a-f0-9]{32}\.[\w-]{86}$/.test(token))return false
 const [exp,nonce,sig]=token.split('.')
 return Number(exp)>Date.now()&&verify(null,Buffer.from(exp+'.'+nonce),pub,Buffer.from(sig,'base64url'))
}
