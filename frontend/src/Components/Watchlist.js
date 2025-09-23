
import React, { useState, useEffect } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";

export default function Watchlist() {
  const [watchlistMovies, setWatchlistMovies] = useState([]);
  const userId = localStorage.getItem("userId");

  // Fetch user's watchlist movies only
  useEffect(() => {
    const fetchData = async () => {
      try {
        if (userId) {
          const watchlistRes = await axios.get(`http://localhost:3000/api/watchlist/${userId}`);
          // API should already return full movie details since you used populate
          setWatchlistMovies(watchlistRes.data.watchlist || []);
        }
      } catch (err) {
        console.error("Error fetching watchlist:", err);
      }
    };
    fetchData();
  }, [userId]);

  const handleRemoveFromWatchlist = async (movieId) => {
  try {
    await axios.delete("http://localhost:3000/api/watchlist/remove", {
      data: { userId, movieId },
    });
    // Update UI after removal
    setWatchlistMovies((prev) =>
      prev.filter((movie) => movie.movieId._id !== movieId)
    );
  } catch (err) {
    console.error("Error removing from watchlist:", err);
  }
};


  if (!watchlistMovies.length) {
    return <div className="text-center mt-5 text-light">Your watchlist is empty</div>;
  }

  return (

     <div className="bg-dark text-white min-vh-100" style={{ paddingTop: "2rem", paddingBottom: "2rem" }}>
    
    <div className="container my-4">
      <h2 className="text-light mb-4">My Watchlist</h2>
      <div className="row g-4">
        {watchlistMovies.map((movie) => {
  if (!movie.movieId) return null; // Skip broken entries

  const thumbnailUrl = movie.movieId.thumbnail?.startsWith("http")
    ? movie.movieId.thumbnail
    : `http://localhost:3000/${movie.movieId.thumbnail}`;

  return (
    <div className="col-md-3" key={movie.movieId._id}>
      <div className="card h-100 bg-dark text-light shadow">
        <img
          src={thumbnailUrl}
          alt={movie.movieId.title}
          className="card-img-top"
          style={{ height: "200px", objectFit: "cover" }}
        />
        <div className="card-body d-flex flex-column">
          <h5 className="card-title">{movie.movieId.title}</h5>
          <button
            className="btn btn-danger btn-sm mt-auto"
            onClick={() => handleRemoveFromWatchlist(movie.movieId._id)}
          >
            Remove from Watchlist
          </button>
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