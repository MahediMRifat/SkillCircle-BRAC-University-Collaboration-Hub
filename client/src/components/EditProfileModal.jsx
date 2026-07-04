import React, { useState } from 'react';


export default function EditProfileModal({ me, onClose, onUpdated }) {
const [name, setName] = useState(me?.name || '');
const [bio, setBio] = useState(me?.bio || '');
const [location, setLocation] = useState(me?.location || '');
const [interests, setInterests] = useState((me?.interests || []).join(', '));
const [photo, setPhoto] = useState(null);


const token = localStorage.getItem('token') || '';
const jsonHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };


const saveBasics = async () => {
const res = await fetch('/api/users/me', {
method: 'PATCH', headers: jsonHeaders,
body: JSON.stringify({ name, bio, location, interests })
});
const json = await res.json();
if (json.success) onUpdated(json.user);
};


const savePhoto = async () => {
if (!photo) return;
const fd = new FormData();
fd.append('photo', photo);
const res = await fetch('/api/users/me/picture', {
method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd
});
const json = await res.json();
if (json.success) onUpdated(json.user);
};


const saveAll = async () => { await saveBasics(); await savePhoto(); onClose(); };


return (
<div className="modal-backdrop">
<div className="modal-card">
<h3>Edit Profile</h3>
<label>Name</label>
<input value={name} onChange={e => setName(e.target.value)} />
<label>Bio</label>
<textarea value={bio} onChange={e => setBio(e.target.value)} />
<label>Location</label>
<input value={location} onChange={e => setLocation(e.target.value)} />
<label>Interests (comma separated)</label>
<input value={interests} onChange={e => setInterests(e.target.value)} />
<label>Profile Picture</label>
<input type="file" accept="image/*" onChange={e => setPhoto(e.target.files?.[0] || null)} />
<div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
<button className="btn-primary" onClick={saveAll}>Save</button>
<button className="btn-secondary" onClick={onClose}>Cancel</button>
</div>
</div>
</div>
);
}