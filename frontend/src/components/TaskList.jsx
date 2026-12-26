import { useContext } from "react";
import { AiOutlineEdit } from "react-icons/ai";
import { MdDelete, MdPushPin } from "react-icons/md";
import { RiUnpinFill } from "react-icons/ri";
import TaskContext from "../context/TaskContext";

const BADGE_COLORS = {
  "Not Started": "bg-task-not-started",
  "In Progress": "bg-task-in-progress",
  Completed: "bg-task-complete",
  High: "bg-task-high-priority",
  Medium: "bg-task-medium-priority",
  Low: "bg-task-low-priority",
};

const Badge = ({ value }) => (
  <span
    className={`px-2.5 py-1 rounded-md text-sm ${BADGE_COLORS[value] ?? ""}`}
  >
    {value}
  </span>
);

export const TaskLists = ({ visibleTasks }) => {
  const {
    tasks,
    loading,
    error,
    setEditTask,
    deleteTask,
    setModalOpen,
    togglePinTask,
  } = useContext(TaskContext);

  // Pinned tasks first
  const sortedTasks = [...visibleTasks].sort((a, b) => b.pinned - a.pinned);

  let message = "";
  if (loading) message = "Loading tasks...";
  else if (tasks.length === 0) message = error ? "" : "No tasks added yet.";
  else if (sortedTasks.length === 0) message = "No matching tasks.";

  return (
    <div className="bg-secondary rounded-md shadow-md mx-10 p-5">
      {error && (
        <p role="alert" className="text-center text-red-600 font-medium pb-3">
          {error}
        </p>
      )}
      {message && <p className="text-center text-gray-500">{message}</p>}
      <div className="flex flex-col md:grid md:grid-cols-3 lg:grid-cols-4 gap-2.5">
        {sortedTasks.map((task) => (
          <div
            key={task._id}
            className="bg-task-card flex flex-col gap-3.5 p-4 border-1 rounded-md hover:shadow-lg transition-all"
          >
            <div className="flex justify-between">
              <p className="font-bold">{task.category}</p>
              <div className="flex gap-4">
                <button
                  aria-label="Edit task"
                  className="cursor-pointer"
                  onClick={() => {
                    setEditTask(task);
                    setModalOpen(true);
                  }}
                >
                  <AiOutlineEdit size={20} />
                </button>
                <button
                  aria-label="Delete task"
                  className="cursor-pointer"
                  onClick={() => deleteTask(task._id)}
                >
                  <MdDelete size={20} />
                </button>
                <button
                  aria-label={task.pinned ? "Unpin task" : "Pin task"}
                  className="cursor-pointer"
                  onClick={() => togglePinTask(task._id)}
                >
                  {task.pinned ? (
                    <RiUnpinFill size={20} />
                  ) : (
                    <MdPushPin size={20} />
                  )}
                </button>
              </div>
            </div>
            <h2 className="font-bold break-words">{task.title}</h2>
            <p className="break-words">{task.description}</p>
            <div className="flex items-center font-medium justify-between mt-auto">
              <Badge value={task.progress} />
              <Badge value={task.priority} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
