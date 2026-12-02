
import { useState } from "react";
import "./Auth.css";

function AuthModal({ onClose, initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode);
  const [showPassword, setShowPassword] = useState(false);

  const isLogin = mode === "login";

  const handleSubmit = (e) => {
    e.preventDefault();

    // Backend authentication will go here later.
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
                <label>
                  Full Name
                  <input type="text" placeholder="Your name" required />
                </label>
              )}

              <label>
                Email Address
                <input
                  type="email"
                  placeholder="you@example.com"
                  required
                />
              </label>

              <label>
                Password
                <div className="password-field">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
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

              <button type="submit" className="auth-submit">
                {isLogin ? "Log In" : "Create Account"}
              </button>
            </form>

            <p className="auth-switch">
              {isLogin
                ? "Don't have an account?"
                : "Already have an account?"}

              <button
                onClick={() => setMode(isLogin ? "register" : "login")}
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
