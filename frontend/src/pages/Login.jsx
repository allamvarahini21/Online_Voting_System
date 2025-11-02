import React, { useState } from 'react';
import API from '../api';
import { saveAuth } from '../utils/auth';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [form, setForm] = useState({email:'', password:''});
  const [msg, setMsg] = useState('');
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post('/auth/login', form);
      saveAuth(data.token, data.user);
      nav('/');
    } catch (err) {
      setMsg(err?.response?.data?.message || 'Error');
    }
  };

  return (
    <div style={{ maxWidth: 480 }}>
      <h2>Login</h2>
      <form onSubmit={submit}>
        <div><label>Email</label><input value={form.email} onChange={e=>setForm({...form, email:e.target.value})} /></div>
        <div><label>Password</label><input type="password" value={form.password} onChange={e=>setForm({...form, password:e.target.value})} /></div>
        <button type="submit">Login</button>
      </form>
      {msg && <p>{msg}</p>}
    </div>
  );
}
