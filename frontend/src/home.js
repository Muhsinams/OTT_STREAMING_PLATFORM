import React from "react";

export default function LandingPage() {
  return (
    <div className="bg-dark text-white vh-100 d-flex flex-column justify-content-center align-items-center text-center">
      <h1 className="display-4 fw-bold">🎬 OTT STREAMING PLATFORM</h1>
      <p className="lead mt-3">
        Welcome to your entertainment hub. Stream your favorite movies and shows anytime, anywhere.
      </p>
      <a href="/signup" className="btn btn-primary btn-lg mt-4 shadow-lg mx-2">
        SIGN UP
      </a>
      <a href="/login" className="btn btn-secondary btn-lg mt-4 shadow-lg mx-2">
        LOGIN
      </a>
    </div>
  );
}
