import { useEffect, useState } from "react";
import "./App.css";

const API = "http://127.0.0.1:8000";

function App() {
  const [tasks, setTasks] = useState([]);
  const [taskName, setTaskName] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [loading, setLoading] = useState(false);

  // Popup state
  const [message, setMessage] = useState("");
  const [showPopup, setShowPopup] = useState(false);

  // Show popup
  const showMessage = (text) => {
    setMessage(text);
    setShowPopup(true);
  };

  // Close popup
  const closePopup = () => {
    setShowPopup(false);
    setMessage("");
  };

  // =========================
  // GET ALL TASKS
  // =========================
  const fetchTasks = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API}/tasks`);

      if (!response.ok) {
        throw new Error("Failed to load tasks");
      }

      const data = await response.json();

      console.log("Tasks from backend:", data);

      // Newest task sabse upar
      setTasks([...data].reverse());

    } catch (error) {
      console.error(error);
      showMessage("Error loading tasks");
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // ADD TASK
  // =========================
  const addTask = async () => {
    if (!taskName.trim() || !taskDescription.trim()) {
      showMessage("Please enter task name and description");
      return;
    }

    try {
      const response = await fetch(`${API}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          taskname: taskName,
          taskbody: taskDescription,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to add task");
      }

      setTaskName("");
      setTaskDescription("");

      await fetchTasks();

      showMessage("Task added successfully!");
    } catch (error) {
      console.error(error);
      showMessage("Task add nahi hua: " + error.message);
    }
  };

  // =========================
  // DELETE TASK
  // =========================
  const deleteTask = async (taskId) => {
    try {
      const response = await fetch(`${API}/tasks/${taskId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete task");
      }

      await fetchTasks();

      showMessage("Task deleted successfully!");
    } catch (error) {
      console.error(error);
      showMessage("Task delete nahi hua");
    }
  };

  // =========================
  // START UPDATE
  // =========================
  const startUpdate = (taskId, oldName, oldBody) => {
    setEditingTaskId(taskId);
    setTaskName(oldName);
    setTaskDescription(oldBody);
  };

  // =========================
  // UPDATE TASK
  // =========================
  const updateTask = async () => {
    if (!taskName.trim() || !taskDescription.trim()) {
      showMessage("Please enter task name and description");
      return;
    }

    try {
      const response = await fetch(`${API}/tasks/${editingTaskId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          taskname: taskName,
          taskbody: taskDescription,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to update task");
      }

      setTaskName("");
      setTaskDescription("");
      setEditingTaskId(null);

      await fetchTasks();

      showMessage("Task updated successfully!");
    } catch (error) {
      console.error(error);
      showMessage("Task update nahi hua: " + error.message);
    }
  };

  // =========================
  // CANCEL UPDATE
  // =========================
  const cancelUpdate = () => {
    setEditingTaskId(null);
    setTaskName("");
    setTaskDescription("");
  };

  // =========================
  // LOAD TASKS
  // =========================
  useEffect(() => {
    fetchTasks();
  }, []);

  return (
    <div className="app">
      <div className="container">

        <h1>Task Management</h1>

        <p className="subtitle">
          Manage your tasks easily
        </p>

        {/* FORM */}
        <div className="form">

          <input
            type="text"
            placeholder="Task name"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
          />

          <input
            type="text"
            placeholder="Task description"
            value={taskDescription}
            onChange={(e) => setTaskDescription(e.target.value)}
          />

          {editingTaskId === null ? (
            <button onClick={addTask}>
              Add Task
            </button>
          ) : (
            <>
              <button onClick={updateTask}>
                Update Task
              </button>

              <button onClick={cancelUpdate}>
                Cancel
              </button>
            </>
          )}

        </div>

        {/* TASK SECTION */}
        <div className="tasks-section">

          <h2>Your Tasks</h2>

          {loading ? (
            <p>Loading tasks...</p>
          ) : tasks.length === 0 ? (
            <p>No tasks found</p>
          ) : (
            <div className="task-list">

              {tasks.map((task) => (

                <div
                  className="task-card"
                  key={task.id}
                >

                  <div className="task-content">

                    <h3>
                      {task.taskname}
                    </h3>

                    <p>
                      {task.taskbody}
                    </p>

                  </div>

                  <div className="task-buttons">

                    <button
                      className="update-btn"
                      onClick={() =>
                        startUpdate(
                          task.id,
                          task.taskname,
                          task.taskbody
                        )
                      }
                    >
                      Update
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => deleteTask(task.id)}
                    >
                      Delete
                    </button>

                  </div>

                </div>

              ))}

            </div>
          )}

        </div>

      </div>

      {/* =========================
          CUSTOM OK POPUP
      ========================= */}
      {showPopup && (
        <div className="popup-overlay">

          <div className="popup-box">

            <p>{message}</p>

            <button onClick={closePopup}>
              OK
            </button>

          </div>

        </div>
      )}

    </div>
  );
}

export default App;