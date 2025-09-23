import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConf, setPasswordConf] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const navigate = useNavigate();

  function registerUser(e) {
    e.preventDefault(); // prevent form reload
    const user = {
      username: name,
      email: email,
      password: password,
      confirmPassword: passwordConf,
    };

    axios
      .post("http://localhost:3000/api/signupapi", user)
      .then((response) => {
        setErrorMessage("");
        navigate("/login"); // redirect after success
      })
      .catch((error) => {
        if (error.response?.data?.errors) {
          setErrorMessage(Object.values(error.response.data.errors).join(" "));
        } else {
          setErrorMessage("Failed to connect to API");
        }
      });
  }

  return (
    <div>
      
      <div className="bg-dark text-white vh-100 d-flex justify-content-center align-items-center">
        <div
          className="card shadow-lg p-4"
          style={{ width: "100%", maxWidth: "520px", borderRadius: "15px" }}
        >
          <div className="card-body">
            <h2 className="text-center mb-4 fw-bold text-dark">
              Create Account
            </h2>

            {errorMessage && (
              <div className="alert alert-danger">{errorMessage}</div>
            )}

            <form onSubmit={registerUser}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Email</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="Enter email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">
                  Confirm Password
                </label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Confirm password"
                  value={passwordConf}
                  onChange={(e) => setPasswordConf(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 py-2 fw-semibold"
              >
                Register
              </button>
            </form>

            <p className="mt-4 text-center text-muted">
              Already have an account?{" "}
              <a href="/login" className="text-decoration-none fw-semibold">
                Login here
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
