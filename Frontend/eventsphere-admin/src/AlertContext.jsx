
import { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from "lucide-react";
import "./Alert.css";

const AlertContext = createContext();

export const useAlert = () => useContext(AlertContext);

function AlertProvider({ children }) {
  const [alerts, setAlerts] = useState([]);

  const showAlert = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random();

    setAlerts((previous) => [
      ...previous,
      { id, message, type },
    ]);

    setTimeout(() => {
      setAlerts((previous) =>
        previous.filter((alert) => alert.id !== id)
      );
    }, 4000);
  }, []);

  const closeAlert = (id) => {
    setAlerts((previous) =>
      previous.filter((alert) => alert.id !== id)
    );
  };

  const icons = {
    success: <CheckCircle2 />,
    error: <XCircle />,
    warning: <AlertTriangle />,
    info: <Info />,
  };

  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}

      <div className="alert-container">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className={`custom-alert alert-${alert.type}`}
          >
            <div className="alert-icon">
              {icons[alert.type] || icons.info}
            </div>

            <div className="alert-content">
              <strong>
                {alert.type === "success" ? "Success" :
                 alert.type === "error" ? "Something went wrong" :
                 alert.type === "warning" ? "Heads up" : "Information"}
              </strong>

              <p>{alert.message}</p>
            </div>

            <button
              className="alert-close"
              onClick={() => closeAlert(alert.id)}
              aria-label="Close notification"
            >
              <X size={17} />
            </button>

            <div className="alert-progress" />
          </div>
        ))}
      </div>
    </AlertContext.Provider>
  );
}

export default AlertProvider;
