import UserModel from '../models/user.model.js';
import {getToken} from '../utils/token.js';
const cookie=()=>({httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:process.env.NODE_ENV==='production'?'none':'lax',path:'/'});
export async function googleAuth(req,res){
 const token=req.body?.idToken;
 if(typeof token!=='string'||token.length>10000)return res.status(401).json({message:'Identity token required'});
 try{const r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+encodeURIComponent(process.env.FIREBASE_API_KEY),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:token}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)return res.status(401).json({message:'Invalid identity'});
 const u=(await r.json()).users?.[0];if(!u?.emailVerified||!u.email||u.disabled)return res.status(401).json({message:'Verified email required'});
 const user=await UserModel.findOneAndUpdate({email:u.email.toLowerCase()},{$setOnInsert:{name:u.displayName||u.email}},{upsert:true,new:true,setDefaultsOnInsert:true});
 res.cookie('token',await getToken(user._id),{...cookie(),maxAge:7*86400000});return res.json(user);
 }catch{return res.status(503).json({message:'Login unavailable'});}}
export function logOut(req,res){res.clearCookie('token',cookie());return res.json({message:'Logged out'});}
