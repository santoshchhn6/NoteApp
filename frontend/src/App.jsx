import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import './App.css';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [form, setForm] = useState({ id: null, title: '', content: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('http://localhost:3000/api/notes');
      setNotes(data);
    } catch (err) {
      console.error('Failed to fetch notes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNotes(); }, []);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return notes.filter(n =>
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q)
    );
  }, [notes, searchQuery]);

  const handleSubmit = async () => {
    if (!form.title.trim()) return;
    setLoading(true);
    try {
      if (isEditing) {
        await axios.put(`http://localhost:3000/api/notes/${form.id}`, form);
      } else {
        await axios.post('http://localhost:3000/api/notes', form);
      }
      setForm({ id: null, title: '', content: '' });
      setIsEditing(false);
      fetchNotes();
    } catch (err) {
      console.error('Failed to save note:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (note) => {
    setForm({ id: note.id, title: note.title, content: note.content });
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this note?')) return;
    try {
      await axios.delete(`http://localhost:3000/api/notes/${id}`);
      fetchNotes();
    } catch (err) {
      console.error('Failed to delete note:', err);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>📝 Notes</h1>
        <p className="subtitle">Dark, fast, and simple</p>
      </header>

      <main className="app-main">
        <div className="form-card">
          <input
            type="text"
            placeholder="Note title..."
            value={form.title}
            onChange={e => setForm({...form, title: e.target.value})}
            className="input"
          />
          <textarea
            placeholder="Write your note..."
            value={form.content}
            onChange={e => setForm({...form, content: e.target.value})}
            className="textarea"
          />
          <div className="form-actions">
            <button onClick={() => { setForm({id:null, title:'', content:''}); setIsEditing(false); }} className="btn btn-secondary">
              {isEditing ? 'Cancel' : 'Clear'}
            </button>
            <button onClick={handleSubmit} disabled={loading} className="btn btn-primary">
              {loading ? 'Saving...' : isEditing ? 'Update Note' : 'Add Note'}
            </button>
          </div>
        </div>

        <div className="search-bar">
          <input
            type="text"
            placeholder="🔍 Search notes..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="input"
          />
        </div>

        <div className="notes-grid">
          {filteredNotes.length === 0 ? (
            <p className="empty-state">No notes found. Add one above!</p>
          ) : (
            filteredNotes.map(note => (
              <div key={note.id} className="note-card">
                <div className="note-header">
                  <h3 className="note-title">{note.title}</h3>
                  <span className="note-date">
                    {new Date(note.updated_at || note.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="note-content">{note.content}</p>
                <div className="note-actions">
                  <button onClick={() => handleEdit(note)} className="btn btn-small btn-edit">Edit</button>
                  <button onClick={() => handleDelete(note.id)} className="btn btn-small btn-delete">Delete</button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

