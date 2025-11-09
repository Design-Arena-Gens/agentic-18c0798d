"use client";

import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useState } from "react";

interface Task {
  id: string;
  title: string;
  done: boolean;
  createdAt: number;
}

function loadTasks(): Task[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem("tasks") || "[]"); } catch { return []; }
}
function saveTasks(tasks: Task[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

const TaskManager = forwardRef(function TaskManager(_, ref: React.Ref<{ addTaskFromText: (text: string) => void }>) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");

  useEffect(() => {
    setTasks(loadTasks());
  }, []);

  useEffect(() => { saveTasks(tasks); }, [tasks]);

  useImperativeHandle(ref, () => ({
    addTaskFromText(text: string) {
      const t: Task = { id: crypto.randomUUID(), title: text, done: false, createdAt: Date.now() };
      setTasks((prev) => [t, ...prev]);
    }
  }));

  function addTask() {
    if (!input.trim()) return;
    const t: Task = { id: crypto.randomUUID(), title: input.trim(), done: false, createdAt: Date.now() };
    setTasks((prev) => [t, ...prev]);
    setInput("");
  }

  function toggleDone(id: string) {
    setTasks((prev) => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  }
  function remove(id: string) {
    setTasks((prev) => prev.filter(t => t.id !== id));
  }

  const open = useMemo(() => tasks.filter(t => !t.done), [tasks]);
  const completed = useMemo(() => tasks.filter(t => t.done), [tasks]);

  return (
    <div className="grid" style={{ gap: 12 }}>
      <div className="grid two">
        <div className="card">
          <label className="label" htmlFor="task-input">New Task</label>
          <div className="flex">
            <input id="task-input" className="input" placeholder="e.g., List 20 kurtis on Flipkart"
                   value={input} onChange={e => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' ? addTask() : null} />
            <button className="button" onClick={addTask}>Add</button>
          </div>
        </div>
        <div className="card">
          <div className="label">Stats</div>
          <div className="small">Open: {open.length} | Completed: {completed.length}</div>
        </div>
      </div>

      <div className="card">
        <div className="label">Open Tasks</div>
        {open.length === 0 ? <div className="small">No open tasks</div> : (
          <table className="table">
            <thead><tr><th>Task</th><th style={{width: 150}}>Actions</th></tr></thead>
            <tbody>
              {open.map(t => (
                <tr key={t.id}>
                  <td>{t.title}</td>
                  <td>
                    <div className="flex">
                      <button className="button" onClick={() => toggleDone(t.id)}>Done</button>
                      <button className="button secondary" onClick={() => remove(t.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <div className="label">Completed</div>
        {completed.length === 0 ? <div className="small">None yet</div> : (
          <ul style={{ margin: 0, paddingLeft: 16 }}>
            {completed.map(t => (
              <li key={t.id} className="small">{t.title}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
});

export default TaskManager;
