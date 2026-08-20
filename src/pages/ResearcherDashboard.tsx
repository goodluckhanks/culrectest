import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { ArrowRight, CheckCircle2, Clock3, FilePlus2, LogOut, ShieldCheck } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import { useEffect, useState } from 'react'

export function ResearcherDashboard() {
  const { user, signOut } = useAuth()
  const [profile,setProfile]=useState<any>(null)
  const [apps,setApps]=useState<any[]>([])
  useEffect(()=>{ if(user){ supabase.from('profiles').select('*').eq('user_id',user.id).single().then(({data})=>setProfile(data)); supabase.from('ethics_applications').select('*').order('updated_at',{ascending:false}).then(({data})=>setApps(data||[])) }},[user])
  const counts = {
    drafts: apps.filter(a=>a.status==='draft').length,
    awaiting: apps.filter(a=>['payment_pending','payment_verification','supervisor_review','hod_review','secretariat_screening'].includes(a.status)).length,
    review: apps.filter(a=>['reviewer_review','committee_review'].includes(a.status)).length,
    approved: apps.filter(a=>['approved','certificate_issued'].includes(a.status)).length
  }
  return <main className="page"><header className="header"><Link to="/" className="brand"><span className="brand-mark">CU</span><span><b>Caleb University</b><small>CULREC Researcher Portal</small></span></Link><div className="user-actions"><span>{profile?.full_name||user?.email}</span><button onClick={signOut}><LogOut size={15}/></button></div></header>
  <section className="dashboard"><div className="dashboard-head"><div><div className="eyebrow">RESEARCHER PORTAL</div><h1>Good to have you here.</h1><p className="muted">Your applications, approvals, payments and certificates in one place.</p></div><Link className="button primary" to="/applications/new"><FilePlus2 size={16}/> New application</Link></div>
  <div className="stats">{([['Drafts',counts.drafts,FilePlus2],['Awaiting approval',counts.awaiting,Clock3],['Under CULREC review',counts.review,Clock3],['Approved',counts.approved,CheckCircle2]] as [string,number,LucideIcon][]).map(([l,v,I])=><div className="stat" key={String(l)}><I/><strong>{String(v)}</strong><span>{String(l)}</span></div>)}</div>
  <section className="card"><div className="section-head"><h2>Recent applications</h2><Link to="/applications">View all <ArrowRight size={14}/></Link></div>{apps.length===0?<div className="empty"><FilePlus2/><h3>No applications yet</h3><p>Start your first research ethics application.</p><Link className="button primary" to="/applications/new">Start application</Link></div>:apps.slice(0,5).map(a=><Link className="application-row" key={a.id} to={`/applications/${a.id}`}><div><small>{a.reference_no}</small><strong>{a.title}</strong><span>{a.status.replaceAll('_',' ')}</span></div><ArrowRight size={15}/></Link>)}</section>
  <div className="security-note"><ShieldCheck size={18}/><span><b>Audit-first workflow</b><small>Every approval, correction, payment verification and certificate action is recorded.</small></span></div>
  </section></main>
}
