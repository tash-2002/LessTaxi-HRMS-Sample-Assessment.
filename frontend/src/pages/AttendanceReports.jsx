
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import LogoutButton from "../components/LogoutButton";

function AttendanceReports() {
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load employees
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await api.get("/employees");
        setEmployees(response.data.employees || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load employees."
        );
      }
    };

    fetchEmployees();
  }, []);

  // Generate monthly attendance report
  const fetchReport = async () => {
    if (!selectedEmployee) {
      setError("Please select an employee.");
      return;
    }

    if (!year || year < 2000 || year > 2100) {
      setError("Please enter a valid year.");
      return;
    }

    setLoading(true);
    setError("");
    setReport(null);

    try {
      const response = await api.get(
        `/reports/${selectedEmployee}/monthly`,
        {
          params: {
            month,
            year,
          },
        }
      );

      console.log("Attendance Report Response:", response.data);

      setReport(response.data);
    } catch (err) {
      console.error("Report error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load attendance report."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h2>LessTaxi HRMS</h2>
        <LogoutButton />
      </header>

      <main className="dashboard-content">
        <button
          className="back-button"
          onClick={() => navigate("/admin")}
        >
          ← Back to Dashboard
        </button>

        <h1>Attendance Reports</h1>
        <p>View employee attendance and working hours.</p>

        {/* Report Selection */}
        <div className="employee-table-card">
          <h3>Select Report Details</h3>

          <label>Employee</label>
          <select
            value={selectedEmployee}
            onChange={(e) => {
              setSelectedEmployee(e.target.value);
              setReport(null);
              setError("");
            }}
          >
            <option value="">Select an employee</option>

            {employees.map((employee) => (
              <option key={employee._id} value={employee._id}>
                {employee.fullName} ({employee.employeeId})
              </option>
            ))}
          </select>

          <label>Month</label>
          <select
            value={month}
            onChange={(e) => {
              setMonth(Number(e.target.value));
              setReport(null);
            }}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {new Date(2000, i).toLocaleString("en", {
                  month: "long",
                })}
              </option>
            ))}
          </select>

          <label>Year</label>
          <input
            type="number"
            value={year}
            onChange={(e) => {
              setYear(Number(e.target.value));
              setReport(null);
            }}
          />

          <button
            className="add-button"
            onClick={fetchReport}
            disabled={loading}
          >
            {loading ? "Generating..." : "Generate Report"}
          </button>

          {error && (
            <p className="error-message">{error}</p>
          )}
        </div>

        {/* Report Results */}
        {report && (
          <div className="employee-table-card">
            <h2>Monthly Attendance Summary</h2>

            <h3>
              Employee: {report.employee?.fullName || "Selected Employee"}
            </h3>

            <h3>
              Total Working Hours:{" "}
              {report.monthlyTotalHours ?? 0} hours
            </h3>

            <h3>Daily Attendance</h3>

            {report.dailyAttendance?.length > 0 ? (
              <div className="table-wrapper">
                <table className="employee-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Working Hours</th>
                    </tr>
                  </thead>

                  <tbody>
                   {report.dailyAttendance.map((day, index) => (
  <tr key={day.date || index}>
    <td>
      <strong>{day.date}</strong>

      {day.sessions?.map((session, sessionIndex) => (
        <div key={sessionIndex} style={{ marginTop: "10px" }}>
          <p>
            Session {sessionIndex + 1}
          </p>

          <p>
            Check In:{" "}
            {new Date(session.checkIn).toLocaleTimeString()}
          </p>

          <p>
            Check Out:{" "}
            {session.checkOut
              ? new Date(session.checkOut).toLocaleTimeString()
              : "Not checked out"}
          </p>

          <p>
            Duration: {session.duration || 0} hours
          </p>
        </div>
      ))}
    </td>

    <td>{day.totalHours} hours</td>
  </tr>
))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p>No attendance records found for this month.</p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default AttendanceReports;
