
import { useNavigate } from "react-router-dom";
import LogoutButton from "../components/LogoutButton";

function AdminDashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const navigate = useNavigate();

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h2>LessTaxi HRMS</h2>
        <LogoutButton />
      </header>

      <main className="dashboard-content">
        <h1>Admin Dashboard</h1>
        <p>Welcome, {user?.fullName}!</p>

        <div className="dashboard-cards">
          <div
            className="dashboard-card clickable-card"
            onClick={() => navigate("/employees")}
          >
            <h3>Employee Management</h3>
            <p>Add, update, view and manage employees.</p>
            <span>Manage Employees →</span>
          </div>

                  <div
                      className="dashboard-card clickable-card"
                      onClick={() => navigate("/reports")}
                  >
                      <h3>Attendance Reports</h3>
                      <p>View employee attendance and working hours.</p>
                      <span>View Reports →</span>
                  </div>
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
