'use client';

import { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  QueryDocumentSnapshot,
} from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { db, auth } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import TaskCard from '@/components/TaskCard';
import NewTaskModal from '@/components/NewTaskModal';

interface Task {
  id: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  completed: boolean;
  createdAt: number;
}

type SortKey = 'createdAt' | 'dueDate' | 'priority';
type Filter = 'all' | 'active' | 'completed';

const priorityOrder = { high: 0, medium: 1, low: 2 };

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  );
}

function Dashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [sort, setSort] = useState<SortKey>('createdAt');
  const [filter, setFilter] = useState<Filter>('all');

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'tasks'),
      where('uid', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, (snap) => {
      setTasks(
        snap.docs.map((d: QueryDocumentSnapshot) => ({
          id: d.id,
          ...(d.data() as Omit<Task, 'id'>),
        }))
      );
      setLoading(false);
    });
    return () => unsub();
  }, [user]);

  const sorted = [...tasks]
    .filter((t) => {
      if (filter === 'active') return !t.completed;
      if (filter === 'completed') return t.completed;
      return true;
    })
    .sort((a, b) => {
      if (sort === 'priority') return priorityOrder[a.priority] - priorityOrder[b.priority];
      if (sort === 'dueDate') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      }
      return (b.createdAt ?? 0) - (a.createdAt ?? 0);
    });

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="dashboard">
      {/* Background glows */}
      <div className="dash-glow dash-glow--1" />
      <div className="dash-glow dash-glow--2" />

      {/* Header */}
      <header className="dash-header">
        <div className="dash-brand">
          <svg width="28" height="28" viewBox="0 0 36 36" fill="none">
            <rect width="36" height="36" rx="10" fill="url(#dLogoGrad)" />
            <path d="M10 18l6 6 10-12" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <defs>
              <linearGradient id="dLogoGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                <stop stopColor="#6366f1" /><stop offset="1" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
          </svg>
          <span className="dash-brand-name">TaskFlow</span>
        </div>

        <div className="dash-header-right">
          <span className="dash-user-email">{user?.email}</span>
          <button
            id="sign-out-btn"
            className="btn-ghost"
            onClick={() => signOut(auth)}
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="dash-main">
        {/* Stats bar */}
        <div className="stats-bar">
          <div className="stat-card">
            <span className="stat-num">{tasks.length}</span>
            <span className="stat-label">Total</span>
          </div>
          <div className="stat-card">
            <span className="stat-num">{tasks.length - completedCount}</span>
            <span className="stat-label">Active</span>
          </div>
          <div className="stat-card">
            <span className="stat-num">{completedCount}</span>
            <span className="stat-label">Done</span>
          </div>
        </div>

        {/* Toolbar */}
        <div className="toolbar">
          <div className="filter-group">
            {(['all', 'active', 'completed'] as Filter[]).map((f) => (
              <button
                key={f}
                className={`filter-btn ${filter === f ? 'filter-btn--active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          <div className="toolbar-right">
            <select
              id="sort-select"
              className="field-input sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
            >
              <option value="createdAt">Sort: Newest</option>
              <option value="dueDate">Sort: Due Date</option>
              <option value="priority">Sort: Priority</option>
            </select>

            <button
              id="new-task-btn"
              className="btn-primary"
              onClick={() => setShowModal(true)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              New Task
            </button>
          </div>
        </div>

        {/* Task list */}
        {loading ? (
          <div className="loading-screen"><div className="spinner" /></div>
        ) : sorted.length === 0 ? (
          <div className="empty-state">
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
              <rect width="64" height="64" rx="16" fill="rgba(99,102,241,0.08)" />
              <path d="M22 32h20M32 22v20" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
            <p className="empty-title">No tasks yet</p>
            <p className="empty-sub">Hit <strong>New Task</strong> to get started.</p>
          </div>
        ) : (
          <div className="task-list">
            {sorted.map((t) => <TaskCard key={t.id} task={t} />)}
          </div>
        )}
      </main>

      {showModal && <NewTaskModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
