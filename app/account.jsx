"use client";
import React,{useEffect,useState} from "react";
import {Languages,useLocale} from "./locale.jsx";
export default function AccountGate({children}){
 const {lang}=useLocale(), L=(en,es)=>lang==="es"?es:en;
 const [account,setAccount]=useState(undefined), [events,setEvents]=useState([]), [mode,setMode]=useState("login"), [panel,setPanel]=useState(false), [busy,setBusy]=useState(false), [error,setError]=useState("");
 async function request(data){
  setBusy(true);setError("");
  try{
   const r=await fetch("/api/account",data?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)}:{cache:"no-store"});
   const result=await r.json();if(!r.ok)throw Error(result.error);
   setAccount(result.user);setEvents(result.activity||[]);return true;
  }catch(e){setError(e.message); return false;}finally{setBusy(false);}
 }
 useEffect(()=>{request()},[]);
 const submit=(action)=>async e=>{
  e.preventDefault();const form=e.currentTarget;const data=Object.fromEntries(new FormData(form));
  if(await request({action,...data}))form.reset();
 };
 if(account===undefined)return <div className="account-loading"><p>{L("Checking your session…","Comprobando sesión…")}</p>{error&&<button onClick={()=>request()}>{L("Retry","Reintentar")}</button>}</div>;
 if(!account)return <section className="auth-shell"><div className="auth-cover"><span className="auth-mark">A</span><h1>Axle</h1><p>{L("Fleet inspections","Inspección de flotas")}</p><div className="auth-divider"/><p>{L("Your secure workspace, connected and organized.","Tu espacio de trabajo seguro, conectado y organizado.")}</p></div><div className="auth-form"><Languages/><h2>{mode==="login"?L("Welcome back","Bienvenido de nuevo"):L("Create your workspace","Crea tu espacio de trabajo")}</h2><form onSubmit={submit(mode)}>{mode==="register"&&<label>{L("Full name","Nombre completo")}<input name="name" autoComplete="name" required maxLength={80}/></label>}<label>{L("Email address","Correo electrónico")}<input name="email" type="email" autoComplete="email" required maxLength={254}/></label><label>{L("Password","Contraseña")}<input name="password" type="password" autoComplete={mode==="register"?"new-password":"current-password"} required minLength={mode==="register"?12:1} maxLength={128}/></label>{mode==="register"&&<small>{L("At least 12 characters.","Mínimo 12 caracteres.")}</small>}{error&&<p role="alert">{error}</p>}<button disabled={busy}>{busy?L("Please wait…","Espera…"):mode==="login"?L("Sign in","Iniciar sesión"):L("Create account","Crear cuenta")}</button></form><button className="lite" onClick={()=>{setMode(mode==="login"?"register":"login");setError("")}}>{mode==="login"?L("Create an account","Crear una cuenta"):L("Back to sign in","Volver al inicio de sesión")}</button></div></section>;
 return <><div className="account-bar"><span><strong>Axle</strong> · {account.name}</span><div><button className="lite" onClick={()=>{setPanel(!panel);setError("")}}>{L("My account","Mi cuenta")}</button><button className="lite" disabled={busy} onClick={()=>request({action:"logout"})}>{L("Sign out","Cerrar sesión")}</button></div></div>{error&&!panel&&<p role="alert">{error}</p>}{panel?<section className="account-panel"><h2>{L("Account settings","Configuración de cuenta")}</h2><p>{account.email}</p><div className="account-columns"><form onSubmit={submit("profile")}><h3>{L("Profile","Perfil")}</h3><label>{L("Name","Nombre")}<input name="name" required defaultValue={account.name} maxLength={80}/></label><button disabled={busy}>{L("Save profile","Guardar perfil")}</button></form><form onSubmit={submit("password")}><h3>{L("Security","Seguridad")}</h3><label>{L("Current password","Contraseña actual")}<input type="password" name="currentPassword" required autoComplete="current-password"/></label><label>{L("New password","Nueva contraseña")}<input type="password" name="password" required minLength={12} maxLength={128} autoComplete="new-password"/></label><button disabled={busy}>{L("Change password","Cambiar contraseña")}</button></form></div>{error&&<p role="alert">{error}</p>}<h3>{L("Recent activity","Actividad reciente")}</h3>{events.map((event,index)=><p className="account-event" key={index}><span>{event.event}</span><time>{new Date(event.occurred_at*1000).toLocaleString(lang==="es"?"es-EC":"en-US")}</time></p>)}<button className="lite" onClick={()=>setPanel(false)}>{L("Return to workspace","Regresar al espacio de trabajo")}</button></section>:children}</>;
}
