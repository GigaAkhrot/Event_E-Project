import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Users,
  Search,
  UserPlus,
  Trash2,
  RefreshCw,
  Mail,
  Shield,
  CheckCircle2,
  Pencil,
} from "lucide-react";
import { useThemeMode } from "./Adminsidebar";

const getAnimStyle = (baseStyle, isHovered, isActive, hoverShadow) => ({
  ...baseStyle,
  backgroundPosition: isHovered ? "100% 50%" : "0% 50%",
  transform: isActive
    ? "translateY(0px) scale(0.97)"
    : isHovered
    ? "translateY(-2px) scale(1.03)"
    : "translateY(0px) scale(1)",
  boxShadow: isHovered ? hoverShadow : baseStyle.boxShadow,
});

export default function ShowUser() {
  const navigate = useNavigate();
  const { isDark } = useThemeMode();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [deletingId, setDeletingId] = useState(null);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);
  const [hoveredKey, setHoveredKey] = useState(null);
  const [activeKey, setActiveKey] = useState(null);

  const pageBg = isDark ? "#0b1120" : "#ffffff";
  const cardBg = isDark ? "#0f172a" : "#ffffff";
  const subtleBg = isDark ? "#1e293b" : "#f8fafc";
  const borderCol = isDark ? "#334155" : "#e2e8f0";
  const textMain = isDark ? "#f8fafc" : "#0f172a";
  const textSub = isDark ? "#94a3b8" : "#64748b";

  const fetchUsers = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    setError("");
    try {
      const res = await fetch("http://localhost:5000/register");
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Users load nahi ho sakay");
      } else {
        setUsers(data.users || []);
      }
    } catch (err) {
      setError("Server se connect nahi ho saka. Backend check karein.");
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleStatusChange = async (userId, nextVerifiedValue) => {
    const isVerified = nextVerifiedValue === "true";
    setUpdatingStatusId(userId);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`http://localhost:5000/register/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isVerified }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Status update nahi ho saka");
      } else {
        setUsers((prev) =>
          prev.map((u) =>
            u._id === userId ? { ...u, isVerified: data.user?.isVerified ?? isVerified } : u
          )
        );
        setSuccess(
          isVerified ? "User verified ho gaya!" : "User status unverified kar diya gaya!"
        );
      }
    } catch (err) {
      setError("Status update karte waqt server error aaya.");
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleDelete = async (userId) => {
    if (!userId || deletingId) return;

    setDeletingId(userId);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`http://localhost:5000/register/${userId}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "User delete nahi ho saka.");
      } else {
        await fetchUsers(false);
        navigate("/admin/showuser", { replace: true });
        setSuccess(data.message || "User delete ho gaya!");
      }
    } catch (err) {
      setError("Delete karte waqt server se connect nahi ho saka.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    const q = search.toLowerCase().trim();
    const matchesSearch =
      !q ||
      user.name?.toLowerCase().includes(q) ||
      user.email?.toLowerCase().includes(q) ||
      user.role?.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const badgeStyle = (role) => {
    if (role === "admin") {
      return isDark
        ? {
            background: "linear-gradient(135deg, rgba(167, 243, 208, 0.24) 0%, rgba(254, 215, 170, 0.24) 100%)",
            color: "#f8fafc",
            border: "1px solid rgba(167, 243, 208, 0.4)",
          }
        : {
            background: "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)",
            color: "#1e293b",
            border: "1px solid #cbd5e1",
          };
    }
    if (role === "exhibitor") {
      return isDark
        ? {
            backgroundColor: "rgba(254, 215, 170, 0.16)",
            color: "#fed7aa",
            border: "1px solid rgba(254, 215, 170, 0.35)",
          }
        : {
            backgroundColor: "#fff7ed",
            color: "#9a3412",
            border: "1px solid #fed7aa",
          };
    }
    return isDark
      ? {
          backgroundColor: "rgba(167, 243, 208, 0.15)",
          color: "#a7f3d0",
          border: "1px solid rgba(167, 243, 208, 0.35)",
        }
      : {
          backgroundColor: "#f0fdf4",
          color: "#166534",
          border: "1px solid #bbf7d0",
        };
  };

  const addUserBtnBase = {
    background: isDark
      ? "linear-gradient(135deg, rgba(167, 243, 208, 0.28) 0%, rgba(254, 215, 170, 0.28) 100%)"
      : "linear-gradient(135deg, #a7f3d0 0%, #fed7aa 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: isDark ? "1px solid rgba(167, 243, 208, 0.45)" : "1px solid #99f6e4",
    color: isDark ? "#f8fafc" : "#1e293b",
    borderRadius: "8px",
    padding: "8px 16px",
    fontWeight: 600,
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    cursor: "pointer",
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
    boxShadow: isDark
      ? "0 3px 10px rgba(0, 0, 0, 0.35)"
      : "0 3px 10px rgba(167, 243, 208, 0.45)",
  };

  const refreshBtnBase = {
    background: isDark
      ? "linear-gradient(135deg, #1e293b 0%, #334155 100%)"
      : "linear-gradient(135deg, #f0fdf4 0%, #fff7ed 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: `1px solid ${isDark ? "#475569" : "#cbd5e1"}`,
    color: textMain,
    borderRadius: "8px",
    padding: "8px 14px",
    fontWeight: 600,
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    cursor: "pointer",
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
    boxShadow: isDark
      ? "0 2px 6px rgba(0, 0, 0, 0.3)"
      : "0 2px 6px rgba(203, 213, 225, 0.4)",
  };

  const editBtnBase = {
    background: isDark
      ? "linear-gradient(135deg, rgba(167, 243, 208, 0.22) 0%, rgba(254, 215, 170, 0.22) 100%)"
      : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: isDark ? "1px solid rgba(167, 243, 208, 0.4)" : "1px solid #a7f3d0",
    color: isDark ? "#a7f3d0" : "#1e293b",
    borderRadius: "6px",
    padding: "5px 11px",
    fontSize: "0.85rem",
    fontWeight: 600,
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    cursor: "pointer",
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
    boxShadow: isDark
      ? "0 2px 8px rgba(0, 0, 0, 0.3)"
      : "0 2px 8px rgba(167, 243, 208, 0.4)",
  };

  const deleteBtnBase = {
    background: isDark
      ? "linear-gradient(135deg, rgba(159, 18, 57, 0.3) 0%, rgba(154, 52, 18, 0.3) 100%)"
      : "linear-gradient(135deg, #ffe4e6 0%, #ffedd5 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: isDark ? "1px solid rgba(251, 113, 133, 0.35)" : "1px solid #fecdd3",
    color: isDark ? "#fecdd3" : "#9f1239",
    borderRadius: "6px",
    padding: "5px 11px",
    fontSize: "0.85rem",
    fontWeight: 600,
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    cursor: "pointer",
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
    boxShadow: isDark
      ? "0 2px 8px rgba(0, 0, 0, 0.3)"
      : "0 2px 8px rgba(254, 205, 211, 0.45)",
  };

  const inputStyle = {
    backgroundColor: isDark ? "#1e293b" : "#ffffff",
    color: textMain,
    borderColor: borderCol,
  };

  const addonStyle = {
    backgroundColor: isDark ? "#1e293b" : "#f0fdf4",
    color: textMain,
    borderColor: borderCol,
  };

  return (
    <div
      className="min-vh-100 p-3 p-md-4"
      style={{
        backgroundColor: pageBg,
        color: textMain,
        transition: "background-color 0.25s ease, color 0.25s ease",
      }}
    >
      <div className="container-fluid px-0">
        {/* Header Card */}
        <div
          className="card border mb-4"
          style={{
            backgroundColor: cardBg,
            borderColor: borderCol,
            borderRadius: "12px",
          }}
        >
          <div className="card-body p-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{
                  width: "44px",
                  height: "44px",
                  background: isDark
                    ? "linear-gradient(135deg, rgba(167, 243, 208, 0.22) 0%, rgba(254, 215, 170, 0.22) 100%)"
                    : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)",
                  border: `1px solid ${borderCol}`,
                  color: isDark ? "#a7f3d0" : "#0f766e",
                }}
              >
                <Users size={20} />
              </div>
              <div>
                <h4 className="fw-bold mb-0" style={{ color: textMain }}>
                  Registered Users
                </h4>
                <small style={{ color: textSub }}>
                  EventSphere Management System ({filteredUsers.length} users)
                </small>
              </div>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fetchUsers(true)}
                disabled={loading}
                onMouseEnter={() => setHoveredKey("refresh")}
                onMouseLeave={() => {
                  setHoveredKey(null);
                  setActiveKey(null);
                }}
                onMouseDown={() => setActiveKey("refresh")}
                onMouseUp={() => setActiveKey(null)}
                style={getAnimStyle(
                  refreshBtnBase,
                  hoveredKey === "refresh",
                  activeKey === "refresh",
                  isDark
                    ? "0 6px 14px rgba(0, 0, 0, 0.4)"
                    : "0 6px 14px rgba(254, 215, 170, 0.65)"
                )}
              >
                <RefreshCw
                  size={15}
                  style={{
                    transform: hoveredKey === "refresh" ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.35s ease",
                  }}
                />
                <span>Refresh</span>
              </button>

              <Link
                to="/admin/adduser"
                onMouseEnter={() => setHoveredKey("add")}
                onMouseLeave={() => {
                  setHoveredKey(null);
                  setActiveKey(null);
                }}
                onMouseDown={() => setActiveKey("add")}
                onMouseUp={() => setActiveKey(null)}
                style={getAnimStyle(
                  addUserBtnBase,
                  hoveredKey === "add",
                  activeKey === "add",
                  isDark
                    ? "0 6px 16px rgba(0, 0, 0, 0.45)"
                    : "0 6px 16px rgba(254, 215, 170, 0.75)"
                )}
              >
                <UserPlus size={15} />
                <span>Add User</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div
          className="card border mb-4"
          style={{
            backgroundColor: cardBg,
            borderColor: borderCol,
            borderRadius: "12px",
          }}
        >
          <div className="card-body p-3">
            <div className="row g-3 align-items-center">
              <div className="col-md-8">
                <div className="input-group">
                  <span className="input-group-text" style={addonStyle}>
                    <Search size={16} />
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    style={inputStyle}
                    placeholder="Search by name, email, or role..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="col-md-4">
                <div className="input-group">
                  <span
                    className="input-group-text"
                    style={{
                      ...addonStyle,
                      backgroundColor: isDark ? "#1e293b" : "#fff7ed",
                    }}
                  >
                    <Shield size={16} />
                  </span>
                  <select
                    className="form-select"
                    style={inputStyle}
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                  >
                    <option value="all">All Roles</option>
                    <option value="admin">Admin</option>
                    <option value="exhibitor">Exhibitor</option>
                    <option value="attendee">Attendee</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        {success && <div className="alert alert-success py-2 small">{success}</div>}

        {/* Users Table Card */}
        <div
          className="card border"
          style={{
            backgroundColor: cardBg,
            borderColor: borderCol,
            borderRadius: "12px",
          }}
        >
          <div className="card-body p-0">
            {loading ? (
              <div className="text-center py-5" style={{ color: textSub }}>
                Loading users...
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="text-center py-5" style={{ color: textSub }}>
                Koi user nahi mila.
              </div>
            ) : (
              <div className="table-responsive">
                <table
                  className="table align-middle mb-0"
                  style={{
                    color: textMain,
                    "--bs-table-bg": cardBg,
                    "--bs-table-color": textMain,
                    "--bs-table-hover-bg": subtleBg,
                    "--bs-table-hover-color": textMain,
                    "--bs-table-border-color": borderCol,
                  }}
                >
                  <thead>
                    <tr style={{ backgroundColor: subtleBg }}>
                      <th className="py-3 ps-4" style={{ color: textMain }}>
                        #
                      </th>
                      <th className="py-3" style={{ color: textMain }}>
                        Name
                      </th>
                      <th className="py-3" style={{ color: textMain }}>
                        Email
                      </th>
                      <th className="py-3" style={{ color: textMain }}>
                        Role
                      </th>
                      <th className="py-3" style={{ color: textMain }}>
                        Status
                      </th>
                      <th className="py-3 pe-4 text-end" style={{ color: textMain }}>
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user, index) => {
                      const editKey = `edit-${user._id}`;
                      const delKey = `del-${user._id}`;

                      return (
                        <tr key={user._id}>
                          <td className="ps-4 fw-semibold" style={{ color: textSub }}>
                            {index + 1}
                          </td>
                          <td className="fw-semibold" style={{ color: textMain }}>
                            {user.name}
                          </td>
                          <td style={{ color: textMain }}>
                            <span className="d-inline-flex align-items-center gap-1">
                              <Mail size={14} style={{ color: textSub }} />
                              {user.email}
                            </span>
                          </td>
                          <td>
                            <span
                              className="badge px-3 py-2 text-capitalize fw-semibold"
                              style={{ ...badgeStyle(user.role), borderRadius: "6px" }}
                            >
                              {user.role}
                            </span>
                          </td>
                          <td style={{ minWidth: "170px" }}>
                            <div className="d-flex align-items-center gap-2">
                              <CheckCircle2
                                size={15}
                                style={{
                                  color: user.isVerified
                                    ? isDark
                                      ? "#4ade80"
                                      : "#16a34a"
                                    : textSub,
                                  flexShrink: 0,
                                }}
                              />
                              <select
                                className="form-select form-select-sm fw-medium"
                                style={{
                                  ...inputStyle,
                                  borderRadius: "6px",
                                }}
                                value={String(Boolean(user.isVerified))}
                                disabled={updatingStatusId === user._id}
                                onChange={(e) => handleStatusChange(user._id, e.target.value)}
                              >
                                <option value="false">Unverified</option>
                                <option value="true">Verified</option>
                              </select>
                            </div>
                          </td>
                          <td className="pe-4 text-end">
                            <div className="d-inline-flex align-items-center gap-2">
                              <button
                                type="button"
                                onClick={() => navigate(`/admin/edituser/${user._id}`)}
                                onMouseEnter={() => setHoveredKey(editKey)}
                                onMouseLeave={() => {
                                  setHoveredKey(null);
                                  setActiveKey(null);
                                }}
                                onMouseDown={() => setActiveKey(editKey)}
                                onMouseUp={() => setActiveKey(null)}
                                style={getAnimStyle(
                                  editBtnBase,
                                  hoveredKey === editKey,
                                  activeKey === editKey,
                                  isDark
                                    ? "0 5px 12px rgba(0, 0, 0, 0.4)"
                                    : "0 5px 12px rgba(254, 215, 170, 0.7)"
                                )}
                                title="Edit User"
                              >
                                <Pencil size={14} />
                                <span>Edit</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDelete(user._id)}
                                disabled={deletingId === user._id}
                                onMouseEnter={() => setHoveredKey(delKey)}
                                onMouseLeave={() => {
                                  setHoveredKey(null);
                                  setActiveKey(null);
                                }}
                                onMouseDown={() => setActiveKey(delKey)}
                                onMouseUp={() => setActiveKey(null)}
                                style={getAnimStyle(
                                  deleteBtnBase,
                                  hoveredKey === delKey,
                                  activeKey === delKey,
                                  isDark
                                    ? "0 5px 12px rgba(0, 0, 0, 0.4)"
                                    : "0 5px 12px rgba(254, 205, 211, 0.75)"
                                )}
                                title="Delete User"
                              >
                                <Trash2 size={14} />
                                <span>{deletingId === user._id ? "Deleting..." : "Delete"}</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}