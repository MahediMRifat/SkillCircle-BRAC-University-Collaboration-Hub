import React, { useEffect, useState } from 'react';


export default function FollowButton({ targetUserId }) {
const [status, setStatus] = useState(null); // null | 'pending' | 'accepted'
const token = localStorage.getItem('token') || '';
const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };


useEffect(() => {
let mounted = true;
const load = async () => {
const res = await fetch(`/api/follows/status/${targetUserId}`, { headers });
if (!res.ok) return;
const json = await res.json();
if (mounted) setStatus(json.status === 'none' ? null : json.status);
};
if (token && targetUserId) load();
return () => { mounted = false; };
}, [token, targetUserId]);


const follow = async () => {
const res = await fetch(`/api/follows/${targetUserId}`, { method: 'POST', headers });
if (res.ok) setStatus('pending');
};
const unfollow = async () => {
const res = await fetch(`/api/follows/${targetUserId}`, { method: 'DELETE', headers });
if (res.ok) setStatus(null);
};


if (!token) return null;
if (status === 'accepted') return <button className="btn-secondary" onClick={unfollow}>Following ✓</button>;
if (status === 'pending') return <button className="btn-disabled" disabled>Requested</button>;
return <button className="btn-primary" onClick={follow}>Follow</button>;
}