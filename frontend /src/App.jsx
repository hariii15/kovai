import React, { useState, useEffect } from 'react';
import { 
  signInWithPopup, 
  onAuthStateChanged, 
  signOut as fbSignOut 
} from 'firebase/auth';
import { 
  auth, 
  googleProvider, 
  isConfigured 
} from './firebase';
import { 
  CheckSquare, 
  PlusCircle, 
  LogOut, 
  Calendar, 
  Trash2, 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  BarChart3,
  AlertCircle,
  FolderPlus
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function App() {
  // Authentication states
  const [user, setUser] = useState(null);
  const [authToken, setAuthToken] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  // Tasks states
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all', 'pending', 'completed'

  // Task form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium'); // 'low', 'medium', 'high'
  const [dueDate, setDueDate] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Toast notifications state
  const [toasts, setToasts] = useState([]);

  // Add toast alert helper
  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Monitor auth state changes (Firebase)
  useEffect(() => {
    let unsubscribe = () => {};

    if (isConfigured && auth) {
      unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
        if (fbUser) {
          try {
            const token = await fbUser.getIdToken();
            setUser({
              uid: fbUser.uid,
              email: fbUser.email,
              name: fbUser.displayName || fbUser.email.split('@')[0],
              picture: fbUser.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${fbUser.email}`
            });
            setAuthToken(token);
          } catch (e) {
            console.error('Error fetching Firebase ID token:', e);
            addToast('Failed to retrieve authentication token.', 'error');
          }
        } else {
          setUser(null);
          setAuthToken(null);
        }
        setAuthLoading(false);
      });
    } else {
      setAuthLoading(false);
    }

    return () => unsubscribe();
  }, []);

  // Fetch tasks when user auth token changes
  useEffect(() => {
    if (authToken) {
      fetchTasks();
    } else {
      setTasks([]);
    }
  }, [authToken]);

  // Dynamically retrieve the freshest token (Firebase automatically handles background refreshes)
  const getFreshToken = async () => {
    try {
      if (isConfigured && auth.currentUser) {
        return await auth.currentUser.getIdToken();
      }
    } catch (e) {
      console.error('Failed to retrieve fresh token:', e);
    }
    return authToken;
  };

  // REST API: Fetch all tasks
  const fetchTasks = async () => {
    setTasksLoading(true);
    try {
      const token = await getFreshToken();
      if (!token) {
        addToast('Authentication session expired.', 'error');
        return;
      }
      const response = await fetch(`${API_URL}/tasks`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setTasks(data.data);
      } else {
        addToast(data.message || 'Failed to fetch tasks.', 'error');
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
      addToast('Cannot connect to server. Make sure backend is running.', 'error');
    } finally {
      setTasksLoading(false);
    }
  };

  // Google Authentication Sign In
  const handleGoogleSignIn = async () => {
    if (!isConfigured) return;
    try {
      await signInWithPopup(auth, googleProvider);
      addToast('Logged in successfully via Google!');
    } catch (error) {
      console.error('Google Sign In Error:', error);
      addToast(error.message || 'Google authentication failed.', 'error');
    }
  };

  // Sign Out Handler
  const handleSignOut = async () => {
    try {
      if (isConfigured && auth) {
        await fbSignOut(auth);
      }
      setUser(null);
      setAuthToken(null);
      addToast('Logged out successfully.');
    } catch (error) {
      console.error('Sign Out Error:', error);
      addToast('Error signing out.', 'error');
    }
  };

  // REST API: Create Task
  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      addToast('Task title is required.', 'error');
      return;
    }

    setFormSubmitting(true);
    try {
      const token = await getFreshToken();
      if (!token) {
        addToast('Authentication session expired.', 'error');
        return;
      }
      const response = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          priority,
          dueDate: dueDate || null
        })
      });
      
      const data = await response.json();
      if (data.success) {
        setTasks(prev => [data.data, ...prev]);
        addToast('Task created successfully!');
        
        // Reset form
        setTitle('');
        setDescription('');
        setPriority('medium');
        setDueDate('');
      } else {
        addToast(data.message || 'Failed to create task.', 'error');
      }
    } catch (error) {
      console.error('Create task error:', error);
      addToast('Failed to connect to backend server.', 'error');
    } finally {
      setFormSubmitting(false);
    }
  };

  // REST API: Toggle Task Status
  const handleToggleTaskStatus = async (taskId, currentStatus) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    try {
      const token = await getFreshToken();
      if (!token) {
        addToast('Authentication session expired.', 'error');
        return;
      }
      const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: newStatus
        })
      });
      const data = await response.json();
      if (data.success) {
        setTasks(prev => prev.map(t => t.id === taskId ? data.data : t));
        addToast(newStatus === 'completed' ? 'Task marked complete!' : 'Task reopened!');
      } else {
        addToast('Failed to update task status.', 'error');
      }
    } catch (error) {
      console.error('Toggle status error:', error);
      addToast('Failed to update task status.', 'error');
    }
  };

  // REST API: Delete Task
  const handleDeleteTask = async (taskId) => {
    try {
      const token = await getFreshToken();
      if (!token) {
        addToast('Authentication session expired.', 'error');
        return;
      }
      const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setTasks(prev => prev.filter(t => t.id !== taskId));
        addToast('Task deleted successfully.');
      } else {
        addToast('Failed to delete task.', 'error');
      }
    } catch (error) {
      console.error('Delete task error:', error);
      addToast('Failed to delete task.', 'error');
    }
  };

  // Statistics calculation
  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter(t => t.status === 'completed').length;
  const pendingTasksCount = totalTasksCount - completedTasksCount;

  // Filter tasks based on selected tab
  const filteredTasks = tasks.filter(task => {
    if (filter === 'pending') return task.status === 'pending';
    if (filter === 'completed') return task.status === 'completed';
    return true;
  });

  // Loading Screen
  if (authLoading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
        <div className="spinner-text">Preparing your creative workspace...</div>
      </div>
    );
  }

  return (
    <>
      {/* Background radial glow */}
      <div className="bg-gradient-glow" />

      {/* Guest Login Screen */}
      {!user ? (
        <div className="auth-container">
          <div className="auth-card">
            <div className="brand-icon-wrapper">
              <Sparkles size={32} color="white" />
            </div>
            <h1 className="auth-title">Kovai Tasks</h1>
            <p className="auth-subtitle">Elevate your productivity with our elegant, modern workspace.</p>

            {isConfigured ? (
              <button className="btn-google" onClick={handleGoogleSignIn}>
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google logo" />
                Sign in with Google
              </button>
            ) : (
              <div style={{ color: 'var(--text-muted)', fontSize: '13.5px', marginBottom: '20px', background: 'hsla(38, 92%, 50%, 0.05)', border: '1px solid hsla(38, 92%, 50%, 0.2)', padding: '12px', borderRadius: '8px' }}>
                💡 Firebase auth is not configured. Insert your Firebase credentials into a <code>.env</code> file to enable sign-in.
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Authenticated Dashboard Workspace */
        <div className="dashboard-wrapper">
          
          {/* Navigation Bar */}
          <nav className="navbar">
            <div className="nav-brand">
              <div className="nav-brand-icon">
                <Sparkles size={20} />
              </div>
              <span>Kovai Tasks</span>
            </div>
            
            <div className="user-profile">
              <div className="user-info">
                <span className="user-name">{user.name}</span>
                <span className="user-email">{user.email}</span>
              </div>
              <img src={user.picture} alt={user.name} className="user-avatar" />
              <button 
                className="btn-logout" 
                onClick={handleSignOut} 
                title="Sign out from workspace"
              >
                <LogOut size={18} />
              </button>
            </div>
          </nav>

          {/* Quick Statistics Panels */}
          <div className="stats-grid">
            <div className="stat-card stat-total">
              <div>
                <span className="stat-label">Total Assigned</span>
                <span className="stat-value">{totalTasksCount}</span>
              </div>
              <div className="stat-icon-box">
                <BarChart3 size={24} />
              </div>
            </div>

            <div className="stat-card stat-completed">
              <div>
                <span className="stat-label">Completed</span>
                <span className="stat-value">{completedTasksCount}</span>
              </div>
              <div className="stat-icon-box">
                <CheckCircle2 size={24} />
              </div>
            </div>

            <div className="stat-card stat-pending">
              <div>
                <span className="stat-label">Remaining</span>
                <span className="stat-value">{pendingTasksCount}</span>
              </div>
              <div className="stat-icon-box">
                <Clock size={24} />
              </div>
            </div>
          </div>

          {/* Content Layout */}
          <div className="dashboard-content">
            
            {/* Sidebar Creator Panel */}
            <aside className="panel-creator">
              <h2 className="panel-title">
                <FolderPlus size={20} color="var(--primary)" />
                New Task
              </h2>
              
              <form onSubmit={handleCreateTask}>
                <div className="form-group">
                  <label className="form-label">Task Title</label>
                  <input 
                    type="text" 
                    className="form-input"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter short title..."
                    maxLength={100}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description (Optional)</label>
                  <textarea 
                    className="form-textarea"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide details about the task..."
                    maxLength={1000}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Task Priority</label>
                  <div className="priority-selector">
                    <div>
                      <input 
                        type="radio" 
                        id="p-low" 
                        name="priority" 
                        className="priority-option" 
                        checked={priority === 'low'}
                        onChange={() => setPriority('low')}
                      />
                      <label htmlFor="p-low" className="priority-label p-low">Low</label>
                    </div>
                    <div>
                      <input 
                        type="radio" 
                        id="p-med" 
                        name="priority" 
                        className="priority-option"
                        checked={priority === 'medium'}
                        onChange={() => setPriority('medium')}
                      />
                      <label htmlFor="p-med" className="priority-label p-medium">Medium</label>
                    </div>
                    <div>
                      <input 
                        type="radio" 
                        id="p-high" 
                        name="priority" 
                        className="priority-option"
                        checked={priority === 'high'}
                        onChange={() => setPriority('high')}
                      />
                      <label htmlFor="p-high" className="priority-label p-high">High</label>
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Due Date (Optional)</label>
                  <input 
                    type="date" 
                    className="form-input"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn-submit" disabled={formSubmitting}>
                  <PlusCircle size={18} />
                  {formSubmitting ? 'Creating...' : 'Create Task'}
                </button>
              </form>
            </aside>

            {/* Tasks List Section */}
            <main className="tasks-area">
              
              {/* Filter controls bar */}
              <div className="tasks-toolbar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '22px', fontWeight: '600' }}>My Tasks</h2>
                  <span style={{ background: 'hsla(0, 0%, 100%, 0.05)', fontSize: '12px', padding: '2px 8px', borderRadius: '20px', color: 'var(--text-secondary)' }}>
                    {filteredTasks.length} visible
                  </span>
                </div>

                <div className="filter-group">
                  <button 
                    className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                    onClick={() => setFilter('all')}
                  >
                    All
                  </button>
                  <button 
                    className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
                    onClick={() => setFilter('pending')}
                  >
                    Pending
                  </button>
                  <button 
                    className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
                    onClick={() => setFilter('completed')}
                  >
                    Completed
                  </button>
                </div>
              </div>

              {/* Tasks List */}
              {tasksLoading ? (
                <div style={{ textAlign: 'center', padding: '60px 0' }}>
                  <div className="spinner" style={{ width: '36px', height: '36px', margin: '0 auto 12px' }}></div>
                  <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Fetching tasks from in-memory database...</div>
                </div>
              ) : filteredTasks.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">
                    <CheckSquare size={48} strokeWidth={1.5} />
                  </div>
                  <div className="empty-text">No Tasks Found</div>
                  <p className="empty-subtext">
                    {filter === 'all' 
                      ? "Create your first task using the sidebar form to begin organizing your goals!"
                      : `You have no tasks matching the "${filter}" filter.`}
                  </p>
                </div>
              ) : (
                <div className="tasks-list">
                  {filteredTasks.map(task => (
                    <article key={task.id} className={`task-card ${task.status === 'completed' ? 'completed' : ''}`}>
                      <div className="task-main">
                        <label className="task-checkbox-wrapper">
                          <input 
                            type="checkbox" 
                            className="task-checkbox" 
                            checked={task.status === 'completed'}
                            onChange={() => handleToggleTaskStatus(task.id, task.status)}
                          />
                          <span className="task-checkmark"></span>
                        </label>

                        <div className="task-content">
                          <h3 className="task-title">{task.title}</h3>
                          {task.description && <p className="task-desc">{task.description}</p>}
                          
                          <div className="task-meta">
                            <span className={`badge p-${task.priority}`}>
                              {task.priority} Priority
                            </span>
                            {task.dueDate && (
                              <span className="badge b-date">
                                <Calendar size={11} style={{ marginRight: '4px' }} />
                                {new Date(task.dueDate).toLocaleDateString(undefined, {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric'
                                })}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="task-actions">
                        <button 
                          className="btn-action-delete"
                          onClick={() => handleDeleteTask(task.id)}
                          title="Delete Task"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </main>

          </div>
        </div>
      )}

      {/* Floating Notifications System */}
      <div className="toast-container">
        {toasts.map(toast => (
          <div key={toast.id} className="toast" style={{ borderLeftColor: toast.type === 'error' ? 'var(--danger)' : 'var(--success)' }}>
            {toast.type === 'error' ? (
              <AlertCircle size={16} color="var(--danger)" />
            ) : (
              <CheckCircle2 size={16} color="var(--success)" />
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </>
  );
}
