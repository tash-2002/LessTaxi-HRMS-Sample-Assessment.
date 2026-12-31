
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import LogoutButton from "../components/LogoutButton";

function EmployeeManagement() {
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [editingEmployee, setEditingEmployee] = useState(null);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    department: "",
    designation: "",
  });

  const fetchEmployees = async () => {
    try {
      const response = await api.get("/employees");
      setEmployees(response.data.employees || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load employees.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    setError("");
    setTemporaryPassword("");

    try {
      const response = await api.post("/employees", formData);

      setTemporaryPassword(response.data.temporaryPassword || "");

      setFormData({
        fullName: "",
        email: "",
        phone: "",
        department: "",
        designation: "",
      });

      setShowForm(false);
      await fetchEmployees();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create employee.");
    }
  };

  const handleEditEmployee = async (e) => {
  e.preventDefault();
  setError("");

  try {
    await api.put(`/employees/${editingEmployee._id}`, formData);

    setEditingEmployee(null);
    setFormData({
      fullName: "",
      email: "",
      phone: "",
      department: "",
      designation: "",
    });

    await fetchEmployees();
  } catch (err) {
    setError(err.response?.data?.message || "Failed to update employee.");
  }
};
  
   const handleDeactivateEmployee = async (employeeId) => {
  const confirmed = window.confirm(
    "Are you sure you want to deactivate this employee?"
  );

  if (!confirmed) return;

  try {
    await api.patch(`/employees/${employeeId}/deactivate`);
    await fetchEmployees();
  } catch (err) {
    setError(
      err.response?.data?.message || "Failed to deactivate employee."
    );
  }
};

  const filteredEmployees = employees.filter((employee) =>
    [
      employee.fullName,
      employee.email,
      employee.department,
      employee.employeeId,
    ]
      .join(" ")
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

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

        <div className="page-heading">
          <div>
            <h1>Employee Management</h1>
            <p>Manage your organization's employees.</p>
          </div>

          <button
            className="add-button"
            onClick={() => {
              setShowForm(!showForm);
              setTemporaryPassword("");
            }}
          >
            + Add Employee
          </button>
        </div>

        {error && <p className="error-message">{error}</p>}

        {temporaryPassword && (
          <div className="password-result">
            <h3>Employee created successfully!</h3>
            <p>Temporary password:</p>
            <strong>{temporaryPassword}</strong>
            <p>Save this password and share it securely with the employee.</p>
          </div>
        )}

        {showForm && (
          <div className="employee-table-card add-employee-form">
            <h3>{editingEmployee ? "Edit Employee" : "Add New Employee"}</h3>

            <form onSubmit={editingEmployee ? handleEditEmployee : handleAddEmployee}>
              <label>Full Name</label>
              <input
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                required
              />

              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />

              <label>Phone Number</label>
              <input
                name="phone"
                value={formData.phone}
                onChange={handleChange}
              />

              <label>Department</label>
              <input
                name="department"
                value={formData.department}
                onChange={handleChange}
              />

              <label>Designation</label>
              <input
                name="designation"
                value={formData.designation}
                onChange={handleChange}
              />

                <button type="submit" className="add-button">
                    {editingEmployee ? "Update Employee" : "Create Employee"}
                </button>

            </form>
          </div>
        )}

        <div className="employee-table-card">
          <div className="employee-list-heading">
            <h3>All Employees</h3>

            <input
              type="text"
              className="search-input"
              placeholder="Search employees..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {loading && <p>Loading employees...</p>}

          {!loading && filteredEmployees.length === 0 && (
            <p>No matching employees found.</p>
          )}

          {!loading && filteredEmployees.length > 0 && (
            <div className="table-wrapper">
              <table className="employee-table">
                <thead>
                  <tr>
                    <th>Employee ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Designation</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredEmployees.map((employee) => (
                    <tr key={employee._id}>
                      <td>{employee.employeeId || "-"}</td>
                      <td>{employee.fullName}</td>
                      <td>{employee.email}</td>
                      <td>{employee.department || "-"}</td>
                      <td>{employee.designation || "-"}</td>
                      <td>{employee.isActive ? "Active" : "Inactive"}</td>
                      <td>
                              <button
                                  onClick={() => {
                                      setEditingEmployee(employee);
                                      setFormData({
                                          fullName: employee.fullName || "",
                                          email: employee.email || "",
                                          phone: employee.phone || "",
                                          department: employee.department || "",
                                          designation: employee.designation || "",
                                      });
                                      setShowForm(true);
                                      setTemporaryPassword("");
                                  }}
                              >
                                  Edit
                              </button>
                              {employee.isActive && (
                                  <button
                                      onClick={() => handleDeactivateEmployee(employee._id)}
                                  >
                                      Deactivate
                                  </button>
                              )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default EmployeeManagement;
