import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout"; 
import Login from "./components/login/Login";
import "./App.css";
import ProtectedRoute from "./components/routes/ProtectedRoute";

function App() {

  const isRunningInWrapper = (): boolean => {
    // Si qtBridge existe, alors on est dans le wrapper PySide6
    return typeof window !== "undefined" && !!window.qtBridge;
  };

  if (isRunningInWrapper()) {
    localStorage.setItem("wrapper", "true");
    console.log("L'application tourne dans PySide6");
  } else {
    localStorage.setItem("wrapper", "false");
    console.log("L'application tourne dans un navigateur classique");
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
        </Route>
      </Routes>
    </BrowserRouter>

  );
}

export default App;
