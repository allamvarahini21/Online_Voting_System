import React, { useEffect, useState } from 'react';
import API from '../api';
import EventCard from '../components/EventCard';

export default function Home() {
  const [events, setEvents] = useState([]);

  useEffect(()=>{
    (async()=>{
      try {
        const { data } = await API.get('/events');
        setEvents(data);
      } catch (e) { console.error(e); }
    })();
  },[]);

  const group = (status) => events.filter(e => e.status === status);

  return (
    <div>
      <h2>Upcoming Events</h2>
      {group('upcoming').length ? group('upcoming').map(ev => <EventCard key={ev._id} event={ev} />) : <p>No upcoming events.</p>}

      <h2>Active Events</h2>
      {group('active').length ? group('active').map(ev => <EventCard key={ev._id} event={ev} />) : <p>No active events.</p>}

      <h2>Past Events</h2>
      {group('past').length ? group('past').map(ev => <EventCard key={ev._id} event={ev} />) : <p>No past events.</p>}
    </div>
  );
}
