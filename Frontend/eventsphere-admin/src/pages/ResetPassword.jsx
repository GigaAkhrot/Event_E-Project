
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import "../components/Auth.css";

const API_URL = "http://localhost:5000";

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (password.length < 8) {
      setMessage("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/reset-password/${token}`,
        { password }
      );

      setMessage(response.data.message);
      setSuccess(true);

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Password reset failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-overlay">
      <div className="auth-modal auth-reset">
        <div className="auth-bubbles">
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
        </div>

        <div className="auth-panel">
          <div className="auth-content">
            <p className="auth-eyebrow">EVENTSPHERE</p>

            <h2>
              {success ? "Password Updated!" : "Reset Password"}
            </h2>

            <p className="auth-subtitle">
              {success
                ? "Your password has been changed successfully."
                : "Create a new password for your account."}
            </p>

            {!success && (
              <form onSubmit={handleSubmit}>
                <label>
                  New Password
                  <input
                    type="password"
                    placeholder="Enter new password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </label>

                <label>
                  Confirm New Password
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </label>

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
                  {loading ? "Please wait..." : "Update Password"}
                </button>
              </form>
            )}

            {success && (
              <>
                <p className="auth-message">{message}</p>

                <button
                  className="auth-submit"
                  onClick={() => navigate("/login")}
                >
                  Back to Login
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
