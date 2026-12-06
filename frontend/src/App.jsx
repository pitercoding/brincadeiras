import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import "./index.css";

import Home from "./pages/Home";
import NewActivity from "./pages/NewActivity";
import ActivityDetail from "./pages/ActivityDetail";
import Footer from "./components/Footer";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function AppWrapper() {
  return (
    <div className="app-container">
      <header className="header">
        <NavLink to="/" className="header-logo">
          <img
            src="/gis-de-cera.png"
            alt="Logo Brincadeiras"
            className="logo-img"
          />
          Brincadeiras
        </NavLink>
        <nav className="header-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/new"
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
          >
            Add Activity
          </NavLink>
        </nav>
      </header>

      {/* Global ToastContainer: any component can trigger toasts */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />

      <main className="main-content">
        <div className="background-layer"></div>

        <div className="content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/new" element={<NewActivity />} />
            <Route path="/activities/:id" element={<ActivityDetail />} />
          </Routes>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppWrapper />
    </BrowserRouter>
  );
}

export default App;
