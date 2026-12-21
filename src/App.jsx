import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCheck,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  CornerDownLeft,
  Edit3,
  LogOut,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from './supabase';

const friendlyAuthError = (error, mode) => {
  const message = (error?.message || '').toLowerCase();
  if (message.includes('already') || error?.code === 'user_already_exists') {
    return 'An account with this email may already exist. Try signing in instead.';
  }
  if (message.includes('invalid login credentials') || message.includes('invalid_credentials')) {
    return 'That email and password do not match. Check them and try again.';
  }
  if (message.includes('email not confirmed')) {
    return 'Your email has not been confirmed yet. Check your inbox for the confirmation link.';
  }
  if (message.includes('password')) {
    return 'Please use a password that meets the password requirements.';
  }
  if (message.includes('rate limit')) {
    return 'Too many attempts. Please wait a moment before trying again.';
  }
  if (mode === 'signup' && message.includes('database')) {
    return 'Your account could not be created. Please try again.';
  }
  return error?.message || 'Something went wrong. Please try again.';
};

function Brand({ light = false }) {
  return (
    <div className={`brand ${light ? 'brand-light' : ''}`}>
      <span className="brand-mark"><Check size={19} strokeWidth={3} /></span>
      <span>daymark</span>
    </div>
  );
}

function ConfigMessage() {
  return (
    <main className="config-screen">
      <div className="config-card">
        <Brand />
        <div className="config-icon"><CircleHelp size={25} /></div>
        <h1>One small setup step.</h1>
        <p>Daymark needs its Supabase project details before it can connect to accounts and save your lists.</p>
        <div className="config-code">
          <code>VITE_SUPABASE_URL=...</code>
          <code>VITE_SUPABASE_PUBLISHABLE_KEY=...</code>
        </div>
        <p className="config-foot">Copy <strong>.env.example</strong> to <strong>.env.local</strong>, add these values from your Supabase project, then restart the app.</p>
      </div>
    </main>
  );
}

function AuthScreen() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setNotice(null);
    setPassword('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setNotice(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setNotice({ type: 'error', text: 'Enter your email and password to continue.' });
      return;
    }
    if (mode === 'signup' && password.length < 8) {
      setNotice({ type: 'error', text: 'Your password must contain at least 8 characters.' });
      return;
    }

    setBusy(true);
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
        });
        if (error) throw error;
        if (data.session) {
          setNotice({ type: 'success', text: 'Your account is ready. Opening your workspace…' });
        } else {
          setNotice({ type: 'success', text: 'Account created. Check your email for a confirmation link, then sign in.' });
          setMode('login');
          setPassword('');
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) throw error;
      }
    } catch (error) {
      setNotice({ type: 'error', text: friendlyAuthError(error, mode) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-layout">
      <section className="auth-story">
        <div className="story-top"><Brand light /><span className="story-label">A LITTLE MORE CLARITY</span></div>
        <div className="story-content">
          <div className="story-eyebrow"><Sparkles size={14} /> MAKE SPACE FOR WHAT MATTERS</div>
          <h1>Less juggling.<br /><span>More doing.</span></h1>
          <p>A quiet place for everything on your mind. Make a list, take the next step, and let the rest wait.</p>
          <div className="story-preview" aria-hidden="true">
            <div className="preview-top"><span>YOUR DAY, IN FOCUS</span><span className="preview-dot" /></div>
            <div className="preview-task"><span className="preview-check done"><Check size={12} /></span><span className="preview-done">Plan the week ahead</span><span className="preview-tag">DONE</span></div>
            <div className="preview-task"><span className="preview-check" /><strong>Finish the important thing</strong></div>
            <div className="preview-task"><span className="preview-check" /><strong>Make time to reset</strong></div>
            <div className="preview-progress"><span /><span /><span /></div>
          </div>
        </div>
        <div className="story-bottom"><span>YOUR SPACE. YOUR PACE.</span><span>01 / 01</span></div>
      </section>

      <section className="auth-panel">
        <div className="auth-panel-top"><span>WELCOME TO DAYMARK</span><span className="secure-note"><span /> PRIVATE BY DEFAULT</span></div>
        <div className="auth-form-wrap">
          <div className="auth-heading">
            <div className="auth-kicker">{mode === 'login' ? 'GOOD TO HAVE YOU BACK' : 'A FRESH START'}</div>
            <h2>{mode === 'login' ? 'Sign in to your space' : 'Create your account'}</h2>
            <p>{mode === 'login' ? 'Pick up right where you left off.' : 'Your lists will be waiting wherever you sign in.'}</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <label htmlFor="auth-email">Email address</label>
            <div className="field-wrap">
              <input id="auth-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required />
            </div>
            <div className="password-label-row"><label htmlFor="auth-password">Password</label>{mode === 'signup' && <span>8 characters minimum</span>}</div>
            <div className="field-wrap password-field">
              <input id="auth-password" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={mode === 'signup' ? 8 : undefined} required />
              <button type="button" className="text-button" onClick={() => setShowPassword((v) => !v)}>{showPassword ? 'HIDE' : 'SHOW'}</button>
            </div>
            {notice && <div className={`form-notice ${notice.type}`} role="status">{notice.text}</div>}
            <button className="primary-button auth-submit" type="submit" disabled={busy}>
              {busy ? <span className="spinner" /> : <>{mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={17} /></>}
            </button>
          </form>

          <div className="auth-switch">
            {mode === 'login' ? <>New to Daymark? <button onClick={() => switchMode('signup')}>Create an account</button></> : <>Already have an account? <button onClick={() => switchMode('login')}>Sign in</button></>}
          </div>
          <div className="auth-privacy"><span className="privacy-lock">⌑</span> Your lists are private to your account.</div>
        </div>
        <div className="auth-panel-bottom"><span>FOCUS ON ONE THING AT A TIME.</span><span>DAYMARK © {new Date().getFullYear()}</span></div>
      </section>
    </main>
  );
}

function AppShell({ session }) {
  const [lists, setLists] = useState([]);
  const [openCounts, setOpenCounts] = useState({});
  const [selectedListId, setSelectedListId] = useState(null);
  const [items, setItems] = useState([]);
  const [listsLoading, setListsLoading] = useState(true);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [error, setError] = useState('');
  const [newListName, setNewListName] = useState('');
  const [showNewList, setShowNewList] = useState(false);
  const [newItemText, setNewItemText] = useState('');
  const [editingList, setEditingList] = useState(false);
  const [listNameDraft, setListNameDraft] = useState('');
  const [editingItemId, setEditingItemId] = useState(null);
  const [editingItemText, setEditingItemText] = useState('');
  const [filter, setFilter] = useState('all');
  const [busyAction, setBusyAction] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const itemsRequestId = useRef(0);

  const selectedList = lists.find((list) => list.id === selectedListId) || null;
  const currentOpenCount = items.filter((item) => !item.is_done).length;
  const doneCount = items.length - currentOpenCount;
  const visibleItems = useMemo(() => {
    if (filter === 'open') return items.filter((item) => !item.is_done);
    if (filter === 'done') return items.filter((item) => item.is_done);
    return items;
  }, [items, filter]);

  const loadOpenCounts = useCallback(async () => {
    const { data, error: queryError } = await supabase
      .from('todo_items')
      .select('list_id,is_done');
    if (queryError) {
      setError('Could not refresh item counts. Please reload the page.');
      return;
    }
    const nextCounts = {};
    for (const row of data || []) {
      if (!row.is_done) nextCounts[row.list_id] = (nextCounts[row.list_id] || 0) + 1;
    }
    setOpenCounts(nextCounts);
  }, []);

  const loadLists = useCallback(async () => {
    setListsLoading(true);
    setError('');
    const { data, error: queryError } = await supabase
      .from('todo_lists')
      .select('id,name,created_at,updated_at')
      .order('created_at', { ascending: true });
    if (queryError) {
      setError('Your lists could not be loaded. Check your connection and database setup, then try again.');
      setLists([]);
      setSelectedListId(null);
    } else {
      setLists(data || []);
      setSelectedListId((current) => (data || []).some((list) => list.id === current) ? current : (data?.[0]?.id ?? null));
    }
    setListsLoading(false);
    await loadOpenCounts();
  }, [loadOpenCounts]);

  const loadItems = useCallback(async (listId) => {
    const requestId = ++itemsRequestId.current;
    if (!listId) {
      setItems([]);
      setItemsLoading(false);
      return;
    }
    setItemsLoading(true);
    const { data, error: queryError } = await supabase
      .from('todo_items')
      .select('id,list_id,text,is_done,created_at,updated_at')
      .eq('list_id', listId)
      .order('created_at', { ascending: true });
    // Ignore stale responses when the user switches lists before a query finishes.
    if (requestId !== itemsRequestId.current) return;
    if (queryError) {
      setError('Items could not be loaded. Please try again.');
      setItems([]);
    } else {
      setItems(data || []);
    }
    setItemsLoading(false);
  }, []);

  useEffect(() => {
    loadLists();
  }, [loadLists, session.user.id]);

  useEffect(() => {
    setItems([]);
    setFilter('all');
    loadItems(selectedListId);
  }, [selectedListId, loadItems]);

  const createList = async (event) => {
    event.preventDefault();
    const name = newListName.trim();
    if (!name) return;
    if (name.length > 60) {
      setError('List names must be 60 characters or fewer.');
      return;
    }
    setBusyAction(true);
    setError('');
    const { data, error: insertError } = await supabase
      .from('todo_lists')
      .insert({ name, user_id: session.user.id })
      .select('id,name,created_at,updated_at')
      .single();
    if (insertError) {
      setError(insertError.message || 'Could not create this list.');
    } else {
      setLists((current) => [...current, data]);
      setSelectedListId(data.id);
      setNewListName('');
      setShowNewList(false);
      setOpenCounts((current) => ({ ...current, [data.id]: 0 }));
    }
    setBusyAction(false);
  };

  const renameList = async (event) => {
    event.preventDefault();
    const name = listNameDraft.trim();
    if (!name || !selectedList) return;
    if (name.length > 60) {
      setError('List names must be 60 characters or fewer.');
      return;
    }
    setBusyAction(true);
    const { data, error: updateError } = await supabase
      .from('todo_lists')
      .update({ name })
      .eq('id', selectedList.id)
      .select('id,name,created_at,updated_at')
      .single();
    if (updateError) setError(updateError.message || 'Could not rename this list.');
    else {
      setLists((current) => current.map((list) => list.id === data.id ? data : list));
      setEditingList(false);
    }
    setBusyAction(false);
  };

  const deleteList = async () => {
    if (!selectedList) return;
    const confirmed = window.confirm(`Delete “${selectedList.name}” and all of its items? This cannot be undone.`);
    if (!confirmed) return;
    setBusyAction(true);
    const { error: deleteError } = await supabase.from('todo_lists').delete().eq('id', selectedList.id);
    if (deleteError) setError(deleteError.message || 'Could not delete this list.');
    else {
      const remaining = lists.filter((list) => list.id !== selectedList.id);
      setLists(remaining);
      setSelectedListId(remaining[0]?.id ?? null);
      setOpenCounts((current) => {
        const next = { ...current };
        delete next[selectedList.id];
        return next;
      });
    }
    setBusyAction(false);
  };

  const addItem = async (event) => {
    event.preventDefault();
    const text = newItemText.trim();
    if (!text || !selectedList) return;
    if (text.length > 240) {
      setError('Items must be 240 characters or fewer.');
      return;
    }
    setBusyAction(true);
    setError('');
    const { data, error: insertError } = await supabase
      .from('todo_items')
      .insert({ list_id: selectedList.id, text })
      .select('id,list_id,text,is_done,created_at,updated_at')
      .single();
    if (insertError) setError(insertError.message || 'Could not add this item.');
    else {
      setItems((current) => [...current, data]);
      setNewItemText('');
      setOpenCounts((current) => ({ ...current, [selectedList.id]: (current[selectedList.id] || 0) + 1 }));
    }
    setBusyAction(false);
  };

  const toggleItem = async (item) => {
    const nextDone = !item.is_done;
    setItems((current) => current.map((row) => row.id === item.id ? { ...row, is_done: nextDone } : row));
    setOpenCounts((current) => ({
      ...current,
      [item.list_id]: Math.max(0, (current[item.list_id] || 0) + (nextDone ? -1 : 1)),
    }));
    const { error: updateError } = await supabase.from('todo_items').update({ is_done: nextDone }).eq('id', item.id);
    if (updateError) {
      setError('The item status could not be saved. Your list is being refreshed.');
      await loadItems(selectedListId);
      await loadOpenCounts();
    }
  };

  const beginEditItem = (item) => {
    setEditingItemId(item.id);
    setEditingItemText(item.text);
  };

  const saveItemEdit = async (event) => {
    event.preventDefault();
    const text = editingItemText.trim();
    if (!text || !editingItemId) return;
    if (text.length > 240) {
      setError('Items must be 240 characters or fewer.');
      return;
    }
    const { data, error: updateError } = await supabase
      .from('todo_items')
      .update({ text })
      .eq('id', editingItemId)
      .select('id,list_id,text,is_done,created_at,updated_at')
      .single();
    if (updateError) setError(updateError.message || 'Could not update this item.');
    else {
      setItems((current) => current.map((item) => item.id === data.id ? data : item));
      setEditingItemId(null);
      setEditingItemText('');
    }
  };

  const deleteItem = async (item) => {
    const { error: deleteError } = await supabase.from('todo_items').delete().eq('id', item.id);
    if (deleteError) {
      setError(deleteError.message || 'Could not delete this item.');
      return;
    }
    setItems((current) => current.filter((row) => row.id !== item.id));
    if (!item.is_done) {
      setOpenCounts((current) => ({ ...current, [item.list_id]: Math.max(0, (current[item.list_id] || 0) - 1) }));
    }
  };

  const clearCompleted = async () => {
    if (!selectedList || doneCount === 0) return;
    const confirmed = window.confirm(`Remove all ${doneCount} completed ${doneCount === 1 ? 'item' : 'items'} from this list?`);
    if (!confirmed) return;
    const { error: deleteError } = await supabase
      .from('todo_items')
      .delete()
      .eq('list_id', selectedList.id)
      .eq('is_done', true);
    if (deleteError) setError(deleteError.message || 'Could not clear completed items.');
    else setItems((current) => current.filter((item) => !item.is_done));
  };

  const logout = async () => {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError('You could not be signed out. Please try again.');
  };

  const greetingName = session.user.email?.split('@')[0] || 'there';

  return (
    <div className="workspace">
      <aside className="sidebar">
        <div className="sidebar-brand-row"><Brand /><span className="workspace-label">YOUR WORKSPACE</span></div>
        <div className="sidebar-section-heading"><span>YOUR LISTS</span><button className="icon-button add-list-button" onClick={() => { setShowNewList(true); setError(''); }} aria-label="Create a list" title="Create a list"><Plus size={17} /></button></div>
        {showNewList && (
          <form className="new-list-form" onSubmit={createList}>
            <input autoFocus value={newListName} onChange={(e) => setNewListName(e.target.value)} placeholder="Name your list" maxLength={60} aria-label="New list name" />
            <button type="submit" disabled={busyAction || !newListName.trim()} aria-label="Save list"><Check size={16} /></button>
            <button type="button" onClick={() => { setShowNewList(false); setNewListName(''); }} aria-label="Cancel"><X size={16} /></button>
          </form>
        )}
        <nav className="list-nav" aria-label="Your lists">
          {listsLoading ? <div className="sidebar-loading"><span className="spinner dark" /> Loading lists</div> : lists.map((list) => (
            <button key={list.id} className={`list-nav-item ${selectedListId === list.id ? 'active' : ''}`} onClick={() => setSelectedListId(list.id)}>
              <span className="list-nav-icon"><ClipboardList size={17} /></span>
              <span className="list-nav-name">{list.name}</span>
              <span className="list-count">{openCounts[list.id] || 0}</span>
            </button>
          ))}
        </nav>
        {!listsLoading && lists.length === 0 && !showNewList && <div className="sidebar-empty">Your lists will show up here.</div>}
        <button className="sidebar-create" onClick={() => setShowNewList(true)}><Plus size={16} /> New list</button>
        <div className="sidebar-bottom">
          <div className="sidebar-tip"><div className="tip-icon"><Sparkles size={15} /></div><p><strong>One thing at a time.</strong><br />Small steps add up.</p></div>
          <div className="profile-wrap">
            <button className="profile-button" onClick={() => setUserMenuOpen((v) => !v)} aria-expanded={userMenuOpen}>
              <span className="avatar">{greetingName.charAt(0).toUpperCase()}</span>
              <span className="profile-text"><strong>{greetingName}</strong><small>{session.user.email}</small></span>
              <ChevronDown size={15} className="profile-chevron" />
            </button>
            {userMenuOpen && <div className="user-menu"><button onClick={logout}><LogOut size={15} /> Sign out</button></div>}
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="breadcrumb"><span>WORKSPACE</span><span className="crumb-slash">/</span><strong>{selectedList?.name || 'OVERVIEW'}</strong></div>
          <div className="topbar-right"><span className="today-label">MAKE TODAY COUNT</span><button className="top-signout" onClick={logout}><LogOut size={15} /> Sign out</button></div>
        </header>

        <div className="content-area">
          <div className="welcome-line"><span className="welcome-dot" /> YOUR PERSONAL TASK SPACE</div>
          {error && <div className="global-error" role="alert"><span>{error}</span><button onClick={() => setError('')} aria-label="Dismiss message"><X size={15} /></button></div>}

          {listsLoading ? (
            <div className="large-loading"><span className="spinner dark" /> Loading your workspace…</div>
          ) : !selectedList ? (
            <section className="first-list-empty">
              <div className="empty-illustration"><div className="empty-paper"><span /><span /><span /></div><div className="empty-spark"><Sparkles size={19} /></div></div>
              <span className="section-kicker">A CLEAN SLATE</span>
              <h1>Start with a list.</h1>
              <p>Give your thoughts a place to land. Create your first list and add the things you want to get done.</p>
              <button className="primary-button create-first" onClick={() => setShowNewList(true)}><Plus size={17} /> Create your first list</button>
            </section>
          ) : (
            <>
              <div className="list-heading-row">
                <div className="list-heading-main">
                  <div className="section-kicker">YOUR LIST</div>
                  {editingList ? (
                    <form className="rename-list-form" onSubmit={renameList}>
                      <input autoFocus value={listNameDraft} onChange={(e) => setListNameDraft(e.target.value)} maxLength={60} aria-label="Rename list" />
                      <button type="submit" disabled={busyAction || !listNameDraft.trim()} aria-label="Save list name"><Check size={17} /></button>
                      <button type="button" onClick={() => setEditingList(false)} aria-label="Cancel rename"><X size={17} /></button>
                    </form>
                  ) : (
                    <div className="title-edit-row"><h1>{selectedList.name}</h1><button className="subtle-icon" onClick={() => { setListNameDraft(selectedList.name); setEditingList(true); }} aria-label="Rename list" title="Rename list"><Edit3 size={17} /></button></div>
                  )}
                  <p className="list-subtitle">A little progress is still progress.</p>
                </div>
                <div className="list-actions"><button className="danger-quiet" onClick={deleteList} disabled={busyAction}><Trash2 size={15} /> Delete list</button></div>
              </div>

              <div className="stats-strip">
                <div className="stat-block"><span className="stat-number">{currentOpenCount.toString().padStart(2, '0')}</span><span className="stat-label">OPEN ITEMS</span></div>
                <div className="stat-divider" />
                <div className="stat-block"><span className="stat-number">{doneCount.toString().padStart(2, '0')}</span><span className="stat-label">COMPLETED</span></div>
                <div className="stat-progress"><div className="progress-copy"><span>YOUR PROGRESS</span><strong>{items.length ? Math.round((doneCount / items.length) * 100) : 0}%</strong></div><div className="progress-track"><span style={{ width: `${items.length ? (doneCount / items.length) * 100 : 0}%` }} /></div></div>
              </div>

              <form className="add-item-form" onSubmit={addItem}>
                <span className="add-item-icon"><Plus size={19} /></span>
                <input value={newItemText} onChange={(e) => setNewItemText(e.target.value)} placeholder="Add a task to your list…" maxLength={240} aria-label="New item text" />
                <span className="add-hint"><CornerDownLeft size={13} /> ENTER</span>
                <button type="submit" disabled={busyAction || !newItemText.trim()} aria-label="Add item"><ArrowRight size={18} /></button>
              </form>

              <div className="items-toolbar"><div className="items-title"><h2>Your tasks</h2><span>{items.length} {items.length === 1 ? 'ITEM' : 'ITEMS'}</span></div><div className="filter-row" role="group" aria-label="Filter tasks">
                {[['all', 'All'], ['open', 'Open'], ['done', 'Done']].map(([value, label]) => <button key={value} className={filter === value ? 'filter-active' : ''} onClick={() => setFilter(value)}>{label}</button>)}
              </div></div>

              <div className="task-list">
                {itemsLoading ? <div className="task-loading"><span className="spinner dark" /> Loading tasks…</div> : visibleItems.length === 0 ? (
                  <div className="task-empty">
                    <span className="task-empty-icon"><CheckCheck size={20} /></span>
                    <strong>{items.length === 0 ? 'Nothing on the list yet.' : filter === 'open' ? 'All caught up.' : 'No completed items yet.'}</strong>
                    <span>{items.length === 0 ? 'Add your first task above. You can do this.' : filter === 'open' ? 'Enjoy the breathing room, or add something new.' : 'Your finished tasks will appear here.'}</span>
                  </div>
                ) : visibleItems.map((item, index) => (
                  <div className={`task-row ${item.is_done ? 'task-done' : ''}`} key={item.id}>
                    <button className={`task-check ${item.is_done ? 'checked' : ''}`} onClick={() => toggleItem(item)} aria-label={item.is_done ? `Mark ${item.text} as not done` : `Mark ${item.text} as done`}><Check size={14} /></button>
                    {editingItemId === item.id ? (
                      <form className="edit-item-form" onSubmit={saveItemEdit}>
                        <input autoFocus value={editingItemText} onChange={(e) => setEditingItemText(e.target.value)} maxLength={240} aria-label="Edit task text" />
                        <button type="submit" aria-label="Save task"><Check size={16} /></button>
                        <button type="button" onClick={() => setEditingItemId(null)} aria-label="Cancel edit"><X size={16} /></button>
                      </form>
                    ) : (
                      <>
                        <span className="task-text">{item.text}</span>
                        {item.is_done && <span className="done-label">DONE</span>}
                        <div className="task-actions"><button onClick={() => beginEditItem(item)} aria-label={`Edit ${item.text}`} title="Edit item"><Edit3 size={15} /></button><button onClick={() => deleteItem(item)} aria-label={`Delete ${item.text}`} title="Delete item"><Trash2 size={15} /></button></div>
                      </>
                    )}
                  </div>
                ))}
              </div>
              {doneCount > 0 && <div className="list-footer"><span>{doneCount} {doneCount === 1 ? 'item' : 'items'} completed. Nice work.</span><button onClick={clearCompleted}>Clear completed <X size={13} /></button></div>}
              <div className="bottom-note"><span><Sparkles size={13} /> KEEP YOUR MOMENTUM, NOT YOUR STRESS.</span><span>SYNCED TO YOUR ACCOUNT</span></div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(undefined);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    if (!supabase) return undefined;
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (!isSupabaseConfigured) return <ConfigMessage />;
  if (authLoading || session === undefined) {
    return <div className="boot-screen"><Brand /><span className="spinner dark" /></div>;
  }
  return session ? <AppShell key={session.user.id} session={session} /> : <AuthScreen />;
}
