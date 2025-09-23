import React, { useState, useEffect } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";

export default function WatchHistory() {
  const [history, setHistory] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const itemsPerPage = 4;
  const userId = localStorage.getItem("userId");

  // ✅ Fetch history from backend
  const fetchHistory = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:3000/api/watchhistory/${userId}`);
      setHistory(res.data.history || []);
    } catch (err) {
      console.error("Error fetching history:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [userId]);

  // ✅ Delete a history item
  const handleDelete = async (movieId) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this history item?");
    if (!confirmDelete) return;

    try {
      await axios.delete("http://localhost:3000/api/watchhistory/remove", { data: { userId, movieId } });
      fetchHistory(); // Refresh history after deletion
    } catch (err) {
      console.error("Error deleting history:", err);
      alert("Failed to delete history item");
    }
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = history.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(history.length / itemsPerPage);

  const cardStyle = {
    borderRadius: "15px",
    background: "linear-gradient(145deg, #1c1c1c, #2c2c2c)",
    overflow: "hidden",
    transition: "transform 0.3s, box-shadow 0.3s",
  };
  const cardHover = { transform: "translateY(-5px)", boxShadow: "0 8px 20px rgba(255, 255, 255, 0.2)" };
  const buttonStyle = { transition: "0.3s" };
  const buttonHover = { boxShadow: "0 0 10px rgba(255, 0, 0, 0.7)", transform: "scale(1.05)" };

  if (!userId) return <div className="text-center text-white mt-5">Please log in to view your watch history.</div>;
  if (loading) return <div className="text-center text-white mt-5">Loading watch history...</div>;

  return (
    <div className="bg-dark text-white vh-100" style={{ paddingTop: "2rem", paddingBottom: "2rem" }}>
      <div className="container">
        <h2 className="mb-4 text-center">📜 Watch History</h2>

        {currentItems.length === 0 ? (
          <p className="text-center text-light">No history found</p>
        ) : (
          <div className="row g-4">
            {currentItems.map((movie) => (
              <div className="col-md-6" key={movie.id}>
                <div
                  className="card h-100 text-white"
                  style={cardStyle}
                  onMouseEnter={(e) => Object.assign(e.currentTarget.style, cardHover)}
                  onMouseLeave={(e) => Object.assign(e.currentTarget.style, cardStyle)}
                >
                  <div className="card-body">
                    <h5 className="card-title">{movie.title}</h5>
                    <p className="card-text">
                      <strong>Last Viewed:</strong> {new Date(movie.watchedAt).toLocaleDateString()}
                    </p>
                    <button
                      className="btn btn-danger"
                      style={buttonStyle}
                      onMouseEnter={(e) => Object.assign(e.currentTarget.style, buttonHover)}
                      onMouseLeave={(e) => Object.assign(e.currentTarget.style, buttonStyle)}
                      onClick={() => handleDelete(movie.id)}
                    >
                      Delete History
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav className="mt-4">
            <ul className="pagination justify-content-center">
              {[...Array(totalPages)].map((_, index) => (
                <li key={index} className={`page-item ${currentPage === index + 1 ? "active" : ""}`}>
                  <button className="page-link" onClick={() => setCurrentPage(index + 1)}>
                    {index + 1}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </div>
  );
}
