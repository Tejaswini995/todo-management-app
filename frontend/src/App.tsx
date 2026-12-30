import { FormEvent, useEffect, useMemo, useState } from 'react';
import { api, Task, User } from './api';

type AuthMode = 'login' | 'register';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [authName, setAuthName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [users, setUsers] = useState<User[]>([]);
  const [showUsers, setShowUsers] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function loadTasks() {
    const result = await api.tasks();
    setTasks(result);
  }

  useEffect(() => {
    const token = localStorage.getItem('todo_token');
    if (!token) return;
    api.me().then(async (current) => { setUser(current); await loadTasks(); })
      .catch(() => localStorage.removeItem('todo_token'));
  }, []);

  async function handleAuth(e: FormEvent) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const result = authMode === 'register'
        ? await api.register({ name: authName, email, password })
        : await api.login({ email, password });
      localStorage.setItem('todo_token', result.accessToken);
      setUser(result.user);
      await loadTasks();
      setPassword('');
    } catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  }

  function logout() {
    localStorage.removeItem('todo_token');
    setUser(null); setTasks([]); setUsers([]); setShowUsers(false);
  }

  async function addTask(e: FormEvent) {
    e.preventDefault(); if (!title.trim()) return;
    setError('');
    try {
      await api.createTask({ title: title.trim(), description: description.trim() || undefined });
      setTitle(''); setDescription(''); await loadTasks();
    } catch (err) { setError((err as Error).message); }
  }

  async function toggleTask(task: Task) {
    try { await api.updateTask(task.id, { completed: !task.completed }); await loadTasks(); }
    catch (err) { setError((err as Error).message); }
  }

  function beginEdit(task: Task) {
    setEditing(task.id); setEditTitle(task.title); setEditDescription(task.description || '');
  }

  async function saveEdit(id: string) {
    try {
      await api.updateTask(id, { title: editTitle.trim(), description: editDescription.trim() });
      setEditing(null); await loadTasks();
    } catch (err) { setError((err as Error).message); }
  }

  async function deleteTask(id: string) {
    if (!window.confirm('Delete this task?')) return;
    try { await api.deleteTask(id); await loadTasks(); }
    catch (err) { setError((err as Error).message); }
  }

  async function loadUsers() {
    try { setUsers(await api.users()); setShowUsers(true); }
    catch (err) { setError((err as Error).message); }
  }

  const visibleTasks = useMemo(() => tasks.filter(task =>
    filter === 'all' || (filter === 'active' ? !task.completed : task.completed)
  ), [tasks, filter]);

  if (!user) return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="brand-mark">✓</div>
        <p className="eyebrow">TASKFLOW WORKSPACE</p>
        <h1>{authMode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p className="muted">A calmer place to organise what matters.</p>
        <form onSubmit={handleAuth} className="auth-form">
          {authMode === 'register' && <label>Your name<input value={authName} onChange={e => setAuthName(e.target.value)} required minLength={2} maxLength={60} /></label>}
          <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
          <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} /></label>
          {error && <p className="error">{error}</p>}
          <button className="primary full" disabled={busy}>{busy ? 'Please wait…' : authMode === 'login' ? 'Sign in' : 'Create account'}</button>
        </form>
        <p className="switch-auth">
          {authMode === 'login' ? 'New to Taskflow?' : 'Already have an account?'}{' '}
          <button className="text-button" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setError(''); }}>
            {authMode === 'login' ? 'Create an account' : 'Sign in'}
          </button>
        </p>
      </section>
    </main>
  );

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="logo"><span className="brand-mark small">✓</span> taskflow</div>
        <div className="side-label">WORKSPACE</div>
        <button className="nav-item active">▦ <span>My tasks</span></button>
        {user.role === 'ADMIN' && <button className="nav-item" onClick={loadUsers}>♙ <span>Users & access</span></button>}
        <div className="sidebar-bottom">
          <div className="avatar">{user.name.slice(0, 1).toUpperCase()}</div>
          <div className="profile"><strong>{user.name}</strong><small>{user.role}</small></div>
          <button className="icon-button" title="Sign out" onClick={logout}>↗</button>
        </div>
      </aside>

      <section className="main-content">
        <header className="topbar">
          <div><p className="eyebrow">YOUR WORKSPACE</p><h1>My tasks</h1></div>
          <div className="user-pill"><span className="online-dot" /> {user.email}</div>
        </header>

        {error && <div className="error-banner">{error}<button onClick={() => setError('')}>×</button></div>}

        {showUsers && user.role === 'ADMIN' && (
          <section className="panel users-panel">
            <div className="section-heading"><div><p className="eyebrow">ADMINISTRATION</p><h2>Registered users</h2></div><button className="secondary" onClick={() => setShowUsers(false)}>Close</button></div>
            {users.map(u => <div className="user-row" key={u.id}><span className="avatar">{u.name[0].toUpperCase()}</span><span><strong>{u.name}</strong><small>{u.email}</small></span><span className="role-tag">{u.role}</span></div>)}
          </section>
        )}

        <section className="stats-grid">
          <div className="stat-card"><span className="stat-icon lavender">▤</span><div><small>Total tasks</small><strong>{tasks.length}</strong></div></div>
          <div className="stat-card"><span className="stat-icon peach">◷</span><div><small>In progress</small><strong>{tasks.filter(t => !t.completed).length}</strong></div></div>
          <div className="stat-card"><span className="stat-icon mint">✓</span><div><small>Completed</small><strong>{tasks.filter(t => t.completed).length}</strong></div></div>
        </section>

        <section className="panel composer">
          <div className="section-heading"><div><p className="eyebrow">MAKE IT HAPPEN</p><h2>Add a task</h2></div><span className="sparkle">✳</span></div>
          <form onSubmit={addTask}>
            <input className="task-title-input" placeholder="What needs to get done?" value={title} onChange={e => setTitle(e.target.value)} maxLength={120} required />
            <div className="composer-bottom"><input placeholder="Add a note (optional)" value={description} onChange={e => setDescription(e.target.value)} maxLength={2000} /><button className="primary" disabled={!title.trim()}>＋ Add task</button></div>
          </form>
        </section>

        <section className="task-section">
          <div className="section-heading task-heading"><div><p className="eyebrow">YOUR LIST</p><h2>Things to focus on</h2></div>
            <div className="filters">{(['all', 'active', 'completed'] as const).map(f => <button key={f} className={filter === f ? 'filter active-filter' : 'filter'} onClick={() => setFilter(f)}>{f[0].toUpperCase() + f.slice(1)}</button>)}</div>
          </div>
          <div className="task-list">
            {visibleTasks.length === 0 ? <div className="empty-state"><span>✧</span><strong>Nothing here yet</strong><p>Add a task above and make today count.</p></div> :
              visibleTasks.map(task => <article className={`task-card ${task.completed ? 'is-complete' : ''}`} key={task.id}>
                <button className={`check ${task.completed ? 'checked' : ''}`} onClick={() => toggleTask(task)} aria-label="Toggle task complete">{task.completed ? '✓' : ''}</button>
                {editing === task.id ? <div className="edit-fields"><input value={editTitle} onChange={e => setEditTitle(e.target.value)} /><input value={editDescription} onChange={e => setEditDescription(e.target.value)} placeholder="Description" /><div><button className="text-button" onClick={() => saveEdit(task.id)}>Save</button><button className="text-button muted-button" onClick={() => setEditing(null)}>Cancel</button></div></div> :
                  <div className="task-copy"><strong>{task.title}</strong>{task.description && <p>{task.description}</p>}<small>{new Date(task.createdAt).toLocaleDateString()}</small></div>}
                {editing !== task.id && <div className="task-actions"><button title="Edit" onClick={() => beginEdit(task)}>✎</button><button title="Delete" onClick={() => deleteTask(task.id)}>⌫</button></div>}
              </article>)
            }
          </div>
        </section>
      </section>
    </main>
  );
}
