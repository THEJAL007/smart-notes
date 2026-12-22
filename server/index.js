const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']); // use Google and Cloudflare DNS

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());           // lets the React app call this server
app.use(express.json());   // reads JSON sent in requests

app.get('/', (req, res) => res.send('Server is running'));
const Note = require('./models/Note');

app.post('/api/notes', async (req, res) => {
  try {
    const note = await Note.create(req.body);
    res.status(201).json(note);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/notes', async (req, res) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`http://localhost:${port}`));
  })
  .catch(err => console.error('Connection failed:', err.message));