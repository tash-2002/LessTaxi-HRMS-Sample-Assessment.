# LessTaxi HRMS – Human Resource & Attendance Management System

## Project Overview

LessTaxi HRMS is a web-based Human Resource and Attendance Management System developed to simplify employee management and attendance tracking.

The system provides separate dashboards for administrators and employees. Administrators can manage employee accounts and generate monthly attendance reports, while employees can record their daily attendance and view their working hours.

## Technology Stack

### Frontend
- React.js
- JavaScript (JSX)
- Vite
- HTML5
- CSS3
- Axios
- React Router DOM
- Lucide React

### Backend
- Node.js
- Express.js
- RESTful APIs

### Database
- MongoDB Atlas
- Mongoose

### Authentication and Security
- JSON Web Tokens (JWT)
- bcryptjs for password hashing
- Role-Based Access Control (RBAC)
- Helmet
- Express Validator
- Environment variables using dotenv

### Version Control
- Git
- GitHub

## Main Features

### 1. Authentication and Authorization
- Secure admin and employee login.
- JWT-based authentication.
- Password hashing using bcryptjs.
- Role-based access control.
- Temporary passwords for newly created employees.
- Mandatory password change on first login.
- Logout functionality.

### 2. Admin Dashboard
- View the administrator dashboard.
- Manage employee accounts.
- Add new employees.
- View employee details.
- Update employee information.
- Deactivate employee accounts.
- Search employees.
- Generate monthly attendance reports.

### 3. Employee Dashboard
- View personal dashboard.
- Check in and check out.
- Support multiple attendance sessions per day.
- View today's attendance details.
- View attendance history.
- View daily and monthly working hours.

### 4. Attendance Management
- Record check-in and check-out timestamps.
- Prevent duplicate check-ins.
- Calculate working hours automatically.
- Maintain multiple attendance sessions per day.
- Display attendance history.

### 5. Attendance Reports
- Generate monthly attendance reports.
- Select employees, months and years.
- View daily attendance records.
- Calculate daily working hours.
- Calculate total monthly working hours.

## Project Structure

```text
lesstaxi-hrms/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Make sure the following are installed:

- Node.js and npm
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate into the project folder:

```bash
cd lesstaxi-hrms
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the backend directory.

Add the following environment variables:

```env
PORT=5000

CLIENT_URL=http://localhost:5173

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_random_secret

ADMIN_NAME=System Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_secure_admin_password
```

Replace the example values with your own configuration. Never upload your `.env` file to GitHub.

Start the backend server:

```bash
npm run dev
```

The backend server will run at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend development server:

```bash
npm run dev
```

The frontend application will be available at:

```text
http://localhost:5173
```

## User Roles

### Administrator
- Manage employee accounts.
- Create employee accounts with temporary passwords.
- Update and deactivate employees.
- View monthly attendance reports.

### Employee
- Log in using the assigned credentials.
- Change the temporary password on first login.
- Record check-in and check-out times.
- View attendance history and working hours.

## Security

- Passwords are securely hashed using bcryptjs.
- JWT tokens are used for authentication.
- Protected routes restrict access based on user roles.
- Backend middleware verifies authentication and authorization.
- Environment variables protect sensitive configuration.
- Deactivated accounts are restricted from accessing protected resources.

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | User login |
| PUT | `/api/auth/change-password` | Change password |
| POST | `/api/employees` | Create employee |
| GET | `/api/employees` | Get employees |
| PUT | `/api/employees/:id` | Update employee |
| PATCH | `/api/employees/:id/deactivate` | Deactivate employee |
| POST | `/api/attendance/check-in` | Employee check-in |
| POST | `/api/attendance/check-out` | Employee check-out |
| GET | `/api/attendance/today` | Get today's attendance |
| GET | `/api/attendance/history` | Get attendance history |
| GET | `/api/reports/:employeeId/monthly` | Generate monthly report |

## Author

**Tashini Abeysinghe**

Software Engineer Trainee Assignment

LessTaxi HRMS – Mini HR & Attendance Management System