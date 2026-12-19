// App.jsx  (replace your src/App.jsx with this)
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api/tasks";
const STATUSES = [
  { key: "todo", label: "To do" },
  { key: "doing", label: "In progress" },
  { key: "done", label: "Done" },
];
const emptyForm = { title: "", description: "", priority: "medium", dueDate: "" };

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");

  const loadTasks = async () => {
    try {
      const res = await fetch(API);
      setTasks(await res.json());
      setError("");
    } catch {
      setError("Can't reach the server. Check that the backend is running on port 5000.");
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (!form.title.trim()) return setError("Enter a task title.");
    const body = { ...form, dueDate: form.dueDate || undefined };
    try {
      const res = await fetch(editingId ? `${API}/${editingId}` : API, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error();
      setForm(emptyForm);
      setEditingId(null);
      setError("");
      loadTasks();
    } catch {
      setError("Couldn't save the task. Try again.");
    }
  };

  const updateStatus = async (id, status) => {
    await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    loadTasks();
  };

  const deleteTask = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    await fetch(`${API}/${id}`, { method: "DELETE" });
    loadTasks();
  };

  const startEdit = (task) => {
    setEditingId(task._id);
    setForm({
      title: task.title,
      description: task.description || "",
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const visible = tasks.filter((t) => filter === "all" || t.priority === filter);

  return (
    <div className="app">
      <header>
        <h1>Tasks</h1>
        <p>{tasks.filter((t) => t.status !== "done").length} open</p>
      </header>

      {error && <div className="error">{error}</div>}

      <section className="form">
        <input name="title" placeholder="Task title" value={form.title} onChange={handleChange} />
        <textarea
          name="description"
          placeholder="Details (optional)"
          rows={2}
          value={form.description}
          onChange={handleChange}
        />
        <div className="row">
          <select name="priority" value={form.priority} onChange={handleChange}>
            <option value="low">Low priority</option>
            <option value="medium">Medium priority</option>
            <option value="high">High priority</option>
          </select>
          <input type="date" name="dueDate" value={form.dueDate} onChange={handleChange} />
          <button className="primary" onClick={handleSubmit}>
            {editingId ? "Save changes" : "Add task"}
          </button>
          {editingId && <button onClick={cancelEdit}>Cancel</button>}
        </div>
      </section>

      <div className="filters">
        {["all", "high", "medium", "low"].map((f) => (
          <button key={f} className={filter === f ? "active" : ""} onClick={() => setFilter(f)}>
            {f === "all" ? "All" : f[0].toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="board">
        {STATUSES.map((col) => {
          const items = visible.filter((t) => t.status === col.key);
          return (
            <div className="column" key={col.key}>
              <h2>
                {col.label} <span>{items.length}</span>
              </h2>
              {items.length === 0 && <p className="empty">Nothing here yet.</p>}
              {items.map((task) => (
                <article className={`card ${task.priority}`} key={task._id}>
                  <h3>{task.title}</h3>
                  {task.description && <p>{task.description}</p>}
                  {task.dueDate && (
                    <small>Due {new Date(task.dueDate).toLocaleDateString()}</small>
                  )}
                  <div className="actions">
                    <select
                      value={task.status}
                      onChange={(e) => updateStatus(task._id, e.target.value)}
                    >
                      {STATUSES.map((s) => (
                        <option key={s.key} value={s.key}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <button onClick={() => startEdit(task)}>Edit</button>
                    <button className="danger" onClick={() => deleteTask(task._id)}>
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}