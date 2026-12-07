import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";

import Home from "./pages/Home";
import NewActivity from "./pages/NewActivity";
import ActivityDetail from "./pages/ActivityDetail";
import Header from "./components/Header";
import Footer from "./components/Footer";
import GenerateActivityModal from "./components/GenerateActivityModal";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function AppWrapper() {
  const [showGenerate, setShowGenerate] = useState(false);
  // Bumped when an AI activity is saved so the home page reloads its list
  const [refreshKey, setRefreshKey] = useState(0);

  const openGenerate = () => setShowGenerate(true);

  return (
    <div className="app-container">
      <Header onGenerate={openGenerate} />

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
        <div className="content">
          <Routes>
            <Route
              path="/"
              element={<Home refreshKey={refreshKey} onGenerate={openGenerate} />}
            />
            <Route path="/new" element={<NewActivity />} />
            <Route path="/activities/:id" element={<ActivityDetail />} />
          </Routes>
        </div>
      </main>

      <GenerateActivityModal
        isOpen={showGenerate}
        onClose={() => setShowGenerate(false)}
        onSaved={() => setRefreshKey((key) => key + 1)}
      />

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
