import { useEffect, useMemo, useState } from "react";
import {
  MessageSquare,
  Search,
  RefreshCw,
  Send,
  ShieldCheck,
  Users,
  Store,
} from "lucide-react";

const API_BASE = "http://localhost:5000";
const EXPOS_API = `${API_BASE}/expos`;
const MESSAGES_API = `${API_BASE}/messages`;

function getToken() {
  return localStorage.getItem("token") || sessionStorage.getItem("token") || "";
}

function getCurrentUserId() {
  try {
    const raw =
      localStorage.getItem("user") || sessionStorage.getItem("user") || "";
    if (!raw) return "";
    const parsed = JSON.parse(raw);
    return String(parsed?._id || parsed?.id || "");
  } catch {
    return "";
  }
}

export default function ExhibitorMessages() {
  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState("all");
  const [activeTab, setActiveTab] = useState("attendees"); // "attendees" | "neighbours" | "admin"
  const [searchQuery, setSearchQuery] = useState("");

  const [threads, setThreads] = useState([]);
  const [selectedThreadKey, setSelectedThreadKey] = useState("");
  const [messages, setMessages] = useState([]);

  const [manualPeerId, setManualPeerId] = useState("");
  const [replyText, setReplyText] = useState("");

  const [loadingInbox, setLoadingInbox] = useState(true);
  const [loadingThread, setLoadingThread] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const currentUserId = useMemo(() => getCurrentUserId(), []);

  useEffect(() => {
    const loadExpos = async () => {
      try {
        const res = await fetch(EXPOS_API);
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.expos || data.data || [];
        setExpos(list);
      } catch {
        // Keep inbox usable even if expos fail to load
      }
    };
    loadExpos();
  }, []);

  const buildFallbackAdminThreads = (expoList) => {
    const targetExpos =
      selectedExpoId !== "all"
        ? expoList.filter((e) => String(e._id) === String(selectedExpoId))
        : expoList;

    return targetExpos.map((expo) => ({
      key: `admin-${expo._id}`,
      type: "admin",
      expoId: expo._id,
      expoTitle: expo.title || "Exhibition",
      peerId: "",
      peerName: "EventSphere Admin",
      peerEmail: "Organizer Support",
      lastMessage: "Click to open chat with admin",
      unreadCount: 0,
    }));
  };

  const loadThreads = async () => {
    const token = getToken();
    if (!token) {
      setError("Please log in as an exhibitor to view messages.");
      setLoadingInbox(false);
      return;
    }

    setLoadingInbox(true);
    setError("");

    try {
      const query =
        selectedExpoId && selectedExpoId !== "all"
          ? `?expoId=${encodeURIComponent(selectedExpoId)}`
          : "";

      const res = await fetch(`${MESSAGES_API}/exhibitor-inbox${query}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        const list = Array.isArray(data.threads)
          ? data.threads
          : Array.isArray(data.conversations)
          ? data.conversations
          : [];

        const normalized = list.map((item, idx) => {
          const rawType = String(item.chatType || item.type || "admin").toLowerCase();
          const type =
            rawType === "attendee" || rawType === "attendees"
              ? "attendees"
              : rawType === "neighbour" || rawType === "neighbours"
              ? "neighbours"
              : "admin";

          return {
            key:
              item.key ||
              `${type}-${item.expoId || idx}-${item.peerId || item.userId || idx}`,
            type,
            expoId: item.expoId?._id || item.expoId || "",
            expoTitle: item.expoTitle || item.expoId?.title || "Exhibition",
            peerId: String(item.peerId || item.userId || ""),
            peerName:
              item.peerName ||
              (type === "attendees"
                ? "Attendee"
                : type === "neighbours"
                ? "Neighbour Booth"
                : "EventSphere Admin"),
            peerEmail: item.peerEmail || "",
            lastMessage: item.lastMessage || "",
            updatedAt: item.updatedAt || "",
            unreadCount: Number(item.unreadCount || 0),
          };
        });

        const fallbackAdmin = buildFallbackAdminThreads(expos);
        const hasAdmin = normalized.some((t) => t.type === "admin");
        const combined = hasAdmin ? normalized : [...normalized, ...fallbackAdmin];

        setThreads(combined);
        if (combined.length > 0 && !selectedThreadKey) {
          setSelectedThreadKey(combined[0].key);
        }
        return;
      }

      const fallbackAdmin = buildFallbackAdminThreads(expos);
      setThreads(fallbackAdmin);
      if (fallbackAdmin.length > 0 && !selectedThreadKey) {
        setSelectedThreadKey(fallbackAdmin[0].key);
      }
      if (res.status !== 404) {
        setError(data.message || data.error || `Unable to load inbox (${res.status}).`);
      }
    } catch {
      const fallbackAdmin = buildFallbackAdminThreads(expos);
      setThreads(fallbackAdmin);
      if (fallbackAdmin.length > 0 && !selectedThreadKey) {
        setSelectedThreadKey(fallbackAdmin[0].key);
      }
      setError("Network error while loading messages.");
    } finally {
      setLoadingInbox(false);
    }
  };

  useEffect(() => {
    loadThreads();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedExpoId, expos.length]);

  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return threads.filter((t) => {
      if (t.type !== activeTab) return false;
      if (!q) return true;
      return (
        (t.peerName || "").toLowerCase().includes(q) ||
        (t.peerEmail || "").toLowerCase().includes(q) ||
        (t.expoTitle || "").toLowerCase().includes(q) ||
        (t.lastMessage || "").toLowerCase().includes(q)
      );
    });
  }, [threads, activeTab, searchQuery]);

  const activeThread = useMemo(
    () => threads.find((t) => t.key === selectedThreadKey) || null,
    [threads, selectedThreadKey]
  );

  const loadThreadMessages = async (thread) => {
    if (!thread) return;
    const token = getToken();
    if (!token) return;

    setLoadingThread(true);
    setError("");

    try {
      const url =
        thread.type === "admin"
          ? `${MESSAGES_API}/admin/${thread.expoId}`
          : `${MESSAGES_API}/attendee/${thread.expoId}/${thread.peerId}`;

      if (!thread.expoId || (thread.type !== "admin" && !thread.peerId)) {
        setMessages([]);
        setLoadingThread(false);
        return;
      }

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setMessages([]);
        return;
      }

      setMessages(Array.isArray(data.messages) ? data.messages : []);
    } catch {
      setError("Unable to load conversation.");
    } finally {
      setLoadingThread(false);
    }
  };

  useEffect(() => {
    if (activeThread) {
      loadThreadMessages(activeThread);
    } else {
      setMessages([]);
    }
  }, [activeThread]);

  const handleSend = async (e) => {
    e.preventDefault();
    const text = replyText.trim();
    if (!text) return;

    const token = getToken();
    if (!token) {
      setError("Please log in first.");
      return;
    }

    const expoId =
      activeThread?.expoId ||
      (selectedExpoId !== "all" ? selectedExpoId : expos[0]?._id);

    if (!expoId) {
      setError("Please select an exhibition first.");
      return;
    }

    setSending(true);
    setError("");

    try {
      const isAdminChat = activeTab === "admin";
      const peerId = activeThread?.peerId || manualPeerId.trim();

      if (!isAdminChat && !peerId) {
        setError("Select a conversation or enter a User ID.");
        setSending(false);
        return;
      }

      const url = isAdminChat
        ? `${MESSAGES_API}/admin/${expoId}`
        : `${MESSAGES_API}/attendee/${expoId}/${peerId}`;

      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: text }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || data.error || "Failed to send message.");
        return;
      }

      setReplyText("");
      if (activeThread) {
        await loadThreadMessages(activeThread);
      } else {
        setSelectedThreadKey(
          isAdminChat ? `admin-${expoId}` : `${activeTab}-${expoId}-${peerId}`
        );
        await loadThreads();
      }
    } catch {
      setError("Network error while sending message.");
    } finally {
      setSending(false);
    }
  };

  const tabBtnStyle = (tabKey) => {
    const active = activeTab === tabKey;
    return {
      borderRadius: "10px",
      background: active
        ? "linear-gradient(135deg, #6366f1 0%, #a5b4fc 100%)"
        : "#14162b",
      color: active ? "#0b0d17" : "#cbd5e1",
      border: "1px solid rgba(165, 180, 252, 0.28)",
      fontWeight: 600,
    };
  };

  return (
    <div
      className="p-4 rounded-4"
      style={{
        backgroundColor: "#0c0e1d",
        border: "1px solid rgba(165, 180, 252, 0.2)",
        color: "#f8fafc",
      }}
    >
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">Messages</h3>
          <div className="small" style={{ color: "#94a3b8" }}>
            Chat with attendees, neighbouring booths, and the EventSphere admin team.
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <select
            className="form-select form-select-sm"
            style={{
              width: "210px",
              backgroundColor: "#14162b",
              borderColor: "rgba(165, 180, 252, 0.28)",
              color: "#f8fafc",
            }}
            value={selectedExpoId}
            onChange={(e) => setSelectedExpoId(e.target.value)}
          >
            <option value="all">All Expos</option>
            {expos.map((expo) => (
              <option key={expo._id} value={expo._id}>
                {expo.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn btn-sm d-inline-flex align-items-center gap-1 px-3"
            style={{
              backgroundColor: "#14162b",
              border: "1px solid rgba(165, 180, 252, 0.35)",
              color: "#c7d2fe",
            }}
            onClick={loadThreads}
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      <div className="d-flex flex-wrap gap-2 mb-3">
        <button
          type="button"
          className="btn btn-sm d-inline-flex align-items-center gap-2 px-3 py-2"
          style={tabBtnStyle("attendees")}
          onClick={() => setActiveTab("attendees")}
        >
          <Users size={15} /> Attendees
        </button>

        <button
          type="button"
          className="btn btn-sm d-inline-flex align-items-center gap-2 px-3 py-2"
          style={tabBtnStyle("neighbours")}
          onClick={() => setActiveTab("neighbours")}
        >
          <Store size={15} /> Neighbours
        </button>

        <button
          type="button"
          className="btn btn-sm d-inline-flex align-items-center gap-2 px-3 py-2"
          style={tabBtnStyle("admin")}
          onClick={() => setActiveTab("admin")}
        >
          <ShieldCheck size={15} /> Admin Support
        </button>
      </div>

      <div className="row g-3" style={{ minHeight: "480px" }}>
        <div className="col-12 col-md-4">
          <div
            className="h-100 p-3 rounded-4 d-flex flex-column gap-2"
            style={{
              backgroundColor: "#111326",
              border: "1px solid rgba(165, 180, 252, 0.18)",
            }}
          >
            <div className="position-relative">
              <Search
                size={15}
                style={{
                  position: "absolute",
                  left: "10px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#94a3b8",
                }}
              />
              <input
                type="text"
                className="form-control form-control-sm ps-5"
                placeholder={`Search ${activeTab}...`}
                style={{
                  backgroundColor: "#181b34",
                  borderColor: "rgba(165, 180, 252, 0.25)",
                  color: "#f8fafc",
                }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {activeTab !== "admin" && (
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="User ID (optional for new chat)"
                style={{
                  backgroundColor: "#181b34",
                  borderColor: "rgba(165, 180, 252, 0.25)",
                  color: "#f8fafc",
                }}
                value={manualPeerId}
                onChange={(e) => setManualPeerId(e.target.value)}
              />
            )}

            <div className="d-flex flex-column gap-2 mt-1 overflow-auto">
              {loadingInbox ? (
                <div className="small text-secondary p-3">Loading inbox...</div>
              ) : filteredThreads.length === 0 ? (
                <div className="text-center p-4 small" style={{ color: "#94a3b8" }}>
                  <MessageSquare size={22} className="mb-2 opacity-75" />
                  <div className="fw-semibold text-light">No conversations yet</div>
                  <div>
                    {activeTab === "attendees"
                      ? "Attendee inquiries will appear here."
                      : activeTab === "neighbours"
                      ? "Neighbouring booth chats will appear here."
                      : "Admin support chats will appear here."}
                  </div>
                </div>
              ) : (
                filteredThreads.map((thread) => {
                  const isSelected = thread.key === selectedThreadKey;
                  return (
                    <button
                      key={thread.key}
                      type="button"
                      onClick={() => setSelectedThreadKey(thread.key)}
                      className="btn text-start p-3 rounded-3"
                      style={{
                        backgroundColor: isSelected
                          ? "rgba(99, 102, 241, 0.22)"
                          : "#161930",
                        border: isSelected
                          ? "1px solid rgba(165, 180, 252, 0.65)"
                          : "1px solid rgba(165, 180, 252, 0.14)",
                        color: "#f8fafc",
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-center">
                        <strong className="small">{thread.peerName}</strong>
                        {thread.unreadCount > 0 && (
                          <span
                            className="badge rounded-pill"
                            style={{ backgroundColor: "#a5b4fc", color: "#0b0d17" }}
                          >
                            {thread.unreadCount}
                          </span>
                        )}
                      </div>
                      <div className="small" style={{ color: "#a5b4fc" }}>
                        {thread.expoTitle}
                      </div>
                      <div className="small text-truncate mt-1" style={{ color: "#94a3b8" }}>
                        {thread.lastMessage || "No messages yet"}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="col-12 col-md-8">
          <div
            className="h-100 rounded-4 d-flex flex-column"
            style={{
              backgroundColor: "#111326",
              border: "1px solid rgba(165, 180, 252, 0.18)",
            }}
          >
            <div
              className="p-3 px-4 border-bottom d-flex align-items-center gap-2"
              style={{ borderColor: "rgba(165, 180, 252, 0.16)" }}
            >
              <MessageSquare size={18} color="#a5b4fc" />
              <div>
                <div className="fw-semibold small">
                  {activeThread?.peerName || "Select a conversation"}
                </div>
                <div className="small" style={{ color: "#94a3b8" }}>
                  {activeThread?.expoTitle ||
                    "Choose a thread from the left panel to view history and reply."}
                </div>
              </div>
            </div>

            <div
              className="flex-fill p-3 d-flex flex-column gap-2 overflow-auto"
              style={{ maxHeight: "340px" }}
            >
              {loadingThread ? (
                <div className="small text-secondary m-auto">Loading messages...</div>
              ) : messages.length === 0 ? (
                <div className="text-center small m-auto" style={{ color: "#94a3b8" }}>
                  <MessageSquare size={24} className="mb-2 opacity-75" />
                  <div className="fw-semibold text-light">Select a conversation</div>
                  <div>No messages yet. Start the conversation below.</div>
                </div>
              ) : (
                messages.map((msg) => {
                  const senderId = String(msg.senderId?._id || msg.senderId || "");
                  const isMine =
                    senderId === currentUserId || msg.senderRole === "exhibitor";
                  return (
                    <div
                      key={msg._id}
                      className={`d-flex ${
                        isMine ? "justify-content-end" : "justify-content-start"
                      }`}
                    >
                      <div
                        className="p-2 px-3 rounded-3 small"
                        style={{
                          maxWidth: "75%",
                          background: isMine
                            ? "linear-gradient(135deg, #6366f1 0%, #818cf8 100%)"
                            : "#1b1f3b",
                          color: isMine ? "#ffffff" : "#e2e8f0",
                        }}
                      >
                        <div>{msg.message}</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleSend}
              className="p-3 border-top d-flex gap-2"
              style={{ borderColor: "rgba(165, 180, 252, 0.16)" }}
            >
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Write a message..."
                style={{
                  backgroundColor: "#181b34",
                  borderColor: "rgba(165, 180, 252, 0.25)",
                  color: "#f8fafc",
                }}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
              />
              <button
                type="submit"
                disabled={sending}
                className="btn btn-sm px-3 d-inline-flex align-items-center gap-1"
                style={{
                  background: "linear-gradient(135deg, #6366f1 0%, #a5b4fc 100%)",
                  border: "none",
                  color: "#0b0d17",
                  fontWeight: 600,
                }}
              >
                <Send size={14} /> {sending ? "Sending..." : "Send"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}