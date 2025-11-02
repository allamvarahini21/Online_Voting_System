const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Event = require('../models/Event');
const mongoose = require('mongoose');

// Helper to compute status
function eventStatus(ev) {
  const now = new Date();
  if (now < ev.startTime) return 'upcoming';
  if (now >= ev.startTime && now <= ev.endTime) return 'active';
  return 'past';
}

// GET /api/events - all events with statuses and total votes
router.get('/', async (req, res) => {
  try {
    const events = await Event.find().sort({ startTime: 1 }).lean();
    const withStatus = events.map(ev => ({
      ...ev,
      status: eventStatus(ev),
      totalVotes: (ev.votes || []).length
    }));
    res.json(withStatus);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/events - create (protected)
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, startTime, endTime, options } = req.body;
    if (!title || !startTime || !endTime || !options || !Array.isArray(options) || options.length < 2) {
      return res.status(400).json({ message: 'Invalid event data' });
    }
    const ev = await Event.create({
      title,
      description,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      options,
      createdBy: req.user.id
    });
    res.status(201).json(ev);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/events/:id/register - register (protected)
router.post('/:id/register', auth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid event id' });

    const ev = await Event.findById(id);
    if (!ev) return res.status(404).json({ message: 'Event not found' });

    // Already registered?
    if (ev.registrations.some(r => r.toString() === req.user.id)) {
      return res.status(400).json({ message: 'Already registered' });
    }
    ev.registrations.push(req.user.id);
    await ev.save();
    res.json({ message: 'Registered' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/events/:id/vote - submit vote (protected)
router.post('/:id/vote', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { option } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid event id' });

    const ev = await Event.findById(id);
    if (!ev) return res.status(404).json({ message: 'Event not found' });

    const now = new Date();
    if (now < ev.startTime || now > ev.endTime) return res.status(400).json({ message: 'Event not active' });

    // Must be registered
    if (!ev.registrations.some(r => r.toString() === req.user.id)) {
      return res.status(403).json({ message: 'You must register before voting' });
    }

    // Already voted?
    if (ev.votes.some(v => v.userId.toString() === req.user.id)) {
      return res.status(400).json({ message: 'You have already voted' });
    }

    // Option valid?
    if (!ev.options.includes(option)) return res.status(400).json({ message: 'Invalid option' });

    ev.votes.push({ userId: req.user.id, option });
    await ev.save();
    res.json({ message: 'Vote recorded' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
