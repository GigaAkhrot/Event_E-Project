import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Auth.css";

const API_URL = "http://localhost:5000";

function AuthModal({ onClose, initialMode = "login" }) {
  const navigate = useNavigate();

  const [mode, setMode] = useState(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [accountType, setAccountType] = useState("attendee");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const isLogin = mode === "login";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!isLogin && password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      let response;

      if (isLogin) {
        response = await axios.post(`${API_URL}/login`, {
          email,
          password,
        });
      } else {
        response = await axios.post(`${API_URL}/register/register`, {
          name,
          email,
          password,
          role: accountType,
        });
      }

      const { token, user } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      window.dispatchEvent(new Event("storage"));

      alert(isLogin ? "Login successful!" : "Account created successfully!");

      onClose();

      if (user?.role === "admin" || user?.role === "exhibitor") {
        navigate("/admin");
      }
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div
        className={`auth-modal auth-${mode}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="auth-bubbles">
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
        </div>

        <div className="auth-panel">
          <button
            className="auth-close"
            onClick={onClose}
            aria-label="Close authentication"
          >
            ×
          </button>

          <div className="auth-content">
            <p className="auth-eyebrow">EVENTSPHERE</p>

            <h2>{isLogin ? "Welcome Back" : "Join the Experience"}</h2>

            <p className="auth-subtitle">
              {isLogin
                ? "Your next experience awaits."
                : "Create your account and discover what's next."}
            </p>

            <form onSubmit={handleSubmit}>
              {!isLogin && (
                <>
                  <label>
                    Full Name
                    <input
                      type="text"
                      placeholder="Your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </label>

                  <label className="account-type-label">
                    I want to join as
                    <select
                      className="account-type-select"
                      value={accountType}
                      onChange={(e) => setAccountType(e.target.value)}
                    >
                      <option value="attendee">Attendee</option>
                      <option value="exhibitor">Exhibitor</option>
                    </select>
                  </label>
                </>
              )}

              <label>
                Email Address
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </label>

              <label>
                Password
                <div className="password-field">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </label>

              {!isLogin && (
                <label>
                  Confirm Password
                  <input
                    type="password"
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </label>
              )}

              {isLogin && (
                <div className="auth-options">
                  <label className="remember-option">
                    <input type="checkbox" />
                    Remember me
                  </label>

                  <button type="button" className="forgot-password">
                    Forgot password?
                  </button>
                </div>
              )}

              {message && (
                <p className="auth-message" role="alert">
                  {message}
                </p>
              )}

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading
                  ? "Please wait..."
                  : isLogin
                    ? "Log In"
                    : "Create Account"}
              </button>
            </form>

            <p className="auth-switch">
              {isLogin
                ? "Don't have an account?"
                : "Already have an account?"}

              <button
                type="button"
                onClick={() => {
                  setMode(isLogin ? "register" : "login");
                  setMessage("");
                }}
              >
                {isLogin ? "Create one" : "Log in"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthModal;