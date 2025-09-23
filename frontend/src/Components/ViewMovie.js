import React from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";

export default function ViewMovie() {
  const location = useLocation();
  const movie = location.state; // Movie data passed from Dashboard
  const userId = localStorage.getItem("userId"); // stored during login

  if (!movie) {
    return <div className="text-center mt-5 text-white">No movie data found.</div>;
  }

  // ✅ Ensure correct thumbnail + video URLs
  const thumbnailUrl = movie.thumbnail?.startsWith("http")
    ? movie.thumbnail
    : `http://localhost:3000/${movie.thumbnail}`;

  const videoUrl = movie.video?.startsWith("http")
    ? movie.video
    : `http://localhost:3000/${movie.video}`;

  // ✅ Save to History (triggered when play starts)
  // ✅ Save to History (triggered when play starts)
const handlePlay = async () => {
  try {
    await axios.post("http://localhost:3000/api/watchhistory/add", {
      userId,
      movieId: movie._id || movie.id, // handle both _id and id
    });
    console.log("Saved to history ✅");
  } catch (err) {
    console.error("Error saving to history:", err);
  }
};


  return (
    <div
      className="bg-dark text-white min-vh-100"
      style={{ paddingTop: "2rem", paddingBottom: "2rem" }}
    >
      <div className="container">
        <h2 className="mb-4">{movie.title}</h2>
        <div className="row g-4">
          {/* Thumbnail Section */}
          <div className="col-md-6 text-center">
            <img
              src={thumbnailUrl}
              alt={movie.title}
              className="img-fluid rounded shadow"
              style={{ maxHeight: "400px", objectFit: "cover" }}
              onError={(e) => (e.target.src = "/fallback.jpg")}
            />
          </div>

          {/* Video Player Section */}
          <div className="col-md-6">
            <video
              controls
              className="w-100 rounded shadow mb-3"
              style={{ maxHeight: "400px", backgroundColor: "#000" }}
              onPlay={handlePlay} // ✅ Save to history when video starts
            >
              <source src={videoUrl} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
            <p className="lead">{movie.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
