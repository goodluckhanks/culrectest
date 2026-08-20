import { FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, LogIn, ShieldCheck } from 'lucide-react'
import { supabase } from '../lib/supabase'

export function Login() {
  const [email,setEmail] = useState('')
  const [message,setMessage] = useState('')
  const [loading,setLoading] = useState(false)
  const navigate = useNavigate()

  async function submit(e:FormEvent) {
    e.preventDefault(); setLoading(true); setMessage('')
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: window.location.origin + '/dashboard' }
    })
    setMessage(error ? error.message : 'Check your email for your secure sign-in link.')
    setLoading(false)
  }

  return <main className="auth-page">
    <header className="header"><Link to="/" className="header-link"><ArrowLeft size={16}/> CULREC</Link></header>
    <section className="auth-shell"><ShieldCheck className="auth-icon"/><div className="eyebrow">SECURE ACCESS</div><h1>Sign in.</h1><p className="muted">Use the email address registered with your CULREC account.</p>
    <form className="card form" onSubmit={submit}><label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><button className="button primary" disabled={loading}><LogIn size={15}/>{loading?'Sending…':'Send secure sign-in link'}</button>{message&&<div className="notice">{message}</div>}</form>
    <p className="auth-footer">New researcher? <Link to="/register">Create an account</Link></p></section>
  </main>
}
