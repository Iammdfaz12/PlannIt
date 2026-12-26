import { useContext, useState } from "react";
import TaskContext from "../context/TaskContext";

const EMPTY_TASK = {
  category: "",
  title: "",
  description: "",
  progress: "Not Started",
  priority: "High",
};

export const AddNewTask = () => {
  const { isModalOpen } = useContext(TaskContext);
  // Mounted only while open, so every opening starts from fresh data
  return isModalOpen ? <TaskForm /> : null;
};

const TaskForm = () => {
  const { addTask, updateTask, editTask, setEditTask, setModalOpen } =
    useContext(TaskContext);
  const [taskData, setTaskData] = useState({ ...EMPTY_TASK, ...editTask });
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (e) => {
    setTaskData({ ...taskData, [e.target.name]: e.target.value });
  };

  const closeForm = () => {
    setModalOpen(false);
    setEditTask(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !taskData.priority ||
      !taskData.progress ||
      !taskData.title.trim() ||
      !taskData.description.trim() ||
      !taskData.category
    ) {
      setErrorMessage("Please fill all fields");
      return;
    }

    setErrorMessage("");
    setIsSaving(true);
    try {
      if (editTask) {
        await updateTask(editTask._id, taskData);
      } else {
        await addTask(taskData);
      }
      closeForm();
    } catch (error) {
      console.error("Could not save task:", error.message);
      setErrorMessage("Could not save the task. Please try again.");
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 overflow-y-auto py-10 md:pt-20 bg-[#ffffff3c] backdrop-blur-sm z-50">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="add-task-container flex flex-col justify-center items-center bg-secondary w-full md:w-[500px] shadow-2xl rounded-lg px-10 mx-auto">
        <h1 className="pt-5 font-bold text-text-color text-xl">
          {editTask ? "Edit Task" : "Add New Task"}
        </h1>
        <div className="py-8 w-full flex flex-col gap-5">
          <div className="category">
            <p className="text-text-color font-medium text-[20px] pb-3">
              Select Category:
            </p>
            <div className="category flex gap-3 items-center">
              <input
                type="radio"
                id="mobileApp"
                name="category"
                value="Mobile Application"
                checked={taskData.category === "Mobile Application"}
                onChange={handleChange}
                className="hidden peer/mobileApp"
              />
              <label
                className="category-button px-3.5 py-3 border-2 text-[10px] border-mobileapp-text text-mobileapp-text rounded-md cursor-pointer transition duration-300 peer-checked/mobileApp:bg-mobileapp-bg font-bold"
                htmlFor="mobileApp"
              >
                Mobile Application
              </label>
              <input
                type="radio"
                id="website"
                name="category"
                value="Website"
                checked={taskData.category === "Website"}
                onChange={handleChange}
                className="hidden peer/website"
              />
              <label
                className="category-button px-3.5 py-3 border-2 text-[10px] border-website-text text-website-text rounded-md cursor-pointer transition duration-300 peer-checked/website:bg-website-bg font-bold"
                htmlFor="website"
              >
                Website
              </label>
              <input
                type="radio"
                id="other"
                name="category"
                value="Other"
                checked={taskData.category === "Other"}
                onChange={handleChange}
                className="hidden peer/other"
              />
              <label
                className="category-button px-3.5 py-3 text-[10px] border-2 text-other-text border-other-text rounded-lg cursor-pointer transition duration-300 peer-checked/other:bg-other-bg font-bold"
                htmlFor="other"
              >
                Other
              </label>
            </div>
          </div>
          <div className="w-full flex flex-col gap-2">
            <p className="font-medium text-md text-text-color">
              Task Title
            </p>
            <input
              type="text"
              name="title"
              id="title"
              placeholder="Enter title"
              aria-label="Task title"
              value={taskData.title}
              onChange={handleChange}
              className="border-2 border-text-color rounded-md p-1.5 "
            />
          </div>
          <div className="w-full flex flex-col gap-2">
            <p className="font-medium text-md text-text-color">
              Task Description
            </p>
            <textarea
              name="description"
              id="description"
              rows={4}
              value={taskData.description}
              onChange={handleChange}
              placeholder="Enter Description"
              aria-label="Task description"
              className="border-2 border-text-color rounded-md p-1.5 h-28 resize-none"
            />
          </div>
          <div className="w-full flex justify-between items-center gap-8">
            <div className="flex flex-col gap-2 w-full">
              <p className="font-medium text-md text-text-color">
                Task Progress
              </p>
              <select
                name="progress"
                id="task-progress"
                aria-label="Task progress"
                value={taskData.progress}
                onChange={handleChange}
                className="border-2 px-2 py-1.5 w-full rounded-md focus:outline-3 focus:border-none"
              >
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            <div className="flex flex-col gap-2 w-full">
              <p className="font-medium text-md text-text-color">
                Task Priority
              </p>
              <select
                name="priority"
                id="task-priority"
                aria-label="Task priority"
                value={taskData.priority}
                onChange={handleChange}
                className="border-2 px-2 py-1.5 w-full rounded-md focus:outline-3 focus:border-none"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>
          {errorMessage && (
            <p role="alert" className="text-red-600 text-sm font-medium">
              {errorMessage}
            </p>
          )}
          <div className="flex justify-between mt-4">
            <button
              type="button"
              onClick={closeForm}
              className="border-button-bg border-2 rounded-md font-bold px-5 py-2.5 cursor-pointer text-button-bg hover:bg-button-bg hover:text-text-color hover:border-text-color"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="bg px-5 py-2.5 bg-button-bg border-2 border-text-color rounded-md font-medium cursor-pointer hover:bg-transparent hover:border-button-bg hover:text-button-bg disabled:opacity-50"
            >
              {isSaving ? "Saving..." : editTask ? "Update Task" : "Add Task"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
