import React from 'react'
import { Routes, Route, Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { API } from './lib/api'

const AuthContext = React.createContext(null)
export const useAuth = () => React.useContext(AuthContext)

function Provider({ children }){
  const [user,setUser] = React.useState(null)
  const navigate = useNavigate()
  React.useEffect(()=>{ const raw=localStorage.getItem('auth'); if(raw) setUser(JSON.parse(raw).user) },[])
  const login = async (email,password) => { const data = await API('/auth/login', { method:'POST', body: JSON.stringify({ email, password }) }); localStorage.setItem('auth', JSON.stringify(data)); setUser(data.user); navigate('/tickets') }
  const logout = () => { localStorage.removeItem('auth'); setUser(null); navigate('/login') }
  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}
function Protected({ children }){ const { user } = useAuth(); if (!user) return <Navigate to="/login" replace />; return children }
function Nav(){ const { user, logout } = useAuth(); return (<nav><Link className="brand" to="/">SupportDesk</Link>{user && (<><Link to="/tickets">Tickets</Link><Link to="/tickets/new">New Ticket</Link><Link to="/kb">Knowledge Base</Link><Link to="/admin">Admin</Link><button onClick={logout}>Logout</button></>)}</nav>) }

export default function App(){
  return (
    <Provider>
      <Nav />
      <div className="container">
        <Routes>
          <Route path="/" element={<Navigate to="/tickets" replace />}/>
          <Route path="/login" element={<Login/>}/>
          <Route path="/tickets" element={<Protected><Tickets/></Protected>}/>
          <Route path="/tickets/new" element={<Protected><NewTicket/></Protected>}/>
          <Route path="/tickets/:id" element={<Protected><TicketDetail/></Protected>}/>
          <Route path="/kb" element={<KB/>}/>
          <Route path="/kb/:slug" element={<Article/>}/>
          <Route path="/admin" element={<Protected><Admin/></Protected>}/>
        </Routes>
      </div>
    </Provider>
  )
}

function Login(){
  const { login } = useAuth()
  const [email,setEmail]=React.useState('customer@example.com')
  const [password,setPassword]=React.useState('password123')
  const [err,setErr]=React.useState('')
  const onSubmit = async e => { e.preventDefault(); setErr(''); try{ await login(email,password) }catch(e){ setErr(e.message) } }
  return (
    <div className="card" style={{maxWidth:420, margin:'40px auto'}}>
      <h2>Sign in</h2>
      <form className="row" onSubmit={onSubmit}>
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        {err && <div style={{color:'#ffb3b3'}}>{err}</div>}
        <button>Login</button>
      </form>
      <p style={{opacity:.8, marginTop:8}}>Seed users: customer/agent/admin @example.com with password123</p>
    </div>
  )
}

function Tickets(){
  const { user } = useAuth()
  const [items,setItems]=React.useState([])
  const [status,setStatus]=React.useState('')
  const load = async ()=>{ const q = status ? `?status=${encodeURIComponent(status)}` : ''; const data = await API('/tickets'+q); setItems(data) }
  React.useEffect(()=>{ load() },[status])
  return (
    <div>
      <h2>Tickets {user?.role==='customer' ? '(My Tickets)' : '(Queue)'} </h2>
      <div className="card row">
        <select value={status} onChange={e=>setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option>new</option><option>open</option><option>pending</option><option>solved</option><option>closed</option>
        </select>
        <button onClick={load}>Refresh</button>
      </div>
      <div className="card">
        <table className="table"><thead><tr><th>Subject</th><th>Status</th><th>Priority</th><th>Assignee</th><th>Updated</th></tr></thead>
        <tbody>
          {items.map(t=>(
            <tr key={t._id}>
              <td><Link to={`/tickets/${t._id}`}>{t.subject}</Link></td>
              <td><span className="badge">{t.status}</span></td>
              <td>{t.priority}</td>
              <td>{t.assigneeId ? t.assigneeId : '—'}</td>
              <td>{new Date(t.updatedAt).toLocaleString()}</td>
            </tr>
          ))}
        </tbody></table>
      </div>
    </div>
  )
}

function NewTicket(){
  const navigate = useNavigate();
  const [form,setForm]=React.useState({ subject:'', body:'', categoryId:'', tags:'' })
  const [ok,setOk]=React.useState('')
  const [err,setErr]=React.useState('')
  const [submitting,setSubmitting]=React.useState(false)

  const onSubmit = async e => {
    e.preventDefault()
    setOk(''); setErr(''); setSubmitting(true)
    try{
      const payload = {
        subject: form.subject,
        body: form.body,
        ...(form.categoryId ? { categoryId: form.categoryId } : {}),
        tags: form.tags ? form.tags.split(',').map(s=>s.trim()).filter(Boolean) : []
      }
      const created = await API('/tickets', { method:'POST', body: JSON.stringify(payload) })
      setOk('Created ticket')
      setForm({ subject:'', body:'', categoryId:'', tags:'' })
      if (created && created._id) navigate(`/tickets/${created._id}`)
    }catch(e){
      setErr(e.message || 'Failed to create ticket')
    }finally{
      setSubmitting(false)
    }
  }
  return (
    <div>
      <h2>New Ticket</h2>
      <form className="card row" onSubmit={onSubmit}>
        <input placeholder="Subject" value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} required />
        <textarea rows="5" placeholder="Describe the issue" value={form.body} onChange={e=>setForm({...form,body:e.target.value})} required />
        <input placeholder="Category ID (optional)" value={form.categoryId} onChange={e=>setForm({...form,categoryId:e.target.value})} />
        <input placeholder="Tags (comma-separated)" value={form.tags} onChange={e=>setForm({...form,tags:e.target.value})} />
        <button disabled={submitting}>{submitting ? 'Submitting…' : 'Submit'}</button>
        {ok && <div style={{color:'#a7f3d0'}}>{ok}</div>}
        {err && <div style={{color:'#fca5a5'}}>{err}</div>}
      </form>
    </div>
  )
}

function TicketDetail(){
  const { user } = useAuth()
  const { id } = useParams()
  const [data,setData]=React.useState(null)
  const [body,setBody]=React.useState('')
  const [isInternal,setIsInternal]=React.useState(false)
  const load = async ()=> setData(await API('/tickets/'+id))
  React.useEffect(()=>{ load() },[id])

  const add = async ()=>{
    await API(`/tickets/${id}/comments`, { method:'POST', body: JSON.stringify({ body, isInternal }) })
    setBody(''); setIsInternal(false); load()
  }
  const setStatus = async (status)=>{
    await API(`/tickets/${id}`, { method:'PATCH', body: JSON.stringify({ status }) })
    load()
  }

  if(!data) return <div className="card">Loading…</div>
  const t = data.ticket
  const comments = data.comments || []
  return (
    <div>
      <h2>{t.subject}</h2>
      <div className="card">
        <div><b>Status:</b> <span className="badge">{t.status}</span> &nbsp; <b>Priority:</b> {t.priority}</div>
        <div style={{opacity:.85, marginTop:8}}>{t.body}</div>
      </div>

      <div className="card">
        <h3>Conversation</h3>
        <div style={{display:'grid', gap:8}}>
          {comments.map(c=> (
            <div key={c._id} className="card" style={{padding:12}}>
              <div style={{opacity:.8}}>{new Date(c.createdAt).toLocaleString()} {c.isInternal ? <em>(internal)</em> : null}</div>
              <div>{c.body}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>Add Comment</h3>
        <div className="row">
          <textarea rows="4" style={{flex:1}} value={body} onChange={e=>setBody(e.target.value)}/>
          {user?.role !== 'customer' && (
            <label style={{display:'flex',alignItems:'center',gap:6}}>
              <input type="checkbox" checked={isInternal} onChange={e=>setIsInternal(e.target.checked)} /> Internal
            </label>
          )}
          <button onClick={add}>Post</button>
        </div>
        {user?.role !== 'customer' && (
          <div className="row" style={{marginTop:8}}>
            <button onClick={()=>setStatus('open')}>Mark Open</button>
            <button onClick={()=>setStatus('pending')}>Mark Pending</button>
            <button onClick={()=>setStatus('solved')}>Mark Solved</button>
          </div>
        )}
      </div>
    </div>
  )
}

function KB(){
  const [query,setQuery]=React.useState('')
  const [items,setItems]=React.useState([])
  const [err,setErr]=React.useState('')

  const search = async ()=>{
    setErr('')
    try{
      const path = '/articles' + (query ? ('?query='+encodeURIComponent(query)) : '')
      const res = await API(path)
      setItems(Array.isArray(res) ? res : [])
    }catch(e){
      setErr(e.message || 'Failed to load articles')
    }
  }
  React.useEffect(()=>{ search() },[])

  return (
    <div>
      <h2>Knowledge Base</h2>
      <div className="card row">
        <input placeholder="Search articles…" value={query} onChange={e=>setQuery(e.target.value)} />
        <button onClick={search}>Search</button>
      </div>
      {err && <div className="card" style={{color:'#fca5a5'}}>{err}</div>}
      <div className="card">
        {items.length === 0 ? (
          <div>No articles yet. If you haven’t run the seed: <code>cd server && npm run seed</code>.</div>
        ) : (
          <table className="table"><thead><tr><th>Title</th><th>Updated</th></tr></thead>
          <tbody>
            {items.map(a=>(<tr key={a._id}><td><Link to={`/kb/${a.slug}`}>{a.title}</Link></td><td>{new Date(a.updatedAt).toLocaleString()}</td></tr>))}
          </tbody></table>
        )}
      </div>
    </div>
  )
}

function Article(){
  const { slug } = useParams()
  const [a,setA]=React.useState(null)
  React.useEffect(()=>{ API('/articles/'+slug).then(setA) },[slug])
  if(!a) return <div className="card">Loading…</div>
  return (
    <div>
      <h2>{a.title}</h2>
      <div className="card"><div style={{whiteSpace:'pre-wrap'}}>{a.body}</div></div>
    </div>
  )
}

function Admin(){
  const { user } = useAuth()
  const [data,setData]=React.useState(null)
  React.useEffect(()=>{ API('/reports/summary').then(setData) },[])
  if (!user || (user.role!=='admin' && user.role!=='agent')) return <div className="card">Admins/Agents only.</div>
  return (
    <div>
      <h2>Admin Metrics</h2>
      <div className="card">
        <pre>{JSON.stringify(data,null,2)}</pre>
      </div>
    </div>
  )
}
