import { useEffect, useState } from 'react';


export default function ActivityFeed(){
const [items,setItems]=useState([]);


useEffect(()=>{
(async()=>{
try{
const token = localStorage.getItem('token');
const r = await fetch('/api/discovery/trending',{
headers:{ Authorization: `Bearer ${token}` }
});
const d = await r.json();
if(d.success) setItems(d.projects || []);
}catch(e){ console.error(e); }
})();
},[]);


return (
<div className="feed">
<h3>Trending Projects</h3>
<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))',gap:12}}>
{items.map(p=>(
<a key={p._id} href={`/project/${p._id}`} className="card" style={{textDecoration:'none',color:'inherit',background:'#fff',border:'1px solid #eee',padding:12,borderRadius:10}}>
<h4>{p.title}</h4>
<p>{(p.description||'').slice(0,120)}...</p>
<div style={{display:'flex',gap:6,flexWrap:'wrap',marginTop:6}}>
{(p.tags||[]).slice(0,3).map(t=> (
<span key={t} style={{background:'#f1f3f5',padding:'2px 8px',borderRadius:12,fontSize:12}}>#{t}</span>
))}
</div>
</a>
))}
</div>
</div>
);
}