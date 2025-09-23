import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

export default function LandingPage() {
  // Array of Malayalam movie poster URLs
  const posters = [
    "https://i.ibb.co/ZYW3VTp/brown-brim.png", 
    "https://i.ibb.co/8m8d0h6/red-scarf.png", 
    "https://i.ibb.co/7CQVJNm/blue-beanie.png", 
    "https://i.ibb.co/fvYqL5G/movie1.jpg", 
    "https://i.ibb.co/9q2Q3RJ/movie2.jpg" 
  ];

  const [currentPoster, setCurrentPoster] = useState(0);

  // Change poster every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPoster((prev) => (prev + 1) % posters.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [posters.length]);

  const backgroundStyle = {
    backgroundImage: `url(${posters[currentPoster]})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    minHeight: "100vh",
    transition: "background-image 1s ease-in-out",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
    color: "white",
    position: "relative",
  };

  const overlayStyle = {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    zIndex: 1,
  };

  const contentStyle = {
    position: "relative",
    zIndex: 2,
    padding: "2rem",
  };

  return (
    <div style={backgroundStyle}>
      <div style={overlayStyle}></div>
      <div style={contentStyle} className="container">
        <h1 className="display-4 fw-bold mb-3">🎬 OTT STREAMING PLATFORM</h1>
        <p className="lead mb-4">
          Welcome to your entertainment hub. Stream your favorite movies and shows anytime, anywhere.
        </p>
        <div>
          <a href="/register" className="btn btn-primary btn-lg shadow-lg me-2">
            REGISTER
          </a>
          <a href="/login" className="btn btn-secondary btn-lg shadow-lg">
            LOGIN
          </a>
        </div>
      </div>
    </div>
  );
}