import { FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, FileText, UploadCloud } from 'lucide-react'
import { supabase } from '../lib/supabase'

export function NewApplication(){
 const [loading,setLoading]=useState(false);const [message,setMessage]=useState('');const navigate=useNavigate()
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setLoading(true);setMessage('');const d=new FormData(e.currentTarget);const {data:{user}}=await supabase.auth.getUser();if(!user){setMessage('Please sign in again.');setLoading(false);return}
 const {data:profile}=await supabase.from('profiles').select('id,researcher_type').eq('user_id',user.id).single();if(!profile){setMessage('Researcher profile not found.');setLoading(false);return}
 const ref='CULREC-'+new Date().getFullYear()+'-'+Math.random().toString(36).slice(2,8).toUpperCase()
 const {data,error}=await supabase.from('ethics_applications').insert({reference_no:ref,researcher_id:profile.id,title:String(d.get('title')),protocol_summary:String(d.get('summary')),status:'payment_pending'}).select().single()
 if(error)setMessage(error.message);else navigate(`/applications/${data.id}`);setLoading(false)}
 return <main className="page"><header className="header"><Link to="/dashboard" className="header-link"><ArrowLeft size={16}/> Dashboard</Link><span className="header-title">New application</span></header><section className="form-shell"><div className="eyebrow">NEW ETHICS APPLICATION</div><h1>Start your submission.</h1><p className="muted">Complete the research details first. Payment evidence and the appropriate academic approval route follow.</p><form className="card form" onSubmit={submit}><label>Research title<input name="title" required placeholder="Full title of the proposed research"/></label><label>Protocol summary<textarea name="summary" rows={9} required placeholder="Briefly describe the research, participants, methods and ethical considerations."/></label><div className="upload-note"><FileText size={18}/><span><b>Next: payment evidence</b><small>After creating the application, upload the payment receipt, reference and payment date. Student applications then route to Supervisor and HoD approval.</small></span></div><button className="button primary" disabled={loading}>{loading?'Creating…':'Create application'}</button>{message&&<div className="notice">{message}</div>}</form></section></main>
}
