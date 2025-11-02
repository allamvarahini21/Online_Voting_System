import React from 'react';
import { Link } from 'react-router-dom';

export default function EventCard({ event }) {
  return (
    <div style={{ border: '1px solid #eee', padding: 12, marginBottom: 8 }}>
      <h3>{event.title}</h3>
      <p>{event.description}</p>
      <p>
        <strong>Start:</strong> {new Date(event.startTime).toLocaleString()} <br/>
        <strong>End:</strong> {new Date(event.endTime).toLocaleString()}
      </p>
      <p><strong>Status:</strong> {event.status} · <strong>Total votes:</strong> {event.totalVotes || 0}</p>
      <Link to={`/events/${event._id}`}>View</Link>
    </div>
  );
}
