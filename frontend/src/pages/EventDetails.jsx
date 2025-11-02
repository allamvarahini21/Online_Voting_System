import React, { useEffect, useState } from 'react';
import API from '../api';
import { useParams } from 'react-router-dom';

export default function EventDetails() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [registered, setRegistered] = useState(false);
  const [voted, setVoted] = useState(null);
  const [msg, setMsg] = useState('');

  useEffect(()=>{
    (async()=>{
      try {
        const { data } = await API.get('/events');
        const ev = data.find(x => x._id === id);
        setEvent(ev);
        const token = localStorage.getItem('token');
        if (token && ev) {
          const uId = JSON.parse(localStorage.getItem('user'))?.id;
          setRegistered(ev.registrations?.some(r => r === uId || r === (uId?.toString())));
          const myVote = (ev.votes || []).find(v => v.userId === uId || v.userId === (uId?.toString()));
          setVoted(myVote?.option || null);
        }
      } catch (err) {
        console.error(err);
      }
    })();
  }, [id]);

  const register = async () => {
    try {
      await API.post(`/events/${id}/register`);
      setRegistered(true);
      setMsg('Registered successfully');
    } catch (err) {
      setMsg(err?.response?.data?.message || 'Error');
    }
  };

  const vote = async (option) => {
    try {
      await API.post(`/events/${id}/vote`, { option });
      setVoted(option);
      setMsg('Vote recorded');
    } catch (err) {
      setMsg(err?.response?.data?.message || 'Error');
    }
  };

  if (!event) return <p>Loading...</p>;

  return (
    <div>
      <h2>{event.title}</h2>
      <p>{event.description}</p>
      <p>Start: {new Date(event.startTime).toLocaleString()}</p>
      <p>End: {new Date(event.endTime).toLocaleString()}</p>
      <p>Status: {event.status}</p>
      <p>Total votes: {(event.votes || []).length}</p>

      {!registered && event.status !== 'past' &&
        <button onClick={register}>Register</button>
      }
      {registered && <p>Registered</p>}

      {event.status === 'active' && registered && !voted &&
        <div>
          <h4>Vote</h4>
          {event.options.map(opt => (
            <div key={opt}>
              <button onClick={()=>vote(opt)}>{opt}</button>
            </div>
          ))}
        </div>
      }

      {voted && <p>You voted: {voted}</p>}
      {msg && <p>{msg}</p>}
    </div>
  );
}
