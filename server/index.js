const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']); // use Google and Cloudflare DNS

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { GoogleGenAI } = require('@google/genai');
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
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

app.post('/api/notes/:id/summarise', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ error: 'Note not found' });

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Summarise this note in one or two sentences:\n\n${note.content}`,
    });

    note.summary = response.text;
    await note.save();
    res.json(note);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Could not summarise the note' });
  }
});

app.delete('/api/notes/:id', async (req, res) => {
  try {
    const note = await Note.findByIdAndDelete(req.params.id);
    if (!note) return res.status(404).json({ error: 'Note not found' });
    res.json(note);
  } catch (err) {
    res.status(500).json({ error: 'Could not delete the note' });
  }
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`http://localhost:${port}`));
  })
  .catch(err => console.error('Connection failed:', err.message));