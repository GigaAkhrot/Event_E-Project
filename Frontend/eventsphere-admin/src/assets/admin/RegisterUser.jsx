import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles, User, Mail, Lock, Shield } from "lucide-react";

export default function RegisterUser() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "attendee",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/register/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Registration failed");
      } else {
        setSuccess(data.message || "User registered successfully!");
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        setTimeout(() => {
          if (data.user.role === "admin") {
            navigate("/admin");
          } else {
            navigate("/");
          }
        }, 1000);
      }
    } catch (err) {
      setError("Server se connect nahi ho saka. Backend check karein.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center p-3"
      style={{
        background: "linear-gradient(135deg, #090d16 0%, #111827 50%, #1e1b4b 100%)",
      }}
    >
      <div
        className="card border-0 shadow-lg text-white w-100"
        style={{
          maxWidth: "440px",
          background: "rgba(17, 24, 39, 0.92)",
          border: "1px solid rgba(139, 92, 246, 0.3)",
          borderRadius: "16px",
        }}
      >
        <div className="card-body p-4 p-md-5">
          {/* Header */}
          <div className="text-center mb-4">
            <div
              className="d-inline-flex align-items-center justify-content-center rounded-3 mb-2"
              style={{
                width: "46px",
                height: "46px",
                background: "linear-gradient(135deg, #2563eb, #7c3aed)",
              }}
            >
              <Sparkles size={22} color="#fff" />
            </div>
            <h4 className="fw-bold mb-1">Register User</h4>
            <p className="small mb-0" style={{ color: "#a5b4fc" }}>
              EventSphere Management System
            </p>
          </div>

          {error && <div className="alert alert-danger py-2 small">{error}</div>}
          {success && <div className="alert alert-success py-2 small">{success}</div>}

          <form onSubmit={handleSubmit}>
            {/* Name */}
            <div className="mb-3">
              <label className="form-label small text-light">Full Name</label>
              <div className="input-group">
                <span className="input-group-text bg-dark border-secondary text-light">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  name="name"
                  className="form-control bg-dark text-white border-secondary"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={handleChange}
                  minLength={2}
                  maxLength={80}
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div className="mb-3">
              <label className="form-label small text-light">Email Address</label>
              <div className="input-group">
                <span className="input-group-text bg-dark border-secondary text-light">
                  <Mail size={16} />
                </span>
                <input
                  type="email"
                  name="email"
                  className="form-control bg-dark text-white border-secondary"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="mb-3">
              <label className="form-label small text-light">Password</label>
              <div className="input-group">
                <span className="input-group-text bg-dark border-secondary text-light">
                  <Lock size={16} />
                </span>
                <input
                  type="password"
                  name="password"
                  className="form-control bg-dark text-white border-secondary"
                  placeholder="Minimum 8 characters"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={8}
                  required
                />
              </div>
            </div>

            {/* Role */}
            <div className="mb-4">
              <label className="form-label small text-light">Select Role</label>
              <div className="input-group">
                <span className="input-group-text bg-dark border-secondary text-light">
                  <Shield size={16} />
                </span>
                <select
                  name="role"
                  className="form-select bg-dark text-white border-secondary"
                  value={formData.role}
                  onChange={handleChange}
                >
                  <option value="attendee">Attendee</option>
                  <option value="exhibitor">Exhibitor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn w-100 text-white fw-semibold py-2"
              style={{
                background: "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)",
                borderRadius: "10px",
              }}
            >
              {loading ? "Registering..." : "Register"}
            </button>
          </form>

          {/* Login Link */}
          <div className="text-center mt-4 small">
            <span className="text-secondary">Already have an account? </span>
            <Link to="/login" className="text-decoration-none fw-semibold" style={{ color: "#818cf8" }}>
              Login here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}