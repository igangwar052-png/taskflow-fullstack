import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const load = async () => {
    try {
      const { data } = await api.get("/tasks");
      setTasks(data);
    } catch (err) {
      if (err.response?.status === 401) logout();
      else setError("Tasks load nahi hue");
    }
  };

  useEffect(() => { load(); }, []);

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await api.post("/tasks", { title });
      setTitle("");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Task add nahi hua");
    }
  };

  const toggle = async (t) => {
    await api.put(`/tasks/${t._id}`, {
      status: t.status === "done" ? "todo" : "done",
    });
    load();
  };

  const remove = async (id) => {
    await api.delete(`/tasks/${id}`);
    load();
  };

  return (
    <div style={{ maxWidth: 500, margin: "20px auto" }}>
      <h2>My Tasks</h2>
      <button onClick={logout}>Logout</button>
      {error && <p style={{ color: "red" }}>{error}</p>}

      <form onSubmit={addTask}>
        <input placeholder="Naya task" value={title}
          onChange={(e) => setTitle(e.target.value)} />
        <button type="submit">Add</button>
      </form>

      <ul>
        {tasks.map((t) => (
          <li key={t._id}>
            <span style={{ textDecoration: t.status === "done" ? "line-through" : "none" }}>
              {t.title}
            </span>{" "}
            <button onClick={() => toggle(t)}>
              {t.status === "done" ? "Undo" : "Done"}
            </button>
            <button onClick={() => remove(t._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}