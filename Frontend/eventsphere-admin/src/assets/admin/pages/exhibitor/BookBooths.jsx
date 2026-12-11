import { useEffect, useMemo, useState } from "react";
import {
  Grid,
  LayoutList,
  RefreshCw,
  CheckCircle,
} from "lucide-react";
import "./BookBooths.css";

const EXPOS_API = "http://localhost:5000/expos";
const BOOTHS_API = "http://localhost:5000/booth";

export default function BookBooths() {
  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState("");
  const [booths, setBooths] = useState([]);

  const [viewMode, setViewMode] = useState("2d");
  const [selectedBooth, setSelectedBooth] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadExpos = async () => {
      try {
        const response = await fetch(EXPOS_API);
        const data = await response.json();

        const list = Array.isArray(data)
          ? data
          : data.expos || data.data || [];

        setExpos(list);

        if (list.length > 0) {
          setSelectedExpoId(list[0]._id);
        }
      } catch {
        setError("Unable to load exhibitions.");
      } finally {
        setLoading(false);
      }
    };

    loadExpos();
  }, []);

  useEffect(() => {
    if (!selectedExpoId) return;

    const loadBooths = async () => {
      try {
        setError("");

        const response = await fetch(
          `${BOOTHS_API}/expo/${selectedExpoId}`
        );

        const data = await response.json();

        if (!response.ok) {
          setError(data.message || "Unable to load booths.");
          setBooths([]);
          return;
        }

        setBooths(data.booths || []);
        setSelectedBooth(null);
      } catch {
        setError("Server error while loading booths.");
      }
    };

    loadBooths();
  }, [selectedExpoId]);

  const { rowsCount, colsCount, boothMap } = useMemo(() => {
    const map = new Map();
    let maxRow = 2;
    let maxCol = 3;

    booths.forEach((booth) => {
      const row = Number(booth.coordinates?.row ?? 0);
      const col = Number(booth.coordinates?.col ?? 0);

      map.set(`${row}-${col}`, booth);

      maxRow = Math.max(maxRow, row + 1);
      maxCol = Math.max(maxCol, col + 1);
    });

    return {
      rowsCount: Math.min(Math.max(maxRow, 3), 10),
      colsCount: Math.min(Math.max(maxCol, 4), 8),
      boothMap: map,
    };
  }, [booths]);

  const isAvailable = (status) => status === "available";

  return (
    <div className="booking-page">
      <div className="booking-header">
        <div>
          <p className="booking-eyebrow">EXHIBITOR PORTAL</p>
          <h1>Find Your Space.</h1>
          <p>Explore exhibition floor plans and reserve your booth.</p>
        </div>

        <select
          value={selectedExpoId}
          onChange={(event) => setSelectedExpoId(event.target.value)}
          disabled={loading || expos.length === 0}
        >
          {expos.map((expo) => (
            <option key={expo._id} value={expo._id}>
              {expo.title}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="booking-error">{error}</p>}

      <div className="booking-toolbar">
        <div>
          <button
            type="button"
            onClick={() => setViewMode("2d")}
            className={viewMode === "2d" ? "active" : ""}
          >
            <Grid size={16} /> Floor Plan
          </button>

          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={viewMode === "list" ? "active" : ""}
          >
            <LayoutList size={16} /> List
          </button>
        </div>

        <button
          type="button"
          onClick={() => setSelectedExpoId((id) => id)}
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {loading ? (
        <p>Loading exhibitions...</p>
      ) : viewMode === "2d" ? (
        <div
          className="booking-floor-grid"
          style={{
            gridTemplateColumns: `repeat(${colsCount}, minmax(100px, 1fr))`,
          }}
        >
          {Array.from({ length: rowsCount }).map((_, row) =>
            Array.from({ length: colsCount }).map((__, col) => {
              const booth = boothMap.get(`${row}-${col}`);

              if (!booth) {
                return (
                  <div
                    key={`${row}-${col}`}
                    className="booking-empty-space"
                  >
                    R{row + 1} · C{col + 1}
                  </div>
                );
              }

              return (
                <button
                  type="button"
                  key={booth._id}
                  className={`booking-booth ${
                    isAvailable(booth.status)
                      ? "available"
                      : "unavailable"
                  } ${
                    selectedBooth?._id === booth._id ? "selected" : ""
                  }`}
                  disabled={!isAvailable(booth.status)}
                  onClick={() => setSelectedBooth(booth)}
                >
                  <strong>{booth.boothNumber}</strong>
                  <span>{booth.status}</span>
                </button>
              );
            })
          )}
        </div>
      ) : (
        <div className="booking-booth-list">
          {booths.map((booth) => (
            <button
              type="button"
              key={booth._id}
              disabled={!isAvailable(booth.status)}
              onClick={() => setSelectedBooth(booth)}
            >
              {booth.boothNumber} · {booth.zone} · {booth.status}
            </button>
          ))}
        </div>
      )}

      {selectedBooth && (
        <div className="booking-details">
          <p className="booking-eyebrow">SELECTED BOOTH</p>
          <h2>{selectedBooth.boothNumber}</h2>

          <p>Zone: {selectedBooth.zone}</p>
          <p>Size: {selectedBooth.size}</p>
          <p>
            Price: PKR{" "}
            {Number(selectedBooth.price || 0).toLocaleString()}
          </p>

          <button type="button" className="booking-confirm">
            <CheckCircle size={17} />
            Continue to Booking
          </button>
        </div>
      )}
    </div>
  );
}
