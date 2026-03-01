import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../constants";
import classes from "./Dashboard.module.css";
import { toast, Toaster } from "react-hot-toast";

const Dashboard = () => {
  const navigate = useNavigate();
  const [canvases, setCanvases] = useState([]);
  const [newCanvasName, setNewCanvasName] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
    }
  }, [token, navigate]);

  const fetchCanvases = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/canvases/dashboard`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (res.ok) {
        setCanvases(data.canvases);
      } else {
        console.error("Failed to fetch canvases:", data);
      }
    } catch (error) {
      console.error("Error fetching canvases:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchCanvases();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleCreateCanvas = async (e) => {
    e.preventDefault();
    if (!newCanvasName.trim()) return;

    try {
      const res = await fetch(`${API_BASE_URL}/canvases/dashboard`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newCanvasName }),
      });
      const data = await res.json();
      if (res.ok) {
        navigate(`/canvas/${data._id}`);
      } else {
        console.error("Failed to create canvas:", data);
      }
    } catch (error) {
      console.error("Error creating canvas:", error);
    }
  };

  const handleDeleteCanvas = async (canvasId) => {
    if (!window.confirm("Are you sure you want to delete this canvas?")) return;

    try {
      const res = await fetch(`${API_BASE_URL}/canvases/${canvasId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        setCanvases(canvases.filter((canvas) => canvas._id !== canvasId));
      } else {
        const data = await res.json();
        console.error("Failed to delete canvas:", data);
      }
    } catch (error) {
      console.error("Error deleting canvas:", error);
    }
  };

  const handleShareCanvas = async (canvasId) => {
    const shareEmail = prompt("Enter the email of the user to share with:");
    if (!shareEmail) return;

    try {
      const res = await fetch(`${API_BASE_URL}/canvases/${canvasId}/share/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email: shareEmail }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Canvas shared successfully!");
      } else {
        console.error("Failed to share canvas:", data);
        toast.error("Failed to share canvas");
      }
    } catch (error) {
      console.error("Error sharing canvas:", error);
      toast.error("An error occurred while sharing canvas");
    }
  };

  const handleCanvasClick = (canvasId) => {
    navigate(`/canvas/${canvasId}`);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  if (!token) {
    return null;
  }

  if (loading) {
    return (
      <div className={classes.loadingContainer}>
        <p className={classes.loadingText}>Loading...</p>
      </div>
    );
  }

  return (
    <div className={classes.container}>
      <Toaster />
      <header className={classes.header}>
        <h1 className={classes.title}>Dashboard</h1>
        <button className={classes.logoutButton} onClick={handleLogout}>
          Logout
        </button>
      </header>

      <div className={classes.createSection}>
        <button className={classes.createButton} onClick={() => setShowCreateForm(!showCreateForm)}>
          {showCreateForm ? "Cancel" : "Create New Canvas"}
        </button>

        {showCreateForm && (
          <form className={classes.form} onSubmit={handleCreateCanvas}>
            <input
              className={classes.input}
              type="text"
              placeholder="Canvas Name"
              value={newCanvasName}
              onChange={(e) => setNewCanvasName(e.target.value)}
              required
            />
            <button className={classes.submitButton} type="submit">
              Create
            </button>
          </form>
        )}
      </div>

      <div className={classes.canvasSection}>
        <h2 className={classes.sectionTitle}>Your Canvases</h2>
        {canvases.length === 0 ? (
          <p className={classes.emptyMessage}>No canvases yet. Create one to get started!</p>
        ) : (
          <ul className={classes.canvasList}>
            {canvases.map((canvas) => (
              <li className={classes.canvasItem} key={canvas._id}>
                <span className={classes.canvasName} onClick={() => handleCanvasClick(canvas._id)}>
                  {canvas.name}
                </span>
                <div className={classes.canvasActions}>
                  <button className={classes.shareButton} onClick={() => handleShareCanvas(canvas._id)} title="Share">
                    🔗 Share
                  </button>
                  <button className={classes.deleteButton} onClick={() => handleDeleteCanvas(canvas._id)} title="Delete">
                    🗑️ Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

