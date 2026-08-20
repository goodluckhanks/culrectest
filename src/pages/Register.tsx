import { FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { ResearcherType } from '../types'

export function Register() {
  const [type,setType] = useState<ResearcherType>('student')
  const [message,setMessage] = useState('')
  const [loading,setLoading] = useState(false)
  const navigate = useNavigate()

  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault(); setLoading(true); setMessage('')
    const d = new FormData(e.currentTarget)
    const email = String(d.get('email')||'').trim().toLowerCase()
    if (type === 'student' && !email.endsWith('@calebuniversity.edu.ng')) {
      setMessage('Student researchers must use their Caleb University email address.')
      setLoading(false); return
    }
    const { data, error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin + '/dashboard', data: {
        full_name: String(d.get('fullName')),
        researcher_type: type
      }}
    })
    if (error) { setMessage(error.message); setLoading(false); return }
    if (data.user) {
      const { error: profileError } = await supabase.from('profiles').upsert({
        user_id: data.user.id, full_name: String(d.get('fullName')), email,
        researcher_type: type,
        matric_number: type === 'student' ? String(d.get('matricNumber')) : null,
        department: String(d.get('department')),
        programme: type === 'student' ? String(d.get('programme')) : null,
        organisation: type === 'community' ? String(d.get('organisation')||'') : null
      }, { onConflict:'user_id' })
      if (profileError) setMessage(profileError.message)
      else { setMessage('Account created. Check your email for the secure sign-in link.'); setTimeout(()=>navigate('/dashboard'),1200) }
    }
    setLoading(false)
  }

  return <main className="auth-page"><header className="header"><Link to="/" className="header-link"><ArrowLeft size={16}/> CULREC</Link></header>
  <section className="form-shell"><div className="eyebrow">RESEARCHER REGISTRATION</div><h1>Tell us who you are.</h1><p className="muted">The pathway determines the information and approvals required for your application.</p>
  <form className="card form" onSubmit={submit}>
    <label>Researcher class<select value={type} onChange={e=>setType(e.target.value as ResearcherType)}><option value="student">Student researcher</option><option value="community">Community researcher</option></select></label>
    <label>Full name<input name="fullName" required/></label>
    <label>Email address<input name="email" type="email" required placeholder={type==='student'?'name@calebuniversity.edu.ng':'you@example.com'}/></label>
    {type==='student'&&<><label>Matric number<input name="matricNumber" required/></label><label>Programme<input name="programme" required/></label></>}
    <label>Department<input name="department" list="departments" required placeholder="Select or type your department"/><datalist id="departments"><option value="Business Administration"/><option value="Accounting"/><option value="Economics"/><option value="Computer Science"/><option value="Mass Communication"/><option value="Psychology"/><option value="Other"/></datalist></label>
    {type==='community'&&<label>Organisation / community<input name="organisation"/></label>}
    <button className="button primary" disabled={loading}>{loading?'Creating…':'Create researcher account'}</button>
    {message&&<div className="notice"><CheckCircle2 size={15}/>{message}</div>}
  </form></section></main>
}
