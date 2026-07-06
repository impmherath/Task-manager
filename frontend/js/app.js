// ===== Configuration =====
const API_BASE_URL = 'http://localhost:5001/api/tasks';

// ===== DOM References =====
const taskForm = document.getElementById('taskForm');
const taskIdInput = document.getElementById('taskId');
const titleInput = document.getElementById('title');
const descriptionInput = document.getElementById('description');
const dueDateInput = document.getElementById('dueDate');
const priorityInput = document.getElementById('priority');
const statusInput = document.getElementById('status');
const titleError = document.getElementById('titleError');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');

const filterStatus = document.getElementById('filterStatus');
const filterPriority = document.getElementById('filterPriority');
const refreshBtn = document.getElementById('refreshBtn');

const taskTable = document.getElementById('taskTable');
const taskTableBody = document.getElementById('taskTableBody');
const loadingMsg = document.getElementById('loadingMsg');
const emptyMsg = document.getElementById('emptyMsg');

const statTotal = document.getElementById('statTotal');
const statCompleted = document.getElementById('statCompleted');
const statPending = document.getElementById('statPending');
const statHigh = document.getElementById('statHigh');

// ===== State =====
let isEditMode = false;

// ===== Init =====
document.addEventListener('DOMContentLoaded', () => {
  loadTasks();
  loadDashboard();
});

taskForm.addEventListener('submit', handleFormSubmit);
cancelEditBtn.addEventListener('click', resetForm);
refreshBtn.addEventListener('click', () => { loadTasks(); loadDashboard(); });
filterStatus.addEventListener('change', loadTasks);
filterPriority.addEventListener('change', loadTasks);

// ===== API Helpers =====
async function apiRequest(url, options = {}) {
  try {
    const response = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Request failed.');
    }
    return data;
  } catch (error) {
    console.error('API request error:', error);
    alert(`Error: ${error.message}`);
    throw error;
  }
}

// ===== Load Tasks =====
async function loadTasks() {
  loadingMsg.style.display = 'block';
  taskTable.style.display = 'none';
  emptyMsg.style.display = 'none';

  try {
    const params = new URLSearchParams();
    if (filterStatus.value) params.append('status', filterStatus.value);
    if (filterPriority.value) params.append('priority', filterPriority.value);

    const url = params.toString() ? `${API_BASE_URL}?${params}` : API_BASE_URL;
    const result = await apiRequest(url);
    renderTasks(result.data);
  } catch (error) {
    loadingMsg.textContent = 'Failed to load tasks. Is the backend server running?';
  }
}

function renderTasks(tasks) {
  loadingMsg.style.display = 'none';

  if (!tasks || tasks.length === 0) {
    emptyMsg.style.display = 'block';
    taskTable.style.display = 'none';
    return;
  }

  taskTable.style.display = 'table';
  taskTableBody.innerHTML = tasks.map(task => `
    <tr>
      <td>${escapeHtml(task.title)}</td>
      <td>${escapeHtml(task.description || '-')}</td>
      <td>${task.due_date ? formatDate(task.due_date) : '-'}</td>
      <td><span class="badge badge-${task.priority.toLowerCase()}">${task.priority}</span></td>
      <td><span class="badge badge-${task.status.toLowerCase()}">${task.status}</span></td>
      <td>${formatDateTime(task.created_at)}</td>
      <td>
        <button class="btn btn-sm btn-toggle" onclick="toggleStatus(${task.task_id}, '${task.status}')">
          ${task.status === 'Pending' ? 'Complete' : 'Reopen'}
        </button>
        <button class="btn btn-sm btn-edit" onclick="editTask(${task.task_id})">Edit</button>
        <button class="btn btn-sm btn-delete" onclick="deleteTask(${task.task_id})">Delete</button>
      </td>
    </tr>
  `).join('');
}

// ===== Dashboard =====
async function loadDashboard() {
  try {
    const result = await apiRequest(`${API_BASE_URL}/summary/dashboard`);
    const { totalTasks, completedTasks, pendingTasks, highPriorityTasks } = result.data;
    statTotal.textContent = totalTasks;
    statCompleted.textContent = completedTasks;
    statPending.textContent = pendingTasks;
    statHigh.textContent = highPriorityTasks;
  } catch (error) {
    // Errors already alerted by apiRequest
  }
}

// ===== Form Submit (Create / Update) =====
async function handleFormSubmit(e) {
  e.preventDefault();
  titleError.textContent = '';

  const title = titleInput.value.trim();
  if (!title) {
    titleError.textContent = 'Task title is required.';
    return;
  }

  const payload = {
    title,
    description: descriptionInput.value.trim(),
    due_date: dueDateInput.value || null,
    priority: priorityInput.value,
    status: statusInput.value
  };

  try {
    if (isEditMode) {
      const id = taskIdInput.value;
      await apiRequest(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
    } else {
      await apiRequest(API_BASE_URL, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    }
    resetForm();
    loadTasks();
    loadDashboard();
  } catch (error) {
    // Already alerted
  }
}

// ===== Edit Task =====
async function editTask(id) {
  try {
    const result = await apiRequest(`${API_BASE_URL}/${id}`);
    const task = result.data;

    taskIdInput.value = task.task_id;
    titleInput.value = task.title;
    descriptionInput.value = task.description || '';
    dueDateInput.value = task.due_date ? task.due_date.split('T')[0] : '';
    priorityInput.value = task.priority;
    statusInput.value = task.status;

    isEditMode = true;
    formTitle.textContent = 'Edit Task';
    submitBtn.textContent = 'Update Task';
    cancelEditBtn.style.display = 'inline-block';

    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (error) {
    // Already alerted
  }
}

function resetForm() {
  taskForm.reset();
  taskIdInput.value = '';
  isEditMode = false;
  formTitle.textContent = 'Add New Task';
  submitBtn.textContent = 'Add Task';
  cancelEditBtn.style.display = 'none';
  titleError.textContent = '';
}

// ===== Toggle Status =====
async function toggleStatus(id, currentStatus) {
  const newStatus = currentStatus === 'Pending' ? 'Completed' : 'Pending';
  try {
    await apiRequest(`${API_BASE_URL}/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus })
    });
    loadTasks();
    loadDashboard();
  } catch (error) {
    // Already alerted
  }
}

// ===== Delete Task =====
async function deleteTask(id) {
  if (!confirm('Are you sure you want to delete this task?')) return;

  try {
    await apiRequest(`${API_BASE_URL}/${id}`, { method: 'DELETE' });
    loadTasks();
    loadDashboard();
  } catch (error) {
    // Already alerted
  }
}

// ===== Utility Functions =====
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatDateTime(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) +
    ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
