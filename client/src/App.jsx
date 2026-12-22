import { useEffect, useState } from 'react';

const API = 'https://smart-notes-d4rh.onrender.com/api/notes';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState('Loading...');

  async function request(url, options) {
    const res = await fetch(url, options);
    if (!res.ok) throw new Error('Request failed. Please try again.');
    return res.json();
  }

  useEffect(() => {
    request(API)
      .then((data) => { setNotes(data); setStatus(''); })
      .catch((err) => setStatus(err.message));
  }, []);

  async function addNote(e) {
    e.preventDefault();
    setStatus('Saving...');
    try {
      const note = await request(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content }),
      });
      setNotes((old) => [note, ...old]);
      setTitle('');
      setContent('');
      setStatus('');
    } catch (err) {
      setStatus(err.message);
    }
  }

  async function summarise(id) {
    setStatus('Summarising...');
    try {
      const updated = await request(`${API}/${id}/summarise`, { method: 'POST' });
      setNotes((old) => old.map((n) => (n._id === id ? updated : n)));
      setStatus('');
    } catch (err) {
      setStatus(err.message);
    }
  }
    async function deleteNote(id) {
    if (!window.confirm('Delete this note?')) return;
    try {
      await request(`${API}/${id}`, { method: 'DELETE' });
      setNotes((old) => old.filter((n) => n._id !== id));
    } catch (err) {
      setStatus(err.message);
    }
  }

  return (
    <main>
      <h1>Smart Notes</h1>
      <form onSubmit={addNote}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" required />
        <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write your note" required />
        <button>Add note</button>
      </form>
      <p>{status}</p>
      {notes.map((n) => (
        <article key={n._id}>
          <h2>{n.title}</h2>
          <p>{n.content}</p>
          {n.summary && <p><strong>Summary:</strong> {n.summary}</p>}
                    
          <button
            disabled={status === 'Summarising...'}
            onClick={() => summarise(n._id)}
          >
            {status === 'Summarising...' ? 'Please wait...' : 'Summarise'}
          </button>
          <button onClick={() => deleteNote(n._id)}>Delete</button>
        </article>
       
      ))}
    </main>
  );
}