// app.js - Fetch-based frontend for a Todo Spring Boot backend
// Assumed API base. Change if your backend listens on a different path/port.
const API_BASE = '/api/todos'; // adjust if needed, e.g., 'http://localhost:8080/api/todos'

const dom = {
  form: document.getElementById('todo-form'),
  idField: document.getElementById('todo-id'),
  title: document.getElementById('todo-title'),
  desc: document.getElementById('todo-desc'),
  done: document.getElementById('todo-done'),
  list: document.getElementById('todo-list'),
  status: document.getElementById('status'),
  cancelBtn: document.getElementById('cancel-btn'),
  saveBtn: document.getElementById('save-btn')
};

// Utility: show status messages
function setStatus(message, type = 'info') {
  dom.status.textContent = message;
  dom.status.style.color = (type === 'error') ? '#b91c1c' : (type === 'success') ? '#065f46' : '#6b7280';
}

// Fetch helpers with JSON handling and basic error reporting
async function request(url, options = {}) {
  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`${res.status} ${res.statusText} ${text}`.trim());
    }
    return res.status === 204 ? null : res.json();
  } catch (err) {
    throw err;
  }
}

// CRUD operations
async function fetchTodos() {
  setStatus('Loading todos...');
  try {
    const todos = await request(API_BASE, { method: 'GET' });
    renderList(Array.isArray(todos) ? todos : []);
    setStatus(`Loaded ${Array.isArray(todos) ? todos.length : 0} item(s).`, 'success');
  } catch (err) {
    setStatus('Failed to load todos. ' + err.message, 'error');
    renderList([]);
  }
}

async function createTodo(payload) {
  return request(API_BASE, { method: 'POST', body: JSON.stringify(payload) });
}

async function updateTodo(id, payload) {
  return request(`${API_BASE}/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) });
}

async function deleteTodo(id) {
  return request(`${API_BASE}/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

// DOM rendering
function renderList(todos) {
  dom.list.innerHTML = '';
  if (!todos.length) {
    const li = document.createElement('li');
    li.className = 'todo-item';
    li.innerHTML = '<div class="todo-left"><div class="todo-meta"><span class="todo-title small">No todos yet</span></div></div>';
    dom.list.appendChild(li);
    return;
  }

  todos.forEach(todo => {
    const li = document.createElement('li');
    li.className = 'todo-item';

    const left = document.createElement('div');
    left.className = 'todo-left';

    const title = document.createElement('div');
    title.className = 'todo-title';
    title.textContent = todo.title || '(untitled)';

    const desc = document.createElement('div');
    desc.className = 'todo-desc small';
    desc.textContent = todo.description || '';

    const meta = document.createElement('div');
    meta.className = 'todo-meta';
    meta.appendChild(title);
    meta.appendChild(desc);

    left.appendChild(meta);

    const right = document.createElement('div');
    right.className = 'actions';

    // Completed badge
    const doneBadge = document.createElement('span');
    doneBadge.className = 'small';
    doneBadge.style.color = todo.done ? '#065f46' : '#6b7280';
    doneBadge.textContent = todo.done ? 'Done' : 'Pending';
    right.appendChild(doneBadge);

    // Edit button
    const editBtn = document.createElement('button');
    editBtn.className = 'action-btn edit';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => startEdit(todo));
    right.appendChild(editBtn);

    // Delete button
    const delBtn = document.createElement('button');
    delBtn.className = 'action-btn delete';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', () => handleDelete(todo.id));
    right.appendChild(delBtn);

    li.appendChild(left);
    li.appendChild(right);

    dom.list.appendChild(li);
  });
}

// Form handling
function resetForm() {
  dom.idField.value = '';
  dom.title.value = '';
  dom.desc.value = '';
  dom.done.checked = false;
  dom.saveBtn.textContent = 'Save';
}

function startEdit(todo) {
  dom.idField.value = todo.id ?? '';
  dom.title.value = todo.title ?? '';
  dom.desc.value = todo.description ?? '';
  dom.done.checked = !!todo.done;
  dom.saveBtn.textContent = 'Update';
  setStatus('Editing item. Click Cancel to abort.');
}

// Event handlers for form submit, cancel, delete
dom.form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const id = dom.idField.value.trim();
  const payload = {
    title: dom.title.value.trim(),
    description: dom.desc.value.trim(),
    done: dom.done.checked
  };

  if (!payload.title) {
    setStatus('Title is required.', 'error');
    return;
  }

  try {
    if (id) {
      setStatus('Updating...');
      await updateTodo(id, payload);
      setStatus('Updated successfully.', 'success');
    } else {
      setStatus('Creating...');
      await createTodo(payload);
      setStatus('Created successfully.', 'success');
    }
    resetForm();
    await fetchTodos();
  } catch (err) {
    setStatus('Operation failed. ' + err.message, 'error');
  }
});

dom.cancelBtn.addEventListener('click', () => {
  resetForm();
  setStatus('Edit cancelled.');
});

async function handleDelete(id) {
  if (!confirm('Delete this todo?')) return;
  try {
    setStatus('Deleting...');
    await deleteTodo(id);
    setStatus('Deleted.', 'success');
    await fetchTodos();
  } catch (err) {
    setStatus('Delete failed. ' + err.message, 'error');
  }
}

// Initialization
(function init() {
  resetForm();
  fetchTodos();
})();