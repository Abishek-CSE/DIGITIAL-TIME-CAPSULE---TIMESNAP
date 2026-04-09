import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Chat from "./pages/Chat";
import Notes from "./pages/Notes";
import Stories from "./pages/Stories";
import Profile from "./pages/Profile";

// Wrapper components to evaluate authentication dynamically on render
const PrivateRoute = ({ element: Element }) => {
  const isAuthenticated = !!localStorage.getItem("token");
  return isAuthenticated ? <Element /> : <Navigate to="/auth" />;
};

const PublicRoute = ({ element: Element }) => {
  const isAuthenticated = !!localStorage.getItem("token");
  return !isAuthenticated ? <Element /> : <Navigate to="/dashboard" />;
};

import { ThemeProvider } from "./context/ThemeContext";

function App() {
  return (
    <ThemeProvider>
      <Router>
        <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] transition-colors duration-300">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/auth" element={<PublicRoute element={Auth} />} />
            <Route path="/dashboard" element={<PrivateRoute element={Dashboard} />} />
            <Route path="/chat" element={<PrivateRoute element={Chat} />} />
            <Route path="/notes" element={<PrivateRoute element={Notes} />} />
            <Route path="/stories" element={<PrivateRoute element={Stories} />} />
            <Route path="/profile/:username" element={<PrivateRoute element={Profile} />} />
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;
