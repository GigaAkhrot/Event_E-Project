import { useEffect, useRef, useState } from "react";
import {
  MessageSquare,
  Send,
  RefreshCw,
  Search,
  User,
  ShieldCheck,
  Calendar,
  Mail,
} from "lucide-react";
import { useThemeMode } from "./Adminsidebar";

const API_BASE = "http://localhost:5000";
const MESSAGES_API = `${API_BASE}/messages`;
const EXPOS_API = `${API_BASE}/expos`;
const BOOTHS_API = `${API_BASE}/booths`;

function getAuthHeaders() {
  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("adminToken") ||
    sessionStorage.getItem("token") ||
    "";

  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

function formatTime(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminMessages() {
  const { isDark } = useThemeMode();
  const chatEndRef = useRef(null);
  const activeConvRef = useRef(null);

  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState("");
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [replyText, setReplyText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [loadingInbox, setLoadingInbox] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const pageBg = isDark ? "#0b1120" : "#ffffff";
  const cardBg = isDark ? "#0f172a" : "#ffffff";
  const subtleBg = isDark ? "#1e293b" : "#f8fafc";
  const borderCol = isDark ? "#334155" : "#e2e8f0";
  const textMain = isDark ? "#f8fafc" : "#0f172a";
  const textSub = isDark ? "#94a3b8" : "#64748b";

  useEffect(() => {
    activeConvRef.current = activeConv;
  }, [activeConv]);

  const loadExpos = async () => {
    try {
      const res = await fetch(EXPOS_API, { headers: getAuthHeaders() });
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.expos || data.data || [];
      setExpos(list);
      return list;
    } catch {
      return [];
    }
  };

  const buildFallbackConversations = async (expoList, expoFilter) => {
    const targetExpos = expoFilter
      ? expoList.filter((ex) => ex._id === expoFilter)
      : expoList;

    const results = [];

    for (const expo of targetExpos.slice(0, 10)) {
      let exhibitors = [];
      try {
        const boothRes = await fetch(`${BOOTHS_API}/expo/${expo._id}`, {
          headers: getAuthHeaders(),
        });
        if (boothRes.ok) {
          const boothData = await boothRes.json();
          const booths = boothData.booths || [];
          const seen = new Set();
          for (const b of booths) {
            const ex = b.exhibitorId;
            const id = typeof ex === "object" ? ex?._id : ex;
            if (id && !seen.has(String(id))) {
              seen.add(String(id));
              exhibitors.push({
                id: String(id),
                name: typeof ex === "object" ? ex?.name || "Exhibitor" : "Exhibitor",
                email: typeof ex === "object" ? ex?.email || "" : "",
              });
            }
          }
        }
      } catch {
        // Ignore booth lookup error during fallback
      }

      for (const ex of exhibitors) {
        try {
          const msgRes = await fetch(
            `${MESSAGES_API}/admin/${expo._id}?exhibitorId=${ex.id}`,
            { headers: getAuthHeaders() }
          );
          if (!msgRes.ok) continue;
          const msgData = await msgRes.json();
          const msgs = msgData.messages || [];
          if (msgs.length === 0) continue;
          const last = msgs[msgs.length - 1];
          results.push({
            key: `${expo._id}_${ex.id}`,
            expoId: expo._id,
            expoTitle: expo.title || "Expo",
            exhibitorId: ex.id,
            exhibitorName: ex.name,
            exhibitorEmail: ex.email,
            lastMessage: last.message,
            lastSenderRole: last.senderRole,
            lastMessageAt: last.createdAt,
            totalMessages: msgs.length,
          });
        } catch {
          // Ignore individual thread error during fallback
        }
      }
    }

    return results.sort(
      (a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt)
    );
  };

  const loadInbox = async (expoFilter = selectedExpoId, expoListOverride = null) => {
    setLoadingInbox(true);
    setError("");
    try {
      const url = expoFilter
        ? `${MESSAGES_API}/admin-inbox?expoId=${expoFilter}`
        : `${MESSAGES_API}/admin-inbox`;

      const res = await fetch(url, { headers: getAuthHeaders() });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        const list = data.conversations || [];
        setConversations(list);
        if (list.length > 0 && !activeConvRef.current) {
          setActiveConv(list[0]);
        }
        return;
      }

      if (res.status === 404) {
        const baseExpos = expoListOverride || expos;
        const fallbackList = await buildFallbackConversations(baseExpos, expoFilter);
        setConversations(fallbackList);
        if (fallbackList.length > 0 && !activeConvRef.current) {
          setActiveConv(fallbackList[0]);
        }
        return;
      }

      setError(data.message || data.error || "Unable to load messages inbox.");
      setConversations([]);
    } catch {
      setError(
        "Unable to connect to the server. Check that the backend is running on port 5000 and CORS is enabled."
      );
    } finally {
      setLoadingInbox(false);
    }
  };

  const loadChatHistory = async (conv) => {
    if (!conv?.expoId || !conv?.exhibitorId) return;
    setLoadingChat(true);
    setError("");
    try {
      const res = await fetch(
        `${MESSAGES_API}/admin/${conv.expoId}?exhibitorId=${conv.exhibitorId}`,
        { headers: getAuthHeaders() }
      );
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.message || data.error || "Unable to load chat history.");
      } else {
        setMessages(data.messages || []);
      }
    } catch {
      setError("Unable to load chat history from the server.");
    } finally {
      setLoadingChat(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      const list = await loadExpos();
      if (mounted) {
        await loadInbox("", list);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (activeConv) {
      loadChatHistory(activeConv);
    } else {
      setMessages([]);
    }
  }, [activeConv]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleExpoFilterChange = (e) => {
    const val = e.target.value;
    setSelectedExpoId(val);
    setActiveConv(null);
    loadInbox(val);
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!activeConv || !replyText.trim() || sending) return;

    setSending(true);
    setError("");
    try {
      const res = await fetch(`${MESSAGES_API}/admin/${activeConv.expoId}`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          receiverId: activeConv.exhibitorId,
          message: replyText.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.message || data.error || "Unable to send reply.");
      } else {
        const savedMsg = data.data;
        setMessages((prev) => [...prev, savedMsg]);
        setReplyText("");

        setConversations((prev) =>
          prev.map((c) =>
            c.key === activeConv.key
              ? {
                  ...c,
                  lastMessage: savedMsg.message,
                  lastSenderRole: "admin",
                  lastMessageAt: savedMsg.createdAt,
                  totalMessages: (c.totalMessages || 0) + 1,
                }
              : c
          )
        );
      }
    } catch {
      setError("Unable to send reply. Please check your connection.");
    } finally {
      setSending(false);
    }
  };

  const filteredConversations = conversations.filter((c) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      c.exhibitorName?.toLowerCase().includes(q) ||
      c.exhibitorEmail?.toLowerCase().includes(q) ||
      c.expoTitle?.toLowerCase().includes(q) ||
      c.lastMessage?.toLowerCase().includes(q)
    );
  });

  const inputStyle = {
    backgroundColor: subtleBg,
    color: textMain,
    borderColor: borderCol,
  };

  return (
    <div
      className={`min-vh-100 p-3 p-md-4 es-page-enter ${isDark ? "es-dark" : ""}`}
      style={{
        backgroundColor: pageBg,
        color: textMain,
        paddingTop: "76px",
        transition: "background-color 0.25s ease, color 0.25s ease",
      }}
    >
      <div className="container-fluid px-0">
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
                <MessageSquare size={20} />
              </div>
              <div>
                <h4 className="fw-bold mb-0" style={{ color: textMain }}>
                  Messages Panel
                </h4>
                <small style={{ color: textSub }}>
                  EventSphere Admin — View exhibitor messages and send replies
                </small>
              </div>
            </div>

            <div className="d-flex flex-wrap align-items-center gap-2">
              <select
                className="form-select form-select-sm"
                style={{ ...inputStyle, width: "210px", borderRadius: "8px" }}
                value={selectedExpoId}
                onChange={handleExpoFilterChange}
              >
                <option value="">All Expos</option>
                {expos.map((ex) => (
                  <option key={ex._id} value={ex._id}>
                    {ex.title}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  loadInbox(selectedExpoId);
                  if (activeConv) loadChatHistory(activeConv);
                }}
                style={{
                  background: isDark
                    ? "linear-gradient(135deg, #1e293b 0%, #334155 100%)"
                    : "linear-gradient(135deg, #f0fdf4 0%, #fff7ed 100%)",
                  border: `1px solid ${borderCol}`,
                  color: textMain,
                  borderRadius: "8px",
                  padding: "6px 14px",
                  fontWeight: 600,
                  fontSize: "0.85rem",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <RefreshCw size={14} />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        <div className="row g-3">
          <div className="col-lg-4">
            <div
              className="card border h-100"
              style={{
                backgroundColor: cardBg,
                borderColor: borderCol,
                borderRadius: "12px",
                minHeight: "560px",
              }}
            >
              <div
                className="card-header p-3 border-bottom"
                style={{ backgroundColor: cardBg, borderColor: borderCol }}
              >
                <div className="input-group input-group-sm">
                  <span className="input-group-text" style={inputStyle}>
                    <Search size={14} />
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    style={inputStyle}
                    placeholder="Search exhibitor or expo..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div
                className="card-body p-2"
                style={{ maxHeight: "500px", overflowY: "auto" }}
              >
                {loadingInbox ? (
                  <div className="text-center py-5 small" style={{ color: textSub }}>
                    Loading conversations...
                  </div>
                ) : filteredConversations.length === 0 ? (
                  <div className="text-center py-5 small" style={{ color: textSub }}>
                    No messages found.
                  </div>
                ) : (
                  <div className="d-flex flex-column gap-2">
                    {filteredConversations.map((conv) => {
                      const isSelected = activeConv?.key === conv.key;
                      return (
                        <button
                          key={conv.key}
                          type="button"
                          onClick={() => setActiveConv(conv)}
                          className="text-start w-100 border p-3"
                          style={{
                            borderRadius: "10px",
                            background: isSelected
                              ? isDark
                                ? "linear-gradient(135deg, rgba(167, 243, 208, 0.22) 0%, rgba(254, 215, 170, 0.22) 100%)"
                                : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)"
                              : subtleBg,
                            borderColor: isSelected
                              ? isDark
                                ? "rgba(167, 243, 208, 0.45)"
                                : "#99f6e4"
                              : borderCol,
                            color: textMain,
                            transition: "all 0.2s ease",
                          }}
                        >
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <span className="fw-semibold small text-truncate">
                              {conv.exhibitorName}
                            </span>
                            <span
                              className="badge rounded-pill"
                              style={{
                                backgroundColor: isDark ? "#0f172a" : "#ffffff",
                                color: isDark ? "#a7f3d0" : "#0f766e",
                                border: `1px solid ${borderCol}`,
                                fontSize: "0.7rem",
                              }}
                            >
                              {conv.totalMessages}
                            </span>
                          </div>

                          <div
                            className="small mb-1 text-truncate"
                            style={{
                              color: isDark ? "#fed7aa" : "#9a3412",
                              fontSize: "0.75rem",
                            }}
                          >
                            {conv.expoTitle}
                          </div>

                          <div
                            className="small text-truncate mb-1"
                            style={{ color: textSub, fontSize: "0.78rem" }}
                          >
                            {conv.lastSenderRole === "admin" ? "You: " : ""}
                            {conv.lastMessage}
                          </div>

                          <div style={{ fontSize: "0.7rem", color: textSub }}>
                            {formatTime(conv.lastMessageAt)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="col-lg-8">
            <div
              className="card border d-flex flex-column"
              style={{
                backgroundColor: cardBg,
                borderColor: borderCol,
                borderRadius: "12px",
                minHeight: "560px",
              }}
            >
              {!activeConv ? (
                <div
                  className="d-flex flex-column align-items-center justify-content-center flex-grow-1 p-5"
                  style={{ color: textSub }}
                >
                  <MessageSquare size={36} className="mb-2 opacity-50" />
                  <p className="mb-0 small">
                    Select a conversation on the left to view messages and replies.
                  </p>
                </div>
              ) : (
                <>
                  <div
                    className="card-header p-3 px-4 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-2"
                    style={{
                      background: isDark
                        ? "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)"
                        : "linear-gradient(135deg, #f0fdf4 0%, #fff7ed 100%)",
                      borderColor: borderCol,
                      borderTopLeftRadius: "12px",
                      borderTopRightRadius: "12px",
                    }}
                  >
                    <div>
                      <h6
                        className="fw-bold mb-1 d-flex align-items-center gap-2"
                        style={{ color: textMain }}
                      >
                        <User size={16} />
                        <span>{activeConv.exhibitorName}</span>
                      </h6>
                      <div
                        className="d-flex flex-wrap gap-3 small"
                        style={{ color: textSub, fontSize: "0.78rem" }}
                      >
                        {activeConv.exhibitorEmail && (
                          <span className="d-inline-flex align-items-center gap-1">
                            <Mail size={12} />
                            {activeConv.exhibitorEmail}
                          </span>
                        )}
                        <span className="d-inline-flex align-items-center gap-1">
                          <Calendar size={12} />
                          {activeConv.expoTitle}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div
                    className="card-body p-3 p-md-4 flex-grow-1"
                    style={{
                      maxHeight: "390px",
                      overflowY: "auto",
                      backgroundColor: pageBg,
                    }}
                  >
                    {loadingChat ? (
                      <div className="text-center py-5 small" style={{ color: textSub }}>
                        Loading messages...
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="text-center py-5 small" style={{ color: textSub }}>
                        No messages yet in this conversation.
                      </div>
                    ) : (
                      <div className="d-flex flex-column gap-3">
                        {messages.map((msg) => {
                          const isAdmin = msg.senderRole === "admin";
                          return (
                            <div
                              key={msg._id}
                              className={`d-flex flex-column ${
                                isAdmin ? "align-items-end" : "align-items-start"
                              }`}
                            >
                              <div
                                className="px-3 py-2 shadow-sm"
                                style={{
                                  maxWidth: "78%",
                                  borderRadius: "12px",
                                  borderBottomRightRadius: isAdmin ? "3px" : "12px",
                                  borderBottomLeftRadius: isAdmin ? "12px" : "3px",
                                  background: isAdmin
                                    ? isDark
                                      ? "linear-gradient(135deg, rgba(167, 243, 208, 0.28) 0%, rgba(254, 215, 170, 0.28) 100%)"
                                      : "linear-gradient(135deg, #a7f3d0 0%, #fed7aa 100%)"
                                    : subtleBg,
                                  color: isAdmin
                                    ? isDark
                                      ? "#f8fafc"
                                      : "#1e293b"
                                    : textMain,
                                  border: `1px solid ${
                                    isAdmin
                                      ? isDark
                                        ? "rgba(167, 243, 208, 0.45)"
                                        : "#99f6e4"
                                      : borderCol
                                  }`,
                                }}
                              >
                                <div
                                  className="d-flex align-items-center gap-1 mb-1 fw-semibold"
                                  style={{
                                    fontSize: "0.72rem",
                                    color: isAdmin
                                      ? isDark
                                        ? "#a7f3d0"
                                        : "#0f766e"
                                      : isDark
                                      ? "#fed7aa"
                                      : "#9a3412",
                                  }}
                                >
                                  {isAdmin ? <ShieldCheck size={12} /> : <User size={12} />}
                                  <span>
                                    {isAdmin ? "Admin (You)" : activeConv.exhibitorName}
                                  </span>
                                </div>
                                <div style={{ whiteSpace: "pre-wrap", fontSize: "0.9rem" }}>
                                  {msg.message}
                                </div>
                              </div>
                              <small
                                className="mt-1 px-1"
                                style={{ fontSize: "0.7rem", color: textSub }}
                              >
                                {formatTime(msg.createdAt)}
                              </small>
                            </div>
                          );
                        })}
                        <div ref={chatEndRef} />
                      </div>
                    )}
                  </div>

                  <div
                    className="card-footer p-3 border-top"
                    style={{
                      backgroundColor: cardBg,
                      borderColor: borderCol,
                      borderBottomLeftRadius: "12px",
                      borderBottomRightRadius: "12px",
                    }}
                  >
                    <form onSubmit={handleSendReply} className="d-flex gap-2">
                      <input
                        type="text"
                        className="form-control"
                        style={{ ...inputStyle, borderRadius: "10px" }}
                        placeholder="Write your reply to exhibitor..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                      />
                      <button
                        type="submit"
                        disabled={sending || !replyText.trim()}
                        style={{
                          background: isDark
                            ? "linear-gradient(135deg, rgba(167, 243, 208, 0.28) 0%, rgba(254, 215, 170, 0.28) 100%)"
                            : "linear-gradient(135deg, #a7f3d0 0%, #fed7aa 100%)",
                          border: isDark
                            ? "1px solid rgba(167, 243, 208, 0.45)"
                            : "1px solid #99f6e4",
                          color: isDark ? "#f8fafc" : "#1e293b",
                          borderRadius: "10px",
                          padding: "0 20px",
                          fontWeight: 600,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <Send size={15} />
                        <span>{sending ? "Sending..." : "Send"}</span>
                      </button>
                    </form>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}