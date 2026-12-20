import { NextResponse } from "next/server";
import { current, register, login, logout, profile, activity, changePassword, ttl } from "../../auth.js";
export const runtime="nodejs";
const key="axle_session";
const json=(data,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"no-store"}});
const token=req=>req.cookies.get(key)?.value;
const sameOrigin=req=>{const origin=req.headers.get("origin"); return !origin || origin===(process.env.APP_ORIGIN || new URL(req.url).origin);};
export async function GET(req){
 const user=current(token(req));
 return json({user,activity:user?activity(token(req)):[]});
}
export async function POST(req){
 if(!sameOrigin(req))return json({error:"Invalid origin."},403);
 if(!req.headers.get("content-type")?.startsWith("application/json"))return json({error:"Expected JSON."},415);
 try{
 const raw=await req.text();
 if(raw.length>4096)return json({error:"Request too large."},413);
 const data=JSON.parse(raw), old=token(req);
 let session;
 if(data.action==="register")session=await register(data);
 else if(data.action==="login")session=await login(data);
 else if(data.action==="logout"){logout(old);const res=json({user:null});res.cookies.delete(key);return res;}
 else if(data.action==="profile"){const user=profile(old,data);return json({user,activity:activity(old)});}
 else if(data.action==="password"){await changePassword(old,data);return json({user:current(old),activity:activity(old)});}
 else return json({error:"Unknown action."},400);
 if(old)logout(old);
 const res=json({user:current(session),activity:activity(session)});
 res.cookies.set(key,session,{httpOnly:true,sameSite:"strict",secure:process.env.COOKIE_SECURE==="true",path:"/",maxAge:ttl});
 return res;
 }catch(e){return json({error:e.status?e.message:"Unable to process request."},e.status||400);}
}
