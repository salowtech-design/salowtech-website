import { chatReply } from '../tools/chat-service.mjs';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const {requestError,clientIp}=require('../tools/request-guard.js');
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
  if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Method not allowed'});}
  const error=requestError(req,{maxBytes:6000,requireOrigin:false});
  if(error)return res.status(error.status).json({error:error.error});
  const out=await chatReply({method:req.method,origin:req.headers.origin,ip:clientIp(req),body:req.body});
  if(out.status===429)res.setHeader('Retry-After','60');return res.status(out.status).json(out.data);
}
