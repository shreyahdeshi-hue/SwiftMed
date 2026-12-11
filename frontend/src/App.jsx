import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import FindDoctorsPage from "./pages/FindDoctorsPage";
import HospitalsPage from "./pages/HospitalsPage";
import PortalLoginSelectionPage from "./pages/PortalLoginSelectionPage";
import PatientLoginPage from "./pages/PatientLoginPage";
import PatientRegisterPage from "./pages/PatientRegisterPage";
import PatientDashboardPage from "./pages/PatientDashboardPage";
import BookAppointmentPage from "./pages/BookAppointmentPage";
import PatientRoomsPage from "./pages/PatientRoomsPage";
import PatientBillingPage from "./pages/PatientBillingPage";
import PatientNotificationsPage from "./pages/PatientNotificationsPage";
import PatientPrescriptionsPage from "./pages/PatientPrescriptionsPage";
import PatientMedicalRecordsPage from "./pages/PatientMedicalRecordsPage";
import PatientProfilePage from "./pages/PatientProfilePage";
import DoctorLoginPage from "./pages/DoctorLoginPage";
import DoctorRegisterPage from "./pages/DoctorRegisterPage";
import DoctorDashboardPage from "./pages/DoctorDashboardPage";
import DoctorConsultationPage from "./pages/DoctorConsultationPage";
import DoctorAvailabilityPage from "./pages/DoctorAvailabilityPage";
import DepartmentAdminLoginPage from "./pages/DepartmentAdminLoginPage";
import DepartmentAdminDashboardPage from "./pages/DepartmentAdminDashboardPage";
import DepartmentDoctorsPage from "./pages/DepartmentDoctorsPage";
import DepartmentAppointmentsPage from "./pages/DepartmentAppointmentsPage";
import DepartmentRoomsPage from "./pages/DepartmentRoomsPage";
import EmergencyPage from "./pages/EmergencyPage";
import DepartmentEmergencyPage from "./pages/DepartmentEmergencyPage";
import SuperAdminLoginPage from "./pages/SuperAdminLoginPage";
import SuperAdminDashboardPage from "./pages/SuperAdminDashboardPage";
import SuperAdminManagePage from "./pages/SuperAdminManagePage";
import ChatbotWidget from "./components/ChatbotWidget";
import ScrollToTop from "./components/ScrollToTop";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/doctors" element={<FindDoctorsPage />} />
          <Route path="/hospitals" element={<HospitalsPage />} />
          <Route path="/emergency" element={<EmergencyPage />} />
          <Route path="/portals" element={<PortalLoginSelectionPage />} />
          <Route path="/login" element={<PatientLoginPage />} />
          <Route path="/register" element={<PatientRegisterPage />} />
          <Route path="/doctor/login" element={<DoctorLoginPage />} />
          <Route path="/doctor/register" element={<DoctorRegisterPage />} />
          <Route
            path="/department-admin/login"
            element={<DepartmentAdminLoginPage />}
          />
          <Route path="/super-admin/login" element={<SuperAdminLoginPage />} />

          {/* Protected Patient Routes */}
          <Route
            path="/patient/dashboard"
            element={
              <ProtectedRoute allowedRoles={["patient"]}>
                <PatientDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/book"
            element={
              <ProtectedRoute allowedRoles={["patient"]}>
                <BookAppointmentPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/rooms"
            element={
              <ProtectedRoute allowedRoles={["patient"]}>
                <PatientRoomsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/billing"
            element={
              <ProtectedRoute allowedRoles={["patient"]}>
                <PatientBillingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/notifications"
            element={
              <ProtectedRoute allowedRoles={["patient"]}>
                <PatientNotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/prescriptions"
            element={
              <ProtectedRoute allowedRoles={["patient"]}>
                <PatientPrescriptionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/records"
            element={
              <ProtectedRoute allowedRoles={["patient"]}>
                <PatientMedicalRecordsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/profile"
            element={
              <ProtectedRoute allowedRoles={["patient"]}>
                <PatientProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Protected Doctor Routes */}
          <Route
            path="/doctor/dashboard"
            element={
              <ProtectedRoute allowedRoles={["doctor"]}>
                <DoctorDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor/appointments/:id"
            element={
              <ProtectedRoute allowedRoles={["doctor"]}>
                <DoctorConsultationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor/availability"
            element={
              <ProtectedRoute allowedRoles={["doctor"]}>
                <DoctorAvailabilityPage />
              </ProtectedRoute>
            }
          />

          {/* Protected Department Admin Routes */}
          <Route
            path="/department-admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={["department_admin"]}>
                <DepartmentAdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/department-admin/doctors"
            element={
              <ProtectedRoute allowedRoles={["department_admin"]}>
                <DepartmentDoctorsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/department-admin/appointments"
            element={
              <ProtectedRoute allowedRoles={["department_admin"]}>
                <DepartmentAppointmentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/department-admin/rooms"
            element={
              <ProtectedRoute allowedRoles={["department_admin"]}>
                <DepartmentRoomsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/department-admin/emergencies"
            element={
              <ProtectedRoute allowedRoles={["department_admin"]}>
                <DepartmentEmergencyPage />
              </ProtectedRoute>
            }
          />

          {/* Protected Super Admin Routes */}
          <Route
            path="/super-admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={["super_admin"]}>
                <SuperAdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/super-admin/manage"
            element={
              <ProtectedRoute allowedRoles={["super_admin"]}>
                <SuperAdminManagePage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ChatbotWidget />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
