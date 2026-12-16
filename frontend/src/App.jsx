
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { Toaster } from "sonner";

import DashboardLayout from "./components/layout/DashboardLayout";

import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import DeletedPatients from "./pages/DeletedPatients";
import Departments from "./pages/Departments";
import Wards from "./pages/Wards";
import Beds from "./pages/Beds";
import Admissions from "./pages/Admissions";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import Doctors from "./pages/Doctors";
function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors />

      <Routes>
        <Route
          element={
            <DashboardLayout>
              <Outlet />
            </DashboardLayout>
          }
        >
          <Route path="/" element={<Dashboard />} />
          <Route path="/patients" element={<Patients />} />
          <Route path="/patients/deleted" element={<DeletedPatients />} />
          <Route path="/departments" element={<Departments />} />
          <Route path="/wards" element={<Wards />} />
          <Route path="/beds" element={<Beds />} />
          <Route path="/admissions" element={<Admissions />} />
          <Route path="/admissions/inpatient" element={<Admissions />} />
          <Route path="/admissions/discharge" element={<Admissions />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/doctors" element={<Doctors />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
