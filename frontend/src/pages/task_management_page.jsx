import { useContext, useState } from "react";
import { AddNewTask } from "../components/AddNewTask";
import { TaskLists } from "../components/TaskList";
import { TaskManagementHead } from "../components/TaskManagementHead";
import { TaskManagementNavBar } from "../components/TaskManagementNavBar";
import TaskContext from "../context/TaskContext";

export const TaskManagementPage = () => {
  const { tasks } = useContext(TaskContext);
  const [searchTitle, setSearchTitle] = useState("");
  const [filter, setFilter] = useState(""); // A progress or priority value

  const handleSearch = (e) => setSearchTitle(e.target.value);

  // Worked out on every render, so search and filter always apply together
  const query = searchTitle.trim().toLowerCase();
  const visibleTasks = tasks.filter(
    (task) =>
      (task.title ?? "").toLowerCase().includes(query) &&
      (!filter || task.progress === filter || task.priority === filter)
  );

  return (
    <div>
      <TaskManagementNavBar
        searchTitle={searchTitle}
        handleSearch={handleSearch}
      />
      <TaskManagementHead
        searchTitle={searchTitle}
        handleSearch={handleSearch}
        filter={filter}
        onFilterChange={setFilter}
      />
      <AddNewTask />
      <TaskLists visibleTasks={visibleTasks} />
    </div>
  );
};
