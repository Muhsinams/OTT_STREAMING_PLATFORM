import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const loggedInPaths = ["/dashboard", "/account", "/watchlist", "/history", "/viewmovie"];
  const isLoggedIn = loggedInPaths.some(path =>
    location.pathname.startsWith(path)
  );

  const handleLogout = () => {
    setShowLogoutModal(false);
    navigate("/"); // Redirect to home
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
        <div className="container">
          <Link className="navbar-brand fw-bold" to="/">
            OTT Platform
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto align-items-center">
              {isLoggedIn ? (
                <>
                  <li className="nav-item mx-1">
                    <Link className="nav-link nav-hover" to="/dashboard">Movies</Link>
                  </li>
                  <li className="nav-item mx-1">
                    <Link className="nav-link nav-hover" to="/watchlist">Watchlist</Link>
                  </li>
                  <li className="nav-item mx-1">
                    <Link className="nav-link nav-hover" to="/history">History</Link>
                  </li>
                  <li className="nav-item mx-1">
                    <Link className="nav-link nav-hover" to="/account">My Account</Link>
                  </li>
                  <li className="nav-item mx-1">
                    <button
                      className="nav-link btn btn-outline-danger btn-sm rounded"
                      style={{ padding: "0.25rem 0.75rem" }}
                      onClick={() => setShowLogoutModal(true)}
                    >
                      Logout
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li className="nav-item mx-1">
                    <Link className="nav-link nav-hover" to="/">Home</Link>
                  </li>
                  <li className="nav-item mx-1">
                    <Link className="nav-link nav-hover" to="/login">Login</Link>
                  </li>
                  <li className="nav-item mx-1">
                    <Link className="nav-link nav-hover" to="/register">Register</Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="modal fade show" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content bg-dark text-light">
              <div className="modal-header border-0">
                <h5 className="modal-title">Confirm Logout</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowLogoutModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <p>Are you sure you want to logout?</p>
              </div>
              <div className="modal-footer border-0">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowLogoutModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
