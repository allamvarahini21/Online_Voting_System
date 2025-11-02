import React, { useState } from 'react';
import API from '../api';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const [form, setForm] = useState({ name:'', email:'', password:''});
  const [msg, setMsg] = useState('');
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/auth/register', form);
      setMsg('Registered. Redirecting to login...');
      setTimeout(()=>nav('/login'), 800);
    } catch (err) {
      setMsg(err?.response?.data?.message || 'Error');
    }
  };

  return (
    <div style={{ maxWidth: 480 }}>
      <h2>Register</h2>
      <form onSubmit={submit}>
        <div><label>Name</label><input value={form.name} onChange={e=>setForm({...form, name:e.target.value})} /></div>
        <div><label>Email</label><input value={form.email} onChange={e=>setForm({...form, email:e.target.value})} /></div>
        <div><label>Password</label><input type="password" value={form.password} onChange={e=>setForm({...form, password:e.target.value})} /></div>
        <button type="submit">Register</button>
      </form>
      {msg && <p>{msg}</p>}
    </div>
  );
}
