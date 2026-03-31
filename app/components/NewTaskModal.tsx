'use client';

import { useState, FormEvent } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';

interface Props {
  onClose: () => void;
}

export default function NewTaskModal({ onClose }: Props) {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [dueDate, setDueDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) { setError('Title is required.'); return; }
    setSaving(true);
    setError('');
    try {
      await addDoc(collection(db, 'tasks'), {
        uid: user?.uid,
        title: title.trim(),
        description: description.trim(),
        priority,
        dueDate: dueDate || null,
        completed: false,
        createdAt: serverTimestamp(),
      });
      setSuccess(true);
      setTimeout(() => {
        setTitle(''); setDescription(''); setPriority('medium'); setDueDate('');
        setSuccess(false);
        onClose();
      }, 900);
    } catch {
      setError('Failed to save task. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">New Task</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="field">
            <label className="field-label" htmlFor="task-title">Title <span className="required">*</span></label>
            <input
              id="task-title"
              className="field-input"
              type="text"
              placeholder="What needs to be done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="task-desc">Description</label>
            <textarea
              id="task-desc"
              className="field-input field-textarea"
              placeholder="Add details (optional)..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label className="field-label" htmlFor="task-priority">Priority</label>
              <select
                id="task-priority"
                className="field-input field-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
              >
                <option value="high">🔴 High</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="task-due">Due Date</label>
              <input
                id="task-due"
                className="field-input"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          {error && <p className="form-error">{error}</p>}

          <button
            type="submit"
            className={`btn-primary ${success ? 'btn-success' : ''}`}
            disabled={saving}
          >
            {success ? '✓ Saved!' : saving ? 'Saving…' : 'Save Task'}
          </button>
        </form>
      </div>
    </div>
  );
}
