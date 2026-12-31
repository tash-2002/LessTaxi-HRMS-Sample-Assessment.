
import { useEffect, useState } from "react";
import api from "../services/api";
import LogoutButton from "../components/LogoutButton";

function EmployeeDashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [todayAttendance, setTodayAttendance] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch attendance records
  const fetchAttendance = async () => {
    try {
      setError("");

      const todayResponse = await api.get("/attendance/today");
      const historyResponse = await api.get("/attendance/history");

      setTodayAttendance(
        todayResponse.data.attendance ||
        todayResponse.data.sessions ||
        []
      );

      setHistory(
        historyResponse.data.attendance ||
        historyResponse.data.sessions ||
        []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load attendance details."
      );
    } finally {
      setLoading(false);
    }
  };

  // Check In
  const handleCheckIn = async () => {
    try {
      setActionLoading(true);
      setError("");

      await api.post("/attendance/check-in");
      await fetchAttendance();
    } catch (err) {
      setError(
        err.response?.data?.message || "Check-in failed."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Check Out
  const handleCheckOut = async () => {
    try {
      setActionLoading(true);
      setError("");

      await api.post("/attendance/check-out");
      await fetchAttendance();
    } catch (err) {
      setError(
        err.response?.data?.message || "Check-out failed."
      );
    } finally {
      setActionLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  // Active attendance session
  const activeSession = todayAttendance.some(
    (session) => !session.checkOut
  );

  // Today's working hours
  const todayTotalHours = todayAttendance.reduce(
    (total, session) => total + (session.duration || 0),
    0
  );

  // Current month's working hours
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthlyTotalHours = history.reduce((total, session) => {
    const sessionDate = new Date(session.checkIn);

    if (
      sessionDate.getMonth() === currentMonth &&
      sessionDate.getFullYear() === currentYear
    ) {
      return total + (session.duration || 0);
    }

    return total;
  }, 0);

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h2>LessTaxi HRMS</h2>
        <LogoutButton />
      </header>

      <main className="dashboard-content">
        <h1>Employee Dashboard</h1>
        <p>Welcome, {user?.fullName}!</p>

        {error && (
          <p className="error-message">{error}</p>
        )}

        {loading ? (
          <p>Loading attendance details...</p>
        ) : (
          <>
            {/* Working Hours Summary */}
            <div className="dashboard-cards">
              <div className="dashboard-card">
                <h3>Today's Working Hours</h3>
                <h2>{todayTotalHours.toFixed(2)} hrs</h2>
              </div>

              <div className="dashboard-card">
                <h3>This Month's Working Hours</h3>
                <h2>{monthlyTotalHours.toFixed(2)} hrs</h2>
              </div>

              <div className="dashboard-card">
                <h3>Total Attendance Sessions</h3>
                <h2>{history.length}</h2>
              </div>
            </div>

            {/* Today's Attendance Actions */}
            <div className="employee-table-card">
              <h3>Today's Attendance</h3>

              <p>Total sessions: {todayAttendance.length}</p>

              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  marginTop: "20px",
                }}
              >
                {!activeSession ? (
                  <button
                    className="add-button"
                    onClick={handleCheckIn}
                    disabled={actionLoading}
                  >
                    {actionLoading ? "Please wait..." : "Check In"}
                  </button>
                ) : (
                  <button
                    className="add-button"
                    onClick={handleCheckOut}
                    disabled={actionLoading}
                  >
                    {actionLoading ? "Please wait..." : "Check Out"}
                  </button>
                )}
              </div>
            </div>

            {/* Today's Attendance Details */}
            <div className="employee-table-card">
              <h3>Today's Attendance Details</h3>

              {todayAttendance.length > 0 ? (
                <div className="table-wrapper">
                  <table className="employee-table">
                    <thead>
                      <tr>
                        <th>Check In</th>
                        <th>Check Out</th>
                        <th>Working Hours</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {todayAttendance.map((session) => (
                        <tr key={session._id}>
                          <td>
                            {new Date(session.checkIn).toLocaleTimeString()}
                          </td>

                          <td>
                            {session.checkOut
                              ? new Date(session.checkOut).toLocaleTimeString()
                              : "-"}
                          </td>

                          <td>{session.duration || 0} hours</td>

                          <td>
                            {session.checkOut
                              ? "Completed"
                              : "In Progress"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p>No attendance sessions recorded today.</p>
              )}
            </div>

            {/* Attendance History */}
            <div className="employee-table-card">
              <h3>Attendance History</h3>

              <p>Total records: {history.length}</p>

              {history.length > 0 ? (
                <div className="table-wrapper">
                  <table className="employee-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Check In</th>
                        <th>Check Out</th>
                        <th>Working Hours</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {history.map((session) => (
                        <tr key={session._id}>
                          <td>
                            {new Date(session.checkIn).toLocaleDateString()}
                          </td>

                          <td>
                            {new Date(session.checkIn).toLocaleTimeString()}
                          </td>

                          <td>
                            {session.checkOut
                              ? new Date(session.checkOut).toLocaleTimeString()
                              : "-"}
                          </td>

                          <td>{session.duration || 0} hours</td>

                          <td>
                            {session.checkOut
                              ? "Completed"
                              : "In Progress"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p>No attendance history available.</p>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default EmployeeDashboard;
