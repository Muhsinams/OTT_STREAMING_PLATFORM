import React from "react";
import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./Components/Navbar";
import LandingPage from "./Components/Landing";
import Login from "./Components/Login";
import Register from "./Components/Register";
import Dashboard from "./Components/Dashboard";
import MyAccount from "./Components/MyAccount";
import ViewMovie from "./Components/ViewMovie";
import Watchlist from "./Components/Watchlist";
import WatchHistory from "./Components/WatchHistory";


function App() {
  return (
    <Router>
      {/* Navbar is shown only once for all pages */}
      <Navbar />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/account" element={<MyAccount />} />
        <Route path="/viewmovie" element={<ViewMovie />} />
        <Route path="/watchlist" element={<Watchlist />} />
        <Route path="/history" element={<WatchHistory />} />
      </Routes>
    </Router>
  );
}

export default App;
