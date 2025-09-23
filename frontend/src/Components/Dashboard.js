import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";

export default function Dashboard() {
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [watchlist, setWatchlist] = useState([]);
  const userId = localStorage.getItem("userId"); // assuming logged-in userId stored in localStorage

  // Fetch movies and user's watchlist
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch movies
        const moviesRes = await axios.get("http://localhost:3000/api/retrieve_movie_api");
        setMovies(moviesRes.data.data || []);

        // Fetch watchlist if user logged in
        if (userId) {
          const watchlistRes = await axios.get(`http://localhost:3000/api/watchlist/${userId}`);
          //const watchlistIds = watchlistRes.data.watchlist.map((item) => item.id);
          //setWatchlist(watchlistIds);
          const list = watchlistRes.data.watchlist || [];
          const ids = list
          .map((item) => {
         // supports both populated and unpopulated forms
         if (item?.movieId && typeof item.movieId === "object") {
       return String(item.movieId._id || item.movieId.id);
     }
     return String(item?.movieId || item?.id || item?._id);
   })
   .filter(Boolean);
 setWatchlist(ids);


        }
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userId]);

  // Navigate to movie detail view
  const handleView = (movie) => {
    navigate("/viewmovie", { state: movie });
  };

  // Add movie to watchlist
  const handleAddToWatchlist = async (movieId) => {
    if (!userId) return alert("Please log in first!");
    try {
      await axios.post("http://localhost:3000/api/watchlist/add", { userId, movieId });
      //setWatchlist((prev) => [...prev, movieId]);
      setWatchlist((prev) => Array.from(new Set([...prev, String(movieId)])));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add to watchlist");
      console.error(err);
    }
  };

  if (loading) return <div className="text-center text-white mt-5">Loading movies...</div>;

  return (
    <div className="bg-dark text-white min-vh-100" style={{ paddingTop: "2rem", paddingBottom: "2rem" }}>
      <div className="container">
        <h2 className="mb-4">🎥 Movie Dashboard</h2>
        <div className="row">
          {movies.map((movie) => {
            //const isInWatchlist = watchlist.includes(movie.id);
            const isInWatchlist = watchlist.includes(String(movie.id));

            // ✅ Ensure thumbnail is a full URL
            const thumbnailUrl = movie.thumbnail?.startsWith("http")
              ? movie.thumbnail
              : `http://localhost:3000/${movie.thumbnail}`;

            return (
              <div className="col-md-3 mb-4" key={movie.id}>
                <div
                  className="card shadow-lg text-white"
                  style={{
                    borderRadius: "15px",
                    background: "linear-gradient(145deg, #1c1c1c, #2c2c2c)",
                    overflow: "hidden",
                    height: "500px",
                  }}
                >
                  <img
                    src={thumbnailUrl}
                    className="card-img-top"
                    alt={movie.title}
                    style={{ height: "250px", objectFit: "cover" }} // 👈 reduced height
                    onError={(e) => (e.target.src = "/fallback.jpg")} // fallback if image missing
                  />
                  <div
                    className="card-body d-flex flex-column"
                    style={{ overflowY: "auto" }}
                  >
                    <h5 className="card-title">{movie.title}</h5>
                    <p className="card-text text-light" style={{ fontSize: "0.9rem" }}>
                      {movie.description}
                    </p>
                    <div className="mt-auto">
                      <button
                        className="btn btn-primary btn-sm w-100 mb-2"
                        onClick={() => handleView(movie)}
                      >
                        View
                      </button>
                      <button
                        className={`btn btn-sm w-100 mb-2 ${
                          isInWatchlist ? "btn-success" : "btn-outline-warning"
                        }`}
                        disabled={isInWatchlist}
                        onClick={() => !isInWatchlist && handleAddToWatchlist(movie.id)}
                      >
                        {isInWatchlist ? "Added to Watchlist" : "Add to Watchlist"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}