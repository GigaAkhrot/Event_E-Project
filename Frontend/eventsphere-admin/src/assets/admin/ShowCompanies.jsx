import { useEffect, useRef, useState } from "react";
import {
  Building2,
  Search,
  RefreshCw,
  Mail,
  Phone,
  Globe,
  MapPin,
  User,
  CheckCircle2,
  XCircle,
  Trash2,
} from "lucide-react";
import { useThemeMode } from "./Adminsidebar";

const COMPANIES_API = "http://localhost:5000/companyprofile/all";

function getAuthHeaders() {
  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("adminToken") ||
    sessionStorage.getItem("token") ||
    "";

  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export default function ShowCompanies() {
  const { isDark } = useThemeMode();
  const abortRef = useRef(null);

  const [companies, setCompanies] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const pageBg = isDark ? "#0b1120" : "#ffffff";
  const cardBg = isDark ? "#0f172a" : "#ffffff";
  const subtleBg = isDark ? "#1e293b" : "#f8fafc";
  const borderCol = isDark ? "#334155" : "#e2e8f0";
  const textMain = isDark ? "#ffffff" : "#0f172a";
  const textSub = isDark ? "#cbd5e1" : "#64748b";

  const fetchCompanies = async (
    searchQuery = search,
    currentStatus = statusFilter
  ) => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) {
        params.set("search", searchQuery.trim());
      }
      if (currentStatus && currentStatus !== "All") {
        params.set("status", currentStatus);
      }

      const url = params.toString()
        ? `${COMPANIES_API}?${params.toString()}`
        : COMPANIES_API;

      const res = await fetch(url, {
        headers: getAuthHeaders(),
        signal: controller.signal,
      });

      let data = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }

      if (controller.signal.aborted) return;

      if (!res.ok || data.success === false) {
        setError(
          data.message ||
            `Unable to load company profiles (Status ${res.status}).`
        );
        setCompanies([]);
      } else {
        setCompanies(Array.isArray(data.companies) ? data.companies : []);
        setTotalCount(
          typeof data.totalCount === "number"
            ? data.totalCount
            : (data.companies || []).length
        );
      }
    } catch (err) {
      if (err?.name !== "AbortError") {
        setError(
          err?.message
            ? `Unable to connect to server: ${err.message}`
            : "Unable to connect to server while loading companies."
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchCompanies(search, statusFilter);
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, [search, statusFilter]);

  const handleStatusUpdate = async (companyId, nextStatus) => {
    if (!companyId || busyId) return;
    setBusyId(companyId);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`${COMPANIES_API}/${companyId}/status`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: nextStatus }),
      });

      let data = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }

      if (!res.ok || data.success === false) {
        setError(
          data.message || `Unable to update status (Status ${res.status}).`
        );
      } else {
        setSuccess(data.message || `Status updated to ${nextStatus}`);
        setCompanies((prev) =>
          prev.map((item) =>
            item._id === companyId ? { ...item, status: nextStatus } : item
          )
        );
      }
    } catch (err) {
      setError(
        err?.message
          ? `Unable to connect to server: ${err.message}`
          : "Unable to connect to server while updating status."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteCompany = async (companyId) => {
    if (!companyId || busyId) return;
    setBusyId(companyId);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`${COMPANIES_API}/${companyId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      let data = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }

      if (!res.ok || data.success === false) {
        setError(
          data.message ||
            `Unable to delete company profile (Status ${res.status}).`
        );
      } else {
        setSuccess(data.message || "Company profile deleted.");
        setCompanies((prev) => prev.filter((item) => item._id !== companyId));
        setTotalCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      setError(
        err?.message
          ? `Unable to connect to server: ${err.message}`
          : "Unable to connect to server while deleting company."
      );
    } finally {
      setBusyId(null);
    }
  };

  const getStatusBadgeStyle = (status) => {
    const current = status || "Pending";
    if (current === "Approved") {
      return {
        backgroundColor: isDark ? "rgba(16, 185, 129, 0.2)" : "#d1fae5",
        color: isDark ? "#6ee7b7" : "#065f46",
        border: `1px solid ${isDark ? "#10b981" : "#6ee7b7"}`,
      };
    }
    if (current === "Rejected") {
      return {
        backgroundColor: isDark ? "rgba(244, 63, 94, 0.2)" : "#ffe4e6",
        color: isDark ? "#fda4af" : "#9f1239",
        border: `1px solid ${isDark ? "#f43f5e" : "#fda4af"}`,
      };
    }
    return {
      backgroundColor: isDark ? "rgba(245, 158, 11, 0.2)" : "#fef3c7",
      color: isDark ? "#fcd34d" : "#92400e",
      border: `1px solid ${isDark ? "#f59e0b" : "#fcd34d"}`,
    };
  };

  const inputStyle = {
    backgroundColor: isDark ? "#1e293b" : "#ffffff",
    color: textMain,
    borderColor: isDark ? "#475569" : borderCol,
  };

  const secondaryBtnStyle = {
    backgroundImage: isDark
      ? "linear-gradient(135deg, #1e293b 0%, #334155 100%)"
      : "linear-gradient(135deg, #f0fdf4 0%, #fff7ed 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: `1px solid ${isDark ? "#475569" : "#cbd5e1"}`,
    color: textMain,
    borderRadius: "8px",
    padding: "7px 13px",
    fontWeight: 600,
    fontSize: "0.82rem",
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    cursor: "pointer",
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
      <style>{`
        .companies-dark-input::placeholder {
          color: #cbd5e1 !important;
          opacity: 1 !important;
        }
        .companies-light-input::placeholder {
          color: #64748b !important;
          opacity: 1 !important;
        }
      `}</style>

      <div className="container-fluid px-0">
        {/* Header Card */}
        <div
          className="card border mb-4"
          style={{
            backgroundImage: isDark
              ? "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)"
              : "linear-gradient(135deg, #ffffff 0%, #f0fdf4 55%, #fff7ed 100%)",
            borderColor: borderCol,
            borderRadius: "14px",
          }}
        >
          <div className="card-body p-4 d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{
                  width: "46px",
                  height: "46px",
                  backgroundImage: isDark
                    ? "linear-gradient(135deg, rgba(167, 243, 208, 0.24) 0%, rgba(254, 215, 170, 0.24) 100%)"
                    : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)",
                  border: `1px solid ${borderCol}`,
                  color: isDark ? "#a7f3d0" : "#0f766e",
                }}
              >
                <Building2 size={21} />
              </div>
              <div>
                <h4 className="fw-bold mb-0" style={{ color: textMain }}>
                  Registered Companies
                </h4>
                <small style={{ color: textSub }}>
                  EventSphere Admin — Showing {companies.length} of {totalCount} companies
                </small>
              </div>
            </div>

            <div className="d-flex flex-wrap align-items-center gap-2">
              <select
                className="form-select form-select-sm fw-semibold"
                style={{ ...inputStyle, width: "140px", borderRadius: "8px" }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>

              <div className="position-relative" style={{ minWidth: "220px" }}>
                <input
                  type="text"
                  className={`form-control form-control-sm ${
                    isDark ? "companies-dark-input" : "companies-light-input"
                  }`}
                  style={{ ...inputStyle, borderRadius: "8px", paddingRight: "32px" }}
                  placeholder="Search company, contact, industry..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <Search
                  size={14}
                  style={{
                    position: "absolute",
                    right: "10px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: textSub,
                    pointerEvents: "none",
                  }}
                />
              </div>

              <button
                type="button"
                onClick={() => fetchCompanies(search, statusFilter)}
                style={secondaryBtnStyle}
              >
                <RefreshCw size={14} />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        {success && <div className="alert alert-success py-2 small">{success}</div>}

        {/* Companies List */}
        <div
          className="card border"
          style={{
            backgroundColor: cardBg,
            borderColor: borderCol,
            borderRadius: "14px",
          }}
        >
          <div className="card-body p-3 p-md-4">
            {loading ? (
              <div className="text-center py-5" style={{ color: textSub }}>
                Loading company profiles...
              </div>
            ) : companies.length === 0 ? (
              <div
                className="text-center py-5 rounded-3"
                style={{
                  backgroundColor: subtleBg,
                  border: `1px dashed ${borderCol}`,
                  color: textSub,
                }}
              >
                No company profiles found.
              </div>
            ) : (
              <div className="row g-3">
                {companies.map((c) => {
                  const isBusy = busyId === c._id;
                  const statusLabel = c.status || "Pending";
                  return (
                    <div className="col-md-6" key={c._id}>
                      <div
                        className="p-3 p-md-4 rounded-3 border h-100 d-flex flex-column justify-content-between"
                        style={{
                          backgroundColor: subtleBg,
                          borderColor: borderCol,
                        }}
                      >
                        <div>
                          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                            <h6 className="fw-bold mb-0" style={{ color: textMain }}>
                              {c.companyName || "Unnamed Company"}
                            </h6>
                            <div className="d-flex align-items-center gap-1">
                              {c.industry && (
                                <span
                                  className="badge rounded-pill"
                                  style={{
                                    backgroundColor: isDark
                                      ? "rgba(167, 243, 208, 0.16)"
                                      : "#d1fae5",
                                    color: isDark ? "#a7f3d0" : "#065f46",
                                    border: `1px solid ${borderCol}`,
                                    fontSize: "0.7rem",
                                  }}
                                >
                                  {c.industry}
                                </span>
                              )}
                              <span
                                className="badge rounded-pill"
                                style={{
                                  ...getStatusBadgeStyle(statusLabel),
                                  fontSize: "0.7rem",
                                }}
                              >
                                {statusLabel}
                              </span>
                            </div>
                          </div>

                          <div className="small mb-2" style={{ color: textSub }}>
                            {c.contactPerson && (
                              <div className="d-flex align-items-center gap-1 mb-1">
                                <User size={13} />
                                <span>Contact: {c.contactPerson}</span>
                              </div>
                            )}
                            {c.companyEmail && (
                              <div className="d-flex align-items-center gap-1 mb-1">
                                <Mail size={13} />
                                <span>{c.companyEmail}</span>
                              </div>
                            )}
                            {c.phone && (
                              <div className="d-flex align-items-center gap-1 mb-1">
                                <Phone size={13} />
                                <span>{c.phone}</span>
                              </div>
                            )}
                            {c.address && (
                              <div className="d-flex align-items-center gap-1 mb-1">
                                <MapPin size={13} />
                                <span>{c.address}</span>
                              </div>
                            )}
                            {c.website && (
                              <div className="d-flex align-items-center gap-1">
                                <Globe size={13} />
                                <span>{c.website}</span>
                              </div>
                            )}
                          </div>

                          {c.description && (
                            <p className="small mb-3" style={{ color: textMain }}>
                              {c.description}
                            </p>
                          )}
                        </div>

                        <div
                          className="d-flex flex-wrap gap-2 pt-2 border-top"
                          style={{ borderColor: borderCol }}
                        >
                          <button
                            type="button"
                            disabled={isBusy || statusLabel === "Approved"}
                            onClick={() => handleStatusUpdate(c._id, "Approved")}
                            className="btn btn-sm d-inline-flex align-items-center gap-1"
                            style={{
                              backgroundColor: isDark ? "#065f46" : "#d1fae5",
                              color: isDark ? "#ffffff" : "#065f46",
                              border: `1px solid ${isDark ? "#34d399" : "#6ee7b7"}`,
                              fontWeight: 600,
                              fontSize: "0.78rem",
                            }}
                          >
                            <CheckCircle2 size={13} />
                            <span>Approve</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy || statusLabel === "Rejected"}
                            onClick={() => handleStatusUpdate(c._id, "Rejected")}
                            className="btn btn-sm d-inline-flex align-items-center gap-1"
                            style={{
                              backgroundColor: isDark ? "#9f1239" : "#ffe4e6",
                              color: isDark ? "#ffffff" : "#9f1239",
                              border: `1px solid ${isDark ? "#fb7185" : "#fda4af"}`,
                              fontWeight: 600,
                              fontSize: "0.78rem",
                            }}
                          >
                            <XCircle size={13} />
                            <span>Reject</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDeleteCompany(c._id)}
                            className="btn btn-sm d-inline-flex align-items-center gap-1 ms-auto"
                            style={{
                              backgroundColor: isDark ? "#1e293b" : "#fff7ed",
                              color: isDark ? "#fecdd3" : "#9a3412",
                              border: `1px solid ${borderCol}`,
                              fontWeight: 600,
                              fontSize: "0.78rem",
                            }}
                          >
                            <Trash2 size={13} />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}