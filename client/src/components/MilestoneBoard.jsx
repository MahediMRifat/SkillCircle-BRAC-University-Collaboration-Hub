import { useEffect, useState } from 'react';
import { format } from 'date-fns';


export default function MilestoneBoard({ projectId }){
const [items,setItems]=useState([]);
const [title,setTitle]=useState('');
const [due,setDue]=useState('');


async function load(){
const token = localStorage.getItem('token');
const r = await fetch(`/api/milestones/project/${projectId}`,{ headers:{ Authorization:`Bearer ${token}` }});
const d = await r.json();
if(d.success) setItems(d.milestones);
}


useEffect(()=>{ load(); },[projectId]);


async function add(e){
e.preventDefault();
const token = localStorage.getItem('token');
const r = await fetch('/api/milestones',{
method:'POST', headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${token}` },
body: JSON.stringify({ project_id: projectId, title, due_date: due || null })
});
const d = await r.json();
if(d.success){ setTitle(''); setDue(''); load(); }
}


async function setStatus(id, status){
const token = localStorage.getItem('token');
await fetch(`/api/milestones/${id}`, {
method:'PUT', headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${token}` },
body: JSON.stringify({ status })
});
load();
}


return (
<div>
<h3>Milestones</h3>
<form onSubmit={add} className="row" style={{gap:8}}>
<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="New milestone" required />
<input type="date" value={due} onChange={e=>setDue(e.target.value)} />
<button>Add</button>
</form>
<div>
{items.map(m=>(
<div key={m._id} className={`milestone ${m.status}`}
style={{margin:'10px 0', padding:12, border:'1px solid #eee', borderLeft:`4px solid ${m.status==='completed'?'#27ae60':m.status==='in_progress'?'#f39c12':'#e74c3c'}`, borderRadius:8}}>
<div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
<b>{m.title}</b>
<select value={m.status} onChange={e=>setStatus(m._id,e.target.value)}>
<option value="pending">Pending</option>
<option value="in_progress">In Progress</option>
<option value="completed">Completed</option>
</select>
</div>
{m.due_date && <small>Due {format(new Date(m.due_date),'MMM d, yyyy')}</small>}
</div>
))}
</div>
</div>
);
}