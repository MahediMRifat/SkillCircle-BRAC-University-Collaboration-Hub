import React, { useState, useEffect } from 'react';
import Comments from './Comments'; // make sure this exists

function TaskBoard() {
  const [tasks, setTasks] = useState([]);
  const [groupedTasks, setGroupedTasks] = useState({});
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium',
    due_date: '',
  });

  useEffect(() => {
    // Fetch tasks (example)
    const fetchTasks = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/tasks', {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          const data = await response.json();
          setTasks(data.tasks || []);
        }
      } catch (err) {
        console.error('Error fetching tasks:', err);
      }
    };

    fetchTasks();
  }, []);

  useEffect(() => {
    const grouped = {
      to_do: [],
      in_progress: [],
      done: [],
    };

    tasks.forEach((task) => {
      grouped[task.status]?.push(task);
    });

    setGroupedTasks(grouped);
  }, [tasks]);

  const createTask = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/tasks/create', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(newTask),
      });

      if (response.ok) {
        const data = await response.json();
        setTasks((prev) => [...prev, data.task]);
        setShowCreateForm(false);
        setNewTask({ title: '', description: '', priority: 'medium', due_date: '' });
      }
    } catch (err) {
      console.error('Error creating task:', err);
    }
  };

  const updateTaskStatus = async (taskId, status) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/tasks/${taskId}/update`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        setTasks((prev) =>
          prev.map((t) => (t._id === taskId ? { ...t, status } : t))
        );
      }
    } catch (err) {
      console.error('Error updating task status:', err);
    }
  };

  return (
    <div className="task-board">
      <div className="task-board-header">
        <h2>Project Tasks</h2>
        <button
          onClick={() => setShowCreateForm(true)}
          className="btn-create-task"
        >
          + New Task
        </button>
      </div>

      {showCreateForm && (
        <div className="task-form-modal">
          <div className="task-form-content">
            <h3>Create New Task</h3>
            <form onSubmit={createTask}>
              <input
                type="text"
                placeholder="Task title"
                value={newTask.title}
                onChange={(e) =>
                  setNewTask({ ...newTask, title: e.target.value })
                }
                required
              />
              <textarea
                placeholder="Description"
                value={newTask.description}
                onChange={(e) =>
                  setNewTask({ ...newTask, description: e.target.value })
                }
              />
              <select
                value={newTask.priority}
                onChange={(e) =>
                  setNewTask({ ...newTask, priority: e.target.value })
                }
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
              <input
                type="date"
                value={newTask.due_date}
                onChange={(e) =>
                  setNewTask({ ...newTask, due_date: e.target.value })
                }
              />
              <div className="form-actions">
                <button type="submit">Create Task</button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="task-columns">
        {['to_do', 'in_progress', 'done'].map((status) => (
          <div key={status} className="task-column">
            <h3 className={`column-header column-${status}`}>
              {status.replace('_', ' ').toUpperCase()} (
              {groupedTasks[status]?.length || 0})
            </h3>
            <div className="tasks-list">
              {groupedTasks[status]?.map((task) => (
                <div key={task._id} className="task-card">
                  <div className="task-header">
                    <h4>{task.title}</h4>
                    <span className={`priority-${task.priority}`}>
                      {task.priority}
                    </span>
                  </div>
                  <p>{task.description}</p>
                  {task.due_date && (
                    <div className="task-due-date">
                      Due: {new Date(task.due_date).toLocaleDateString()}
                    </div>
                  )}
                  <div className="task-actions">
                    <select
                      value={task.status}
                      onChange={(e) =>
                        updateTaskStatus(task._id, e.target.value)
                      }
                    >
                      <option value="to_do">To Do</option>
                      <option value="in_progress">In Progress</option>
                      <option value="done">Done</option>
                    </select>
                  </div>
                  <Comments referenceType="Task" referenceId={task._id} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TaskBoard;
