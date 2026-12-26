import { createContext, useContext, useEffect, useRef, useState } from "react";
import api from "../services/api";
import UserContext from "./UserContext";

const TaskContext = createContext();

export const TaskProvider = ({ children }) => {
  const { user } = useContext(UserContext);
  const userId = user?.uid ?? null;
  const currentUserId = useRef(userId);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editTask, setEditTask] = useState(null);
  const [isModalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    // Never carry one user's data over to the next
    currentUserId.current = userId;
    setTasks([]);
    setError("");
    setEditTask(null);
    setModalOpen(false);
    setLoading(Boolean(userId));
    if (!userId) return;

    let ignore = false;
    api
      .get("/tasks")
      .then((res) => {
        if (!ignore) setTasks(res.data);
      })
      .catch((err) => {
        console.error("Could not load tasks:", err.message);
        if (!ignore) setError("Could not load your tasks. Please refresh.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [userId]);

  // Applies a change only if the user who asked for it is still signed in
  const applyFor = (requestedBy, change) => {
    if (currentUserId.current === requestedBy) setTasks(change);
  };

  const replaceTask = (updated) => (current) =>
    current.map((task) => (task._id === updated._id ? updated : task));

  // addTask and updateTask reject on failure so the form can stay open
  const addTask = async (taskData) => {
    const res = await api.post("/tasks", taskData);
    applyFor(userId, (current) => [...current, res.data]);
  };

  const updateTask = async (id, updatedData) => {
    const res = await api.put(`/tasks/${id}`, updatedData);
    applyFor(userId, replaceTask(res.data));
  };

  const deleteTask = async (id) => {
    setError("");
    try {
      await api.delete(`/tasks/${id}`);
      applyFor(userId, (current) => current.filter((task) => task._id !== id));
    } catch (err) {
      console.error("Could not delete task:", err.message);
      setError("Could not delete the task. Please try again.");
    }
  };

  const togglePinTask = async (id) => {
    setError("");
    try {
      const res = await api.put(`/tasks/${id}/pin`);
      applyFor(userId, replaceTask(res.data));
    } catch (err) {
      console.error("Could not pin task:", err.message);
      setError("Could not update the task. Please try again.");
    }
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        loading,
        error,
        addTask,
        updateTask,
        deleteTask,
        editTask,
        setEditTask,
        isModalOpen,
        setModalOpen,
        togglePinTask,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export default TaskContext;
