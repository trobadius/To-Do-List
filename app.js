// app.js - Funcionalidad CRUD para To-Do con localStorage
(() => {
  const STORAGE_KEY = 'todos_v1';
  const form = document.getElementById('todo-form');
  const input = document.getElementById('todo-input');
  const listEl = document.getElementById('todo-list');

  let todos = [];

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      todos = raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error('Error parsing todos from localStorage', e);
      todos = [];
    }
  }

  function createTodo(text) {
    const t = { id: Date.now(), text: text.trim(), completed: false };
    todos.unshift(t);
    save();
    render();
  }

  function updateTodo(id, updates) {
    const idx = todos.findIndex(t => t.id === id);
    if (idx === -1) return;
    todos[idx] = { ...todos[idx], ...updates };
    save();
    render();
  }

  function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    save();
    render();
  }

  function render() {
    listEl.innerHTML = '';
    if (todos.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = 'No hay tareas. Añade una usando el formulario.';
      listEl.appendChild(empty);
      return;
    }

    todos.forEach(todo => {
      const li = document.createElement('li');
      li.className = 'todo-item' + (todo.completed ? ' completed' : '');

      // checkbox
      const checkbox = document.createElement('label');
      checkbox.className = 'checkbox';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = !!todo.completed;
      cb.setAttribute('aria-label', 'Marcar como completada');
      checkbox.appendChild(cb);
      checkbox.addEventListener('change', () => updateTodo(todo.id, { completed: cb.checked }));

      // text
      const span = document.createElement('div');
      span.className = 'text';
      span.textContent = todo.text;
      span.title = 'Doble clic para editar';
      span.addEventListener('dblclick', () => handleEdit(todo));

      // actions
      const actions = document.createElement('div');
      actions.className = 'actions';

      const editBtn = document.createElement('button');
      editBtn.className = 'action-btn';
      editBtn.textContent = 'Editar';
      editBtn.addEventListener('click', () => handleEdit(todo));

      const delBtn = document.createElement('button');
      delBtn.className = 'action-btn';
      delBtn.textContent = 'Borrar';
      delBtn.addEventListener('click', () => {
        if (confirm('¿Borrar esta tarea?')) deleteTodo(todo.id);
      });

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      li.appendChild(checkbox);
      li.appendChild(span);
      li.appendChild(actions);

      listEl.appendChild(li);
    });
  }

  function handleEdit(todo) {
    const newText = prompt('Editar tarea:', todo.text);
    if (newText === null) return; // cancel
    const trimmed = newText.trim();
    if (trimmed.length === 0) {
      alert('El texto no puede estar vacío');
      return;
    }
    updateTodo(todo.id, { text: trimmed });
  }

  // Event listeners
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value;
    if (!text || !text.trim()) return;
    createTodo(text);
    input.value = '';
    input.focus();
  });

  // Keyboard: Enter in input adds task (already handled by submit)

  // Init
  load();
  render();
})();