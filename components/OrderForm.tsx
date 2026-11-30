 "use client";
import { useState } from "react";
export default function OrderForm(){
 const [busy,setBusy]=useState(false),[result,setResult]=useState<string|null>(null),[error,setError]=useState("");
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setError("");
  const form=e.currentTarget; const data=Object.fromEntries(new FormData(form).entries());
  try{
   const res=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
   const json=await res.json(); if(!res.ok) throw new Error(json.error||"Could not place order.");
   setResult(json.order_number);form.reset();
  }catch(err){setError(err instanceof Error?err.message:"Something went wrong.");}
  finally{setBusy(false);}
 }
 if(result) return <div className="success"><h3>Thank you for your order!</h3><p>Your order number is:</p><h2>{result}</h2><p>Meera will review your order and confirm it shortly.</p><button className="btn" onClick={()=>setResult(null)}>Place another order</button></div>;
 return <div className="panel"><p className="notice"><b>Demo site.</b> Please use a made-up name and phone number.</p>
 <form onSubmit={submit}><div className="form-grid">
  <div><label htmlFor="name">Your name</label><input id="name" name="name" required maxLength={80} placeholder="e.g. Aditi Sharma"/></div>
  <div><label htmlFor="phone">Phone number</label><input id="phone" name="phone" required inputMode="tel" pattern="[0-9+ ()-]{8,18}" placeholder="Made-up phone number"/></div>
  <div><label htmlFor="plan">Choose a plan</label><select id="plan" name="plan" required defaultValue=""><option value="" disabled>Select a plan</option><option>Trial Day</option><option>Weekly</option><option>Monthly</option></select></div>
  <div><label htmlFor="start_date">Start date</label><input id="start_date" name="start_date" type="date" required min={new Date().toISOString().slice(0,10)}/></div>
  <div><label htmlFor="area">Delivery area</label><select id="area" name="area" required defaultValue=""><option value="" disabled>Select your area</option>{["Mulund","Thane","Bhandup","Kanjurmarg","Vikhroli"].map(x=><option key={x}>{x}</option>)}</select></div>
  <div className="full"><label htmlFor="note">Optional note</label><textarea id="note" name="note" maxLength={500} placeholder="Landmark, dietary preference, etc."/></div>
  <div className="full"><button className="btn" disabled={busy}>{busy?"Submitting…":"Submit order"}</button>{error&&<p role="alert" style={{color:"#a22"}}>{error}</p>}</div>
 </div></form></div>;
}
