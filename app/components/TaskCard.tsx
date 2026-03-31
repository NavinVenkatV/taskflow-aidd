'use client';

import { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface Task {
  id: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  completed: boolean;
  createdAt: number;
}

const priorityConfig = {
  high:   { label: 'High',   color: '#ef4444', bg: 'rgba(239,68,68,0.12)' },
  medium: { label: 'Medium', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
  low:    { label: 'Low',    color: '#22c55e', bg: 'rgba(34,197,94,0.12)'  },
};

export default function TaskCard({ task }: { task: Task }) {
  const [toggling, setToggling] = useState(false);
  const p = priorityConfig[task.priority] ?? priorityConfig.medium;

  async function toggleCompleted() {
    setToggling(true);
    try {
      await updateDoc(doc(db, 'tasks', task.id), { completed: !task.completed });
    } finally {
      setToggling(false);
    }
  }

  return (
    <div className={`task-card ${task.completed ? 'task-card--done' : ''}`}>
      <label className="task-check" aria-label="Toggle complete">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={toggleCompleted}
          disabled={toggling}
        />
        <span className="task-check__box" />
      </label>

      <div className="task-body">
        <div className="task-header">
          <h3 className={`task-title ${task.completed ? 'task-title--done' : ''}`}>
            {task.title}
          </h3>
          <span
            className="task-priority"
            style={{ color: p.color, background: p.bg }}
          >
            {p.label}
          </span>
        </div>

        {task.description && (
          <p className="task-desc">{task.description}</p>
        )}

        {task.dueDate && (
          <span className="task-due">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            {new Date(task.dueDate).toLocaleDateString('en-US', {
              month: 'short', day: 'numeric', year: 'numeric',
            })}
          </span>
        )}
      </div>
    </div>
  );
}
