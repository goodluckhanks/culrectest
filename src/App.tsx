import { Link, Route, Routes } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { ArrowRight, CheckCircle2, FileText, ShieldCheck, Users, CreditCard, LogIn } from 'lucide-react'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { ResearcherDashboard } from './pages/ResearcherDashboard'
import { NewApplication } from './pages/NewApplication'
import { Applications } from './pages/Applications'
import { ApplicationDetail } from './pages/ApplicationDetail'
import { VerifyCertificate } from './pages/VerifyCertificate'
import { ProtectedRoute } from './components/ProtectedRoute'

function Home() {
  return <main className="page">
    <header className="header">
      <Link to="/" className="brand"><span className="brand-mark">CU</span><span><b>Caleb University</b><small>CULREC Research Ethics Portal</small></span></Link>
      <nav><Link to="/verify">Verify certificate</Link><Link to="/login" className="nav-button"><LogIn size={14}/> Sign in</Link></nav>
    </header>
    <section className="hero">
      <div className="eyebrow">CALEB UNIVERSITY RESEARCH ETHICS COMMITTEE</div>
      <h1>Research governance, built for trust.</h1>
      <p>Submit, track and govern research ethics applications through a clear institutional workflow for student and community researchers.</p>
      <div className="hero-actions"><Link className="button primary" to="/register">Register as researcher <ArrowRight size={16}/></Link><Link className="button secondary" to="/verify">Verify certificate</Link></div>
    </section>
    <section className="feature-grid">
      {([
        [FileText, 'Two researcher pathways', 'Student and community researchers can submit applications using the information appropriate to their category.'],
        [Users, 'Supervisor and HoD route', 'Student applications can move through Supervisor and HoD approval before CULREC screening.'],
        [CreditCard, 'Payment evidence', 'Both researcher classes can upload payment receipts for independent verification.'],
        [ShieldCheck, 'Audit-first governance', 'Decisions, corrections, payment checks and certificates are recorded as workflow events.']
      ] as [LucideIcon,string,string][]).map(([Icon,title,text]) => <article className="feature" key={String(title)}><Icon/><h3>{String(title)}</h3><p>{String(text)}</p></article>)}
    </section>
    <footer className="footer">Caleb University Research Ethics Committee</footer>
  </main>
}

export default function App() {
  return <Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/login" element={<Login/>}/>
    <Route path="/register" element={<Register/>}/>
    <Route path="/verify" element={<VerifyCertificate/>}/>
    <Route path="/dashboard" element={<ProtectedRoute><ResearcherDashboard/></ProtectedRoute>}/>
    <Route path="/applications" element={<ProtectedRoute><Applications/></ProtectedRoute>}/>
    <Route path="/applications/new" element={<ProtectedRoute><NewApplication/></ProtectedRoute>}/>
    <Route path="/applications/:id" element={<ProtectedRoute><ApplicationDetail/></ProtectedRoute>}/>
  </Routes>
}
