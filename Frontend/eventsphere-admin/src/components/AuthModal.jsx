import { useAlert } from "../AlertContext";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import "./Auth.css";

const API_URL = "http://localhost:5000";

function AuthModal({ onClose, initialMode = "login" }) {
  const navigate = useNavigate();
  const { showAlert } = useAlert();

  const [mode, setMode] = useState(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [accountType, setAccountType] = useState("attendee");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  const clearAuthError = () => {
    setHasError(false);
    setMessage("");
  };

  const isLogin = mode === "login";
  const isForgot = mode === "forgot";

  const completeAuth = (data, successMessage) => {
    const { token, user } = data;

    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    window.dispatchEvent(new Event("storage"));

    showAlert(successMessage, "success");
    onClose();

    if (user?.role === "admin" || user?.role === "exhibitor") {
      navigate("/admin");
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      clearAuthError();
      setLoading(true);

      const response = await axios.post(`${API_URL}/auth/google`, {
        credential: credentialResponse.credential,
        role: "attendee",
      });

      completeAuth(response.data, "Welcome! Logged in with Google.");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Google sign-in failed. Please try again.",
      );
      setHasError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearAuthError();

    const form = e.currentTarget;

    if (!form.checkValidity()) {
      const invalidField = form.querySelector(":invalid");
      setMessage(
        invalidField?.validationMessage || "Please check your details.",
      );
      setHasError(true);
      return;
    }

    if (isForgot) {
      try {
        setLoading(true);
        const response = await axios.post(`${API_URL}/forgot-password`, {
          email,
        });
        setMessage(response.data.message);
      } catch (error) {
        setMessage(
          error.response?.data?.message ||
            "Could not send reset email. Please try again.",
        );
        setHasError(true);
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      setMessage("Passwords do not match.");
      setHasError(true);
      return;
    }

    try {
      setLoading(true);

      const response = isLogin
        ? await axios.post(`${API_URL}/login`, { email, password })
        : await axios.post(`${API_URL}/register`, {
            name,
            email,
            password,
            role: accountType,
          });

      completeAuth(
        response.data,
        isLogin
          ? "Welcome back! You're logged in."
          : "Your account has been created successfully!",
      );
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
      setHasError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div
        className={`auth-modal auth-${mode} ${hasError ? "auth-error" : ""}`}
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
            <img
              src="/transparentBgLogo.png"
              alt="EventSphere Logo"
              className="auth-logo"
            />

            <p className="auth-eyebrow">EVENTSPHERE</p>

            <h2>
              {isForgot
                ? "Forgot Password?"
                : isLogin
                  ? "Welcome Back"
                  : "Join the Experience"}
            </h2>

            <p className="auth-subtitle">
              {isForgot
                ? "Enter your email and we'll send you a password reset link."
                : isLogin
                  ? "Your next experience awaits."
                  : "Create your account and discover what's next."}
            </p>

            <form onSubmit={handleSubmit} noValidate>
              {!isLogin && !isForgot && (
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

              {!isForgot && (
                <>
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
                </>
              )}

              {isLogin && (
                <div className="auth-options">
                  <label className="remember-option">
                    <input type="checkbox" />
                    Remember me
                  </label>

                  <button
                    type="button"
                    className="forgot-password"
                    onClick={() => {
                      setMode("forgot");
                      setMessage("");
                    }}
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {message && (
                <p className="auth-message" role="alert">
                  {message}
                </p>
              )}

              <button type="submit" className="auth-submit" disabled={loading}>
                {loading
                  ? "Please wait..."
                  : isForgot
                    ? "Send Reset Link"
                    : isLogin
                      ? "Log In"
                      : "Create Account"}
              </button>
            </form>

            {!isForgot && accountType === "attendee" && (
              <div className="google-auth-wrap">
                <GoogleLogin
                  text="continue_with"
                  onSuccess={handleGoogleSuccess}
                  onError={() => {
                    setMessage("Google sign-in was cancelled or failed.");
                    setHasError(true);
                  }}
                />
              </div>
            )}

            <p className="auth-switch">
              {isForgot
                ? "Remembered your password?"
                : isLogin
                  ? "Don't have an account?"
                  : "Already have an account?"}

              <button
                type="button"
                onClick={() => {
                  setMode(isForgot ? "login" : isLogin ? "register" : "login");
                  setMessage("");
                }}
              >
                {isForgot ? "Back to Login" : isLogin ? "Create one" : "Log in"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthModal;