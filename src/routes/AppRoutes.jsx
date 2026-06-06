import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import PetaKekeringan from "../pages/PetaKekeringan";
import Wilayah from "../pages/Wilayah";
import Armada from "../pages/Armada";
import Laporan from "../pages/Laporan";
import Jadwal from "../pages/Jadwal";

import ProtectedRoute from "../components/ProtectedRoute";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/peta"
          element={
            <ProtectedRoute>
              <PetaKekeringan />
            </ProtectedRoute>
          }
        />

        <Route
          path="/wilayah"
          element={
            <ProtectedRoute>
              <Wilayah />
            </ProtectedRoute>
          }
        />

        <Route
          path="/armada"
          element={
            <ProtectedRoute>
              <Armada />
            </ProtectedRoute>
          }
        />

        <Route
          path="/laporan"
          element={
            <ProtectedRoute>
              <Laporan />
            </ProtectedRoute>
          }
        />

        <Route
          path="/jadwal"
          element={
            <ProtectedRoute>
              <Jadwal />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
