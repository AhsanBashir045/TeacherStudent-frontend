import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import Signup from './myComponents/Signup.js';
import Login from './myComponents/Login.js';
import Dashboard from './myComponents/Dashboard.js';
import StudentDashboard from './myComponents/Student-dashboard.js';
import { Toaster } from 'react-hot-toast';

const ProtectedRoute = ({ children }) => {
  const isLoggedIn = localStorage.getItem("TeacherID");
  return isLoggedIn ? children : <Navigate to="/login" />;
};

const ProtectedStudentRoute = ({ children }) => {
  const isStudentLoggedIn = localStorage.getItem("StudentID");
  return isStudentLoggedIn ? children : <Navigate to="/login" />;
};

function App() {


  return (
    <>
      <Router>
        <div className="App">
          {/* <nav className="navbar">
            <div className="navbar-logo">logo</div>
            <div className="navbar-links">
              <Link to="/">SignUp</Link>
              <Link to="/login">Login</Link>
              <Link to="/dashboard">Dashboard</Link>
            </div>
          </nav> */}

          <Routes>
            <Route path="/" element={<Signup />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              {/* ✅ Protected student dashboard */}
            <Route
              path="/student-dashboard"
              element={
                <ProtectedStudentRoute>
                  <StudentDashboard />
                </ProtectedStudentRoute>
              }
            />
          </Routes>
        </div>
      </Router>
      <Toaster position="top-right" toastOptions={{
        success: {
          className: "toast-success",
        },
        error: {
          className: "toast-error",
        },
      }} />
    </>
  );
}

export default App;
