import { useContext, useEffect, useState } from "react";
import { IoSearch } from "react-icons/io5";
import { MdAdd, MdFilterList } from "react-icons/md";
import TaskContext from "../context/TaskContext";

const FILTER_GROUPS = [
  {
    label: "Filter by Progress",
    options: ["Not Started", "In Progress", "Completed"],
  },
  { label: "Filter by Priority", options: ["High", "Medium", "Low"] },
];

export const TaskManagementHead = ({
  filter,
  onFilterChange,
  searchTitle,
  handleSearch,
}) => {
  const { setModalOpen, setEditTask } = useContext(TaskContext);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const selectFilter = (option) => {
    onFilterChange(option);
    setIsDropdownOpen(false); // Close the dropdown after selection
  };

  const handleOutsideClick = (e) => {
    if (!e.target.closest("#filter-dropdown")) {
      setIsDropdownOpen(false);
    }
  };

  // Attach and detach the event listener
  useEffect(() => {
    document.addEventListener("click", handleOutsideClick);
    return () => {
      document.removeEventListener("click", handleOutsideClick);
    };
  }, []);

  return (
    <>
      <div className="flex flex-col relative px-10 py-3 justify-center gap-2.5">
        <div className="md:hidden search-bar w-full flex items-center border-2 mx-auto border-text-color gap-2 p-1 rounded-md">
          <IoSearch size={25} />
          <input
            type="text"
            name="search-bar"
            id="search-bar"
            className="border-none focus:outline-none w-full"
            placeholder="Search task title"
            aria-label="Search task title"
            value={searchTitle}
            onChange={handleSearch}
          />
        </div>
        <div className="flex items-center justify-between">
          <h1 className="text-text-color text-2xl font-bold">
            Manage Your Task
          </h1>
          <div id="filter-dropdown" className="flex items-center relative gap-7">
            {/* Filter Button */}
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              aria-label="Filter tasks"
              aria-expanded={isDropdownOpen}
              className="cursor-pointer relative flex items-center gap-2 font-medium"
            >
              <MdFilterList size={25} />
              {filter}
            </button>

            {/* Filter options */}
            {isDropdownOpen && (
              <div className="absolute top-10 right-30 md:right-40 w-[200px] md:w-full bg-white border border-gray-200 rounded-md shadow-lg z-50">
                {FILTER_GROUPS.map(({ label, options }) => (
                  <div key={label} className="p-2 border-b border-gray-200">
                    <h3 className="font-semibold mb-2">{label}</h3>
                    {options.map((option) => (
                      <button
                        key={option}
                        onClick={() => selectFilter(option)}
                        aria-pressed={filter === option}
                        className={`block w-full text-left px-4 py-2 cursor-pointer hover:bg-gray-100 ${
                          filter === option ? "bg-gray-100 font-bold" : ""
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                ))}
                <div className="p-2">
                  <button
                    onClick={() => selectFilter("")}
                    className="block w-full text-left px-4 py-2 cursor-pointer hover:bg-gray-100 text-red-500"
                  >
                    Clear Filter
                  </button>
                </div>
              </div>
            )}
            {/* Small Screen Task Add Button */}
            <button
              onClick={() => {
                setEditTask(null); // Resets edit task state
                setModalOpen(true); // Opens modal for adding a new task
              }}
              aria-label="New task"
              className="bg-button-bg md:hidden flex justify-center items-center gap-1 px-5 py-3 font-bold rounded-lg border-2 border-text-color cursor-pointer"
            >
              <MdAdd size={20} />
            </button>
            {/* Add Button */}
            <button
              onClick={() => {
                setEditTask(null);
                setModalOpen(true); // Opens modal for adding a new task
              }}
              className="bg-button-bg hidden md:flex justify-center items-center gap-1 px-5 py-3 font-bold rounded-lg border-2 border-text-color cursor-pointer"
            >
              <MdAdd size={20} /> New Task
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
