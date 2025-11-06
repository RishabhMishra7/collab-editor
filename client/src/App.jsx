import React, { useEffect, useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import EditorPage from "./pages/EditorPage";
import Header from "./components/Header";
import api from "./api/api";

export default function App() {
  const [user, setUser] = useState(null);
  const nav = useNavigate();
  useEffect(() => {
    api
      .get("/auth/me")
      .then((res) => setUser(res.data.user))
      .catch(() => {});
  }, []);
  function onLogin(u) {
    setUser(u);
  }
  function onLogout() {
    setUser(null);
    nav("/login");
  }
  return (
    <div className="app">
      {user && <Header user={user} onLogout={onLogout} />}
      <main>
        <div className="panel" style={{ width: "100%" }}>
          <Routes>
            <Route path="/login" element={<Login onLogin={onLogin} />} />
            <Route path="/register" element={<Register onLogin={onLogin} />} />
            <Route
              path="/"
              element={user ? <Dashboard /> : <Login onLogin={onLogin} />}
            />
            <Route
              path="/editor/:id"
              element={
                user ? <EditorPage user={user} /> : <Login onLogin={onLogin} />
              }
            />
          </Routes>
        </div>
      </main>
    </div>
  );
}
