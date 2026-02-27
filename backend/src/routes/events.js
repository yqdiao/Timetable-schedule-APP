import express from 'express';
import jwt from 'jsonwebtoken';
import { readEvents, writeEvents } from '../config/fileDb.js';

const router = express.Router();

// Generate ID helper
const generateId = () => Date.now().toString() + Math.random().toString(36).substr(2, 9);

router.get('/', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: 'No authentication token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const userId = decoded.userId;

    const events = await readEvents();
    const userEvents = events.filter((e) => e.userId === userId);
    userEvents.sort((a, b) => new Date(a.start) - new Date(b.start));
    res.json(userEvents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: 'No authentication token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const userId = decoded.userId;

    const events = await readEvents();
    const newEvent = {
      _id: generateId(),
      ...req.body,
      userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    events.push(newEvent);
    await writeEvents(events);

    res.status(201).json(newEvent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: 'No authentication token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const userId = decoded.userId;

    const events = await readEvents();
    const eventIndex = events.findIndex(
      (e) => e._id === req.params.id && e.userId === userId
    );

    if (eventIndex === -1) {
      return res.status(404).json({ message: 'Event not found' });
    }

    events[eventIndex] = {
      ...events[eventIndex],
      ...req.body,
      _id: events[eventIndex]._id,
      userId,
      updatedAt: new Date().toISOString(),
    };

    await writeEvents(events);
    res.json(events[eventIndex]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: 'No authentication token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const userId = decoded.userId;

    const events = await readEvents();
    const eventIndex = events.findIndex(
      (e) => e._id === req.params.id && e.userId === userId
    );

    if (eventIndex === -1) {
      return res.status(404).json({ message: 'Event not found' });
    }

    events.splice(eventIndex, 1);
    await writeEvents(events);

    res.json({ message: 'Event deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id/move', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: 'No authentication token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const userId = decoded.userId;

    const events = await readEvents();
    const eventIndex = events.findIndex(
      (e) => e._id === req.params.id && e.userId === userId
    );

    if (eventIndex === -1) {
      return res.status(404).json({ message: 'Event not found' });
    }

    events[eventIndex].start = req.body.start;
    events[eventIndex].end = req.body.end;
    events[eventIndex].updatedAt = new Date().toISOString();

    await writeEvents(events);
    res.json(events[eventIndex]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
