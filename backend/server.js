const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'cui-events-secret-key-2026';
const DB_PATH = process.env.VERCEL
  ? '/tmp/cui-events-db.json'
  : path.join(__dirname, 'db.json');

const SEED_DATA = {
  users: [
    { id: 'usr-1', username: 'student1', password: 'pass1234', name: 'Muhammad Aayan Dar', role: 'student' },
    { id: 'usr-2', username: 'staff1', password: 'pass1234', name: 'Staff Member', role: 'staff' }
  ],
  events: [
    {
      eventID: 'EVT-101',
      title: 'Intro to AI Workshop',
      location: 'Auditorium A',
      date: '2026-05-15T10:00:00Z',
      seats: 100,
      reserved: 0,
      status: 'Published',
      description: 'Hands-on introduction to Artificial Intelligence and Machine Learning fundamentals.'
    },
    {
      eventID: 'EVT-102',
      title: 'Career Fair 2026',
      location: 'Main Hall',
      date: '2026-05-20T09:00:00Z',
      seats: 250,
      reserved: 0,
      status: 'Published',
      description: 'Annual campus career fair connecting students with top tech employers.'
    },
    {
      eventID: 'EVT-103',
      title: 'Hackathon Kickoff',
      location: 'CS Lab 3',
      date: '2026-05-25T14:00:00Z',
      seats: 5,
      reserved: 0,
      status: 'Published',
      description: '24-hour coding challenge kickoff. Limited seats available!'
    }
  ],
  bookings: []
};

function loadDb() {
  try {
    if (fs.existsSync(DB_PATH)) {
      return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    }
  } catch (err) {
    console.error('Failed to read DB:', err);
  }
  const initial = JSON.parse(JSON.stringify(SEED_DATA));
  saveDb(initial);
  return initial;
}

function saveDb(db) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
  } catch (err) {
    console.error('Failed to write DB:', err);
  }
}

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  const token = authHeader.slice(7);
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ message: `Forbidden: ${role} role required` });
    }
    next();
  };
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'cui-events-backend' });
});

app.post('/api/v1/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(422).json({ message: 'Username and password are required' });
  }
  const db = loadDb();
  const user = db.users.find((u) => u.username === username && u.password === password);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  const accessToken = jwt.sign(
    { id: user.id, username: user.username, name: user.name, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
  res.json({
    accessToken,
    user: { id: user.id, username: user.username, name: user.name, role: user.role }
  });
});

app.get('/api/v1/resources', (req, res) => {
  const db = loadDb();
  const q = (req.query.q || '').toString().trim().toLowerCase();
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 10));

  let filtered = db.events;
  if (q) {
    filtered = filtered.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.eventID.toLowerCase().includes(q)
    );
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const data = filtered.slice(start, start + limit).map((e) => ({
    ...e,
    seatsLeft: e.seats - e.reserved
  }));

  res.json({
    data,
    meta: { page, limit, total, totalPages }
  });
});

app.get('/api/v1/resources/:id', (req, res) => {
  const db = loadDb();
  const event = db.events.find((e) => e.eventID === req.params.id);
  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }
  res.json({
    ...event,
    seatsLeft: event.seats - event.reserved
  });
});

app.post('/api/v1/bookings', authenticate, requireRole('student'), (req, res) => {
  const { eventID, seatsRequested } = req.body || {};
  const seats = Number(seatsRequested ?? 1);

  if (!eventID || !Number.isInteger(seats) || seats < 1) {
    return res.status(422).json({ message: 'Valid eventID and positive integer seatsRequested are required' });
  }

  const db = loadDb();
  const event = db.events.find((e) => e.eventID === eventID);
  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }

  const seatsLeft = event.seats - event.reserved;
  if (seatsLeft < seats) {
    return res.status(409).json({ message: 'No seats left' });
  }

  event.reserved += seats;
  const booking = {
    reservationID: `RES-${Date.now().toString(36).toUpperCase()}`,
    eventID: event.eventID,
    eventTitle: event.title,
    studentID: req.user.id,
    studentUsername: req.user.username,
    seatsRequested: seats,
    status: 'Pending',
    lastUpdate: new Date().toISOString()
  };

  db.bookings.unshift(booking);
  saveDb(db);

  res.status(201).json(booking);
});

app.get('/api/v1/bookings/mine', authenticate, requireRole('student'), (req, res) => {
  const db = loadDb();
  const mine = db.bookings.filter((b) => b.studentID === req.user.id);
  res.json({ data: mine });
});

app.get('/api/v1/bookings', authenticate, requireRole('staff'), (req, res) => {
  const db = loadDb();
  res.json({ data: db.bookings });
});

const ALLOWED_TRANSITIONS = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Completed', 'Cancelled'],
  Completed: [],
  Cancelled: []
};

app.patch('/api/v1/bookings/:id/status', authenticate, requireRole('staff'), (req, res) => {
  const { status } = req.body || {};
  const db = loadDb();
  const booking = db.bookings.find((b) => b.reservationID === req.params.id);
  if (!booking) {
    return res.status(404).json({ message: 'Reservation not found' });
  }

  const allowed = ALLOWED_TRANSITIONS[booking.status] || [];
  if (!allowed.includes(status)) {
    return res.status(422).json({
      message: `Invalid status transition from ${booking.status} to ${status}`
    });
  }

  if (status === 'Cancelled') {
    const event = db.events.find((e) => e.eventID === booking.eventID);
    if (event) {
      event.reserved = Math.max(0, event.reserved - booking.seatsRequested);
    }
  }

  booking.status = status;
  booking.lastUpdate = new Date().toISOString();
  saveDb(db);

  res.json(booking);
});

const PORT = process.env.PORT || 4000;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`CUI Events backend running on http://localhost:${PORT}`);
  });
}

module.exports = app;
