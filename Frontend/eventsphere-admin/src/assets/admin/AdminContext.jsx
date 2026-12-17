import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  BarChart3,
  Download,
  RefreshCw,
  Grid,
  DollarSign,
  Users,
  Calendar,
} from "lucide-react";
import { useThemeMode } from "./Adminsidebar";

const ANALYTICS_API = "http://localhost:5000/analytics/summary";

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

export default function AdminDashboard() {
  const { isDark } = useThemeMode();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const pageBg = isDark ? "#0b1120" : "#ffffff";
  const cardBg = isDark ? "#0f172a" : "#ffffff";
  const subtleBg = isDark ? "#1e293b" : "#f8fafc";
  const borderCol = isDark ? "#334155" : "#e2e8f0";
  const textMain = isDark ? "#ffffff" : "#0f172a";
  const kpiNumberColor = isDark ? "#ffffff" : "#0f172a";
  const textSub = isDark ? "#cbd5e1" : "#64748b";
  const gridCol = isDark ? "#1e293b" : "#f1f5f9";

  const fetchAnalytics = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(ANALYTICS_API, { headers: getAuthHeaders() });
      const data = await res.json();

      if (!res.ok || data.success === false) {
        setError(
          data.message || `Unable to load analytics summary (Status ${res.status}).`
        );
      } else {
        setSummary(data.summary);
      }
    } catch (err) {
      setError(
        err?.message
          ? `Unable to connect to server: ${err.message}`
          : "Unable to connect to server while loading analytics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleExportCSV = () => {
    if (!summary) return;

    const rows = [
      ["Metric", "Value"],
      ["Total Expos", summary.totalExpos ?? 0],
      ["Total Booths", summary.booths?.total ?? 0],
      ["Booked Booths", summary.booths?.booked ?? 0],
      ["Reserved Booths", summary.booths?.reserved ?? 0],
      ["Available Booths", summary.booths?.available ?? 0],
      ["Occupancy Rate (%)", `${summary.booths?.occupancyRate ?? 0}%`],
      ["Expected Revenue", summary.revenue?.expected ?? 0],
      ["Collected Revenue", summary.revenue?.collected ?? 0],
      ["Pending Revenue", summary.revenue?.pending ?? 0],
      ["Total Users", summary.registrations?.totalUsers ?? 0],
      ["Exhibitors", summary.registrations?.exhibitors ?? 0],
      ["Attendees", summary.registrations?.attendees ?? 0],
      ["Total Companies", summary.companies?.total ?? 0],
      ["Approved Companies", summary.companies?.approved ?? 0],
      ["Pending Companies", summary.companies?.pending ?? 0],
      ["Rejected Companies", summary.companies?.rejected ?? 0],
      ["Total Exhibitor Requests", summary.requests?.total ?? 0],
      ["Pending Requests", summary.requests?.pending ?? 0],
      ["Approved Requests", summary.requests?.approved ?? 0],
    ];

    const csvContent = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `eventsphere-analytics-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const formatMoney = (num) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(Number(num) || 0);

  const boothData = summary
    ? [
        { name: "Booked", count: summary.booths?.booked ?? 0 },
        { name: "Reserved", count: summary.booths?.reserved ?? 0 },
        { name: "Available", count: summary.booths?.available ?? 0 },
      ]
    : [];

  const revenueData = summary
    ? [
        { name: "Expected", amount: summary.revenue?.expected ?? 0 },
        { name: "Collected", amount: summary.revenue?.collected ?? 0 },
        { name: "Pending", amount: summary.revenue?.pending ?? 0 },
      ]
    : [];

  const companyData = summary
    ? [
        { name: "Approved", value: summary.companies?.approved ?? 0 },
        { name: "Pending", value: summary.companies?.pending ?? 0 },
        { name: "Rejected", value: summary.companies?.rejected ?? 0 },
      ]
    : [];

  const PIE_COLORS = ["#10b981", "#f59e0b", "#ef4444"];

  const tooltipStyle = {
    backgroundColor: isDark ? "#1e293b" : "#ffffff",
    border: `1px solid ${borderCol}`,
    borderRadius: "8px",
    color: textMain,
    fontSize: "0.82rem",
  };

  return (
    <div
      className={`min-vh-100 p-3 p-md-4 es-page-enter ${isDark ? "es-dark" : ""}`}
      style={{
        backgroundColor: pageBg,
        color: textMain,
        transition: "background-color 0.25s ease, color 0.25s ease",
      }}
    >
      <div className="container-fluid px-0">
        {/* Dashboard Header */}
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
          <div className="card-body p-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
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
                <BarChart3 size={22} />
              </div>
              <div>
                <h4 className="fw-bold mb-0" style={{ color: textMain }}>
                  Admin Dashboard & Analytics
                </h4>
                <small style={{ color: textSub }}>
                  EventSphere overview — booths occupancy, revenue, and registrations
                </small>
              </div>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                onClick={fetchAnalytics}
                className="btn btn-sm d-inline-flex align-items-center gap-2"
                style={{
                  backgroundColor: subtleBg,
                  color: textMain,
                  border: `1px solid ${borderCol}`,
                  fontWeight: 600,
                }}
              >
                <RefreshCw size={14} />
                <span>Refresh</span>
              </button>

              <button
                type="button"
                onClick={handleExportCSV}
                disabled={!summary}
                className="btn btn-sm d-inline-flex align-items-center gap-2"
                style={{
                  backgroundImage:
                    "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                  color: "#ffffff",
                  border: "none",
                  fontWeight: 600,
                }}
              >
                <Download size={14} />
                <span>Export CSV</span>
              </button>
            </div>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        {loading ? (
          <div className="text-center py-5" style={{ color: textSub }}>
            Loading dashboard analytics...
          </div>
        ) : !summary ? (
          <div
            className="text-center py-5 rounded-3 border"
            style={{
              backgroundColor: subtleBg,
              borderColor: borderCol,
              color: textSub,
            }}
          >
            No analytics data available.
          </div>
        ) : (
          <>
            {/* Top Summary KPI Cards */}
            <div className="row g-3 mb-4">
              <div className="col-sm-6 col-xl-3">
                <div
                  className="card border h-100 p-3"
                  style={{
                    backgroundColor: cardBg,
                    borderColor: borderCol,
                    borderRadius: "14px",
                  }}
                >
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="small fw-semibold" style={{ color: textSub }}>
                      Total Expos
                    </span>
                    <Calendar size={18} color={isDark ? "#a7f3d0" : "#0f766e"} />
                  </div>
                  <h3
                    data-kpi-value="true"
                    className="fw-bold mb-0"
                    style={{ color: kpiNumberColor }}
                  >
                    {summary.totalExpos ?? 0}
                  </h3>
                </div>
              </div>

              <div className="col-sm-6 col-xl-3">
                <div
                  className="card border h-100 p-3"
                  style={{
                    backgroundColor: cardBg,
                    borderColor: borderCol,
                    borderRadius: "14px",
                  }}
                >
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="small fw-semibold" style={{ color: textSub }}>
                      Booths Booked
                    </span>
                    <Grid size={18} color="#3b82f6" />
                  </div>
                  <h3
                    data-kpi-value="true"
                    className="fw-bold mb-1"
                    style={{ color: kpiNumberColor }}
                  >
                    {summary.booths?.booked ?? 0} / {summary.booths?.total ?? 0}
                  </h3>
                  <small style={{ color: textSub }}>
                    {summary.booths?.available ?? 0} available (
                    {summary.booths?.occupancyRate ?? 0}% full)
                  </small>
                </div>
              </div>

              <div className="col-sm-6 col-xl-3">
                <div
                  className="card border h-100 p-3"
                  style={{
                    backgroundColor: cardBg,
                    borderColor: borderCol,
                    borderRadius: "14px",
                  }}
                >
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="small fw-semibold" style={{ color: textSub }}>
                      Collected Revenue
                    </span>
                    <DollarSign size={18} color="#10b981" />
                  </div>
                  <h3
                    data-kpi-value="true"
                    className="fw-bold mb-1"
                    style={{ color: kpiNumberColor }}
                  >
                    {formatMoney(summary.revenue?.collected)}
                  </h3>
                  <small style={{ color: textSub }}>
                    Expected: {formatMoney(summary.revenue?.expected)}
                  </small>
                </div>
              </div>

              <div className="col-sm-6 col-xl-3">
                <div
                  className="card border h-100 p-3"
                  style={{
                    backgroundColor: cardBg,
                    borderColor: borderCol,
                    borderRadius: "14px",
                  }}
                >
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="small fw-semibold" style={{ color: textSub }}>
                      Total Registrations
                    </span>
                    <Users size={18} color="#f59e0b" />
                  </div>
                  <h3
                    data-kpi-value="true"
                    className="fw-bold mb-1"
                    style={{ color: kpiNumberColor }}
                  >
                    {summary.registrations?.totalUsers ?? 0}
                  </h3>
                  <small style={{ color: textSub }}>
                    {summary.registrations?.exhibitors ?? 0} Exhibitors ·{" "}
                    {summary.registrations?.attendees ?? 0} Attendees
                  </small>
                </div>
              </div>
            </div>

            {/* Graphs Row */}
            <div className="row g-3">
              {/* Booths Bar Chart */}
              <div className="col-lg-4">
                <div
                  className="card border p-3 h-100"
                  style={{
                    backgroundColor: cardBg,
                    borderColor: borderCol,
                    borderRadius: "14px",
                  }}
                >
                  <h6 className="fw-bold mb-3 small" style={{ color: textMain }}>
                    Booths Status ({summary.booths?.occupancyRate ?? 0}% Occupied)
                  </h6>
                  <div style={{ width: "100%", height: 250 }}>
                    <ResponsiveContainer>
                      <BarChart data={boothData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={gridCol} />
                        <XAxis dataKey="name" stroke={textSub} fontSize={12} />
                        <YAxis
                          stroke={textSub}
                          fontSize={12}
                          allowDecimals={false}
                        />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Revenue Bar Chart */}
              <div className="col-lg-4">
                <div
                  className="card border p-3 h-100"
                  style={{
                    backgroundColor: cardBg,
                    borderColor: borderCol,
                    borderRadius: "14px",
                  }}
                >
                  <h6 className="fw-bold mb-3 small" style={{ color: textMain }}>
                    Revenue Summary ($)
                  </h6>
                  <div style={{ width: "100%", height: 250 }}>
                    <ResponsiveContainer>
                      <BarChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={gridCol} />
                        <XAxis dataKey="name" stroke={textSub} fontSize={12} />
                        <YAxis stroke={textSub} fontSize={12} />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Bar dataKey="amount" fill="#10b981" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Companies Pie/Donut Chart */}
              <div className="col-lg-4">
                <div
                  className="card border p-3 h-100"
                  style={{
                    backgroundColor: cardBg,
                    borderColor: borderCol,
                    borderRadius: "14px",
                  }}
                >
                  <h6 className="fw-bold mb-3 small" style={{ color: textMain }}>
                    Companies Status ({summary.companies?.total ?? 0} Total)
                  </h6>
                  <div style={{ width: "100%", height: 250 }}>
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie
                          data={companyData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={52}
                          outerRadius={82}
                          paddingAngle={4}
                        >
                          {companyData.map((entry, idx) => (
                            <Cell
                              key={entry.name}
                              fill={PIE_COLORS[idx % PIE_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={tooltipStyle} />
                        <Legend wrapperStyle={{ fontSize: "12px", color: textSub }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}