// script.js

// Simple To-Do app with localStorage, animations, edit/delete, filters.
(() => {
  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));

  const newTaskInput = $('#newTask');
  const addBtn = $('#addBtn');
  const tasksUL = $('#tasks');
  const countSpan = $('#count');
  const clearBtn = $('#clearCompleted');
  const filters = $$('.filter');

  let tasks = JSON.parse(localStorage.getItem('todo.tasks') || '[]');
  let currentFilter = 'all';

  // Helpers
  const save = () => localStorage.setItem('todo.tasks', JSON.stringify(tasks));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,8);
  const updateCount = () => {
    const active = tasks.filter(t => !t.done).length;
    countSpan.textContent = `${active} task${active===1 ? '' : 's'}`;
  };

  // Render
  const render = () => {
    tasksUL.innerHTML = '';
    const list = tasks.filter(t => {
      if (currentFilter === 'active') return !t.done;
      if (currentFilter === 'completed') return t.done;
      return true;
    });

    list.forEach(task => {
      const li = document.createElement('li');
      li.className = 'task' + (task.done ? ' completed' : '');
      li.dataset.id = task.id;

      li.innerHTML = `
        <button class="check" title="Toggle complete" aria-label="Toggle complete">
          <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </button>
        <div class="content">
          <span class="title" tabindex="0">${escapeHtml(task.text)}</span>
          <div class="meta">
            <button class="icon-btn edit" title="Edit" aria-label="Edit">✏️</button>
            <button class="icon-btn delete" title="Delete" aria-label="Delete">🗑️</button>
          </div>
        </div>
      `;

      // attach event handlers
      tasksUL.appendChild(li);
    });

    updateCount();
  };

  // Utilities
  function escapeHtml(str){
    return String(str).replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
  }

  // Add
  const addTask = text => {
    const trimmed = text.trim();
    if (!trimmed) return;
    tasks.unshift({ id: uid(), text: trimmed, done: false });
    save();
    render();
    newTaskInput.value = '';
    newTaskInput.focus();
  };

  // Remove with animation
  const removeTask = id => {
    const li = tasksUL.querySelector(`li[data-id="${id}"]`);
    if (li) {
      li.style.animation = 'removePop .28s ease forwards';
      li.addEventListener('animationend', () => {
        tasks = tasks.filter(t => t.id !== id);
        save();
        render();
      }, { once: true });
    } else {
      tasks = tasks.filter(t => t.id !== id);
      save(); render();
    }
  };

  // Toggle done
  const toggleDone = id => {
    tasks = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
    save(); render();
  };

  // Edit
  const editTask = (id, li) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const titleSpan = li.querySelector('.title');
    const input = document.createElement('input');
    input.className = 'edit';
    input.value = task.text;
    li.querySelector('.content').replaceChild(input, titleSpan);
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);

    const commit = () => {
      const v = input.value.trim();
      if (v) {
        tasks = tasks.map(t => t.id === id ? { ...t, text: v } : t);
        save();
      }
      render();
    };

    input.addEventListener('blur', commit);
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') input.blur();
      if (e.key === 'Escape') { render(); }
    });
  };

  // Event delegation for tasks
  tasksUL.addEventListener('click', e => {
    const li = e.target.closest('li.task');
    if (!li) return;
    const id = li.dataset.id;
    if (e.target.closest('.check')) toggleDone(id);
    if (e.target.closest('.delete')) removeTask(id);
    if (e.target.closest('.edit')) editTask(id, li);
  });

  // keyboard: Enter on title to edit
  tasksUL.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.classList.contains('title')) {
      const li = e.target.closest('li.task');
      editTask(li.dataset.id, li);
    }
  });

  // Add interactions
  addBtn.addEventListener('click', () => addTask(newTaskInput.value));
  newTaskInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') addTask(newTaskInput.value);
  });

  // Filters
  filters.forEach(btn => btn.addEventListener('click', () => {
    filters.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    render();
  }));

  // Clear completed
  clearBtn.addEventListener('click', () => {
    tasks = tasks.filter(t => !t.done);
    save(); render();
  });

  // initial render
  render();
})();
