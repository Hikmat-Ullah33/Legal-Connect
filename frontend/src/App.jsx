import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import Navbar from "./components/Navbar";
import { ThemeProvider } from "./components/ThemeContext"; // NAYA

import ClientDashboard from "./pages/ClientDashboard";
import Home from "./pages/Home";
import Lawyers from "./pages/Lawyers";
import LawyerProfile from "./pages/LawyerProfile";
import About from "./pages/About";
import Login from "./pages/Login";
import Register from "./pages/Register";
import LawyerDashboard from "./pages/LawyerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Notifications from "./pages/Notifications";

function LayoutWithNavbar() {
  return (
    <div className="min-h-screen bg-[#f5f7fb] dark:bg-[#0B132B] transition-colors duration-300">
      <Navbar />
      <Outlet />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider> {/* NAYA: Theme Provider wrap */}
      <BrowserRouter>
        <Routes>
          <Route element={<LayoutWithNavbar />}>
            <Route path="/" element={<Home />} />
            <Route path="/lawyers" element={<Lawyers />} />
            <Route path="/lawyers/:id" element={<LawyerProfile />} />
            <Route path="/about" element={<About />} />
            <Route path="/client-dashboard" element={<ClientDashboard />} />
            <Route path="/lawyer-dashboard" element={<LawyerDashboard />} />
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/notifications" element={<Notifications />} />
          </Route>

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;