import React, { useState } from 'react';
import API from '../api';
import { useNavigate } from 'react-router-dom';

export default function CreateEvent() {
  const [form, setForm] = useState({ title:'', description:'', startTime:'', endTime:'', optionsText:''});
  const [msg, setMsg] = useState('');
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const options = form.optionsText.split(',').map(s => s.trim()).filter(Boolean);
      await API.post('/events', { ...form, options, startTime: form.startTime, endTime: form.endTime });
      nav('/');
    } catch (err) {
      setMsg(err?.response?.data?.message || 'Error creating event');
    }
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <h2>Create Event</h2>
      <form onSubmit={submit}>
        <div><label>Title</label><input value={form.title} onChange={e=>setForm({...form, title:e.target.value})} /></div>
        <div><label>Description</label><textarea value={form.description} onChange={e=>setForm({...form, description:e.target.value})} /></div>
        <div><label>Start Time</label><input type="datetime-local" value={form.startTime} onChange={e=>setForm({...form, startTime:e.target.value})} /></div>
        <div><label>End Time</label><input type="datetime-local" value={form.endTime} onChange={e=>setForm({...form, endTime:e.target.value})} /></div>
        <div><label>Options (comma separated)</label><input value={form.optionsText} onChange={e=>setForm({...form, optionsText:e.target.value})} /></div>
        <button type="submit">Create</button>
      </form>
      {msg && <p>{msg}</p>}
    </div>
  );
}
