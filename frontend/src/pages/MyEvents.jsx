import React, { useEffect, useState } from 'react';
import API from '../api';
import { getCurrentUser } from '../utils/auth';
import EventCard from '../components/EventCard';

export default function MyEvents() {
  const [events, setEvents] = useState([]);
  const user = getCurrentUser();

  useEffect(()=>{
    (async()=>{
      try {
        const { data } = await API.get('/events');
        const myId = user?.id;
        const myEvents = data.filter(ev => (ev.registrations || []).some(r => r === myId || r === (myId?.toString())));
        setEvents(myEvents);
      } catch (err) {
        console.error(err);
      }
    })();
  },[user]);

  const upcoming = events.filter(e => e.status === 'upcoming');
  const activeNotVoted = events.filter(e => e.status === 'active' && !(e.votes||[]).some(v => v.userId === user.id || v.userId === (user.id?.toString())));
  const pastWithVote = events.filter(e => e.status === 'past' && (e.votes||[]).some(v => v.userId === user.id || v.userId === (user.id?.toString())) );

  return (
    <div>
      <h2>My Registered Upcoming Events</h2>
      {upcoming.length ? upcoming.map(ev => <EventCard key={ev._id} event={ev} />) : <p>No upcoming registrations.</p>}

      <h2>Active Events (you haven't voted)</h2>
      {activeNotVoted.length ? activeNotVoted.map(ev => <EventCard key={ev._id} event={ev} />) : <p>No active events to vote on.</p>}

      <h2>Past Events (Your votes)</h2>
      {pastWithVote.length ? pastWithVote.map(ev => <EventCard key={ev._id} event={ev} />) : <p>No past events with your votes.</p>}
    </div>
  );
}
