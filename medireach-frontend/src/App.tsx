import { BrowserRouter, Routes, Route } from "react-router-dom";

import PublicHome from "./pages/PublicHome";

import Login from "./pages/auth/Login";
import DonorRegister from "./pages/auth/DonorRegister";
import NgoRegister from "./pages/auth/NgoRegister";
import DonorSuccess from "./pages/auth/DonorSuccess";
import NgoSubmitted from "./pages/auth/NgoSubmitted";

import DonorDashboard from "./pages/donor/DonorDashboard";
import MyDonations from "./pages/donor/MyDonations";
import DonateMedicine from "./pages/donor/DonateMedicine";
import DonationDetails from "./pages/donor/DonationDetails";
import Notifications from "./pages/donor/Notifications";
import Profile from "./pages/donor/Profile";

import NgoDashboard from "./pages/ngo/NgoDashboard";
import MatchedDonations from "./pages/ngo/MatchedDonations";
import PostRequirement from "./pages/ngo/PostRequirement";
import MyRequirements from "./pages/ngo/MyRequirements";
import SearchDonations from "./pages/ngo/SearchDonations";

import VerifierDashboard from "./pages/verifier/VerifierDashboard";
import PendingQueue from "./pages/verifier/PendingQueue";
import DonationReview from "./pages/verifier/DonationReview";
import ReviewedHistory from "./pages/verifier/ReviewedHistory";
import VerifierProfile from "./pages/verifier/VerifierProfile";

import AdminDashboard from "./pages/admin/AdminDashboard";
import NgoApprovals from "./pages/admin/NgoApprovals";
import UserManagement from "./pages/admin/UserManagement";
import Reports from "./pages/admin/Reports";
import AdminProfile from "./pages/admin/Profile";
import NgoProfile from "./pages/ngo/NgoProfile";

import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ==================== PUBLIC WEBSITE ==================== */}

        <Route
          path="/"
          element={<PublicHome />}
        />

        {/* ==================== AUTHENTICATION ==================== */}

        <Route
          path="/login"
          element={<Login />}
        />

        {/* DONOR REGISTRATION */}
        <Route
          path="/register/donor"
          element={<DonorRegister />}
        />

        <Route
          path="/register/donor/success"
          element={<DonorSuccess />}
        />

        {/* NGO / CLINIC REGISTRATION */}
        <Route
          path="/register/ngo"
          element={<NgoRegister />}
        />

        <Route
          path="/register/ngo/submitted"
          element={<NgoSubmitted />}
        />


        {/* ==================== DONOR ==================== */}

        {/* DONOR DASHBOARD */}
        <Route
          path="/donor/dashboard"
          element={<DonorDashboard />}
        />

        {/* MY DONATIONS */}
        <Route
          path="/donor/donations"
          element={<MyDonations />}
        />

        {/* DONATE MEDICINE */}
        <Route
          path="/donor/donate"
          element={<DonateMedicine />}
        />

        {/* DONATION DETAILS */}
        <Route
          path="/donor/donations/:id"
          element={<DonationDetails />}
        />

        {/* DONOR NOTIFICATIONS */}
        <Route
          path="/donor/notifications"
          element={<Notifications />}
        />

        {/* DONOR PROFILE */}
        <Route
          path="/donor/profile"
          element={<Profile />}
        />


        {/* ==================== NGO / CLINIC ==================== */}

        {/* NGO DASHBOARD */}
        <Route
          path="/ngo/dashboard"
          element={<NgoDashboard />}
        />

        {/* NGO MATCHED DONATIONS */}
        <Route
          path="/ngo/matched-donations"
          element={<MatchedDonations />}
        />

        {/* NGO POST REQUIREMENT */}
        <Route
          path="/ngo/requirements/new"
          element={<PostRequirement />}
        />

        {/* NGO MY REQUIREMENTS */}
        <Route
          path="/ngo/requirements"
          element={<MyRequirements />}
        />

        {/* NGO SEARCH DONATIONS */}
        <Route
          path="/ngo/search"
          element={<SearchDonations />}
        />

<Route
  path="/ngo/requirements/edit/:id"
  element={<PostRequirement />}
/>

       <Route
  path="/ngo/profile"
  element={<NgoProfile />}
/>


        {/* ==================== VERIFIER ==================== */}

        {/* VERIFIER DASHBOARD */}
        <Route
          path="/verifier/dashboard"
          element={<VerifierDashboard />}
        />

        {/* VERIFIER PENDING QUEUE */}
        <Route
          path="/verifier/pending-queue"
          element={<PendingQueue />}
        />

        {/* VERIFIER DONATION REVIEW */}
        <Route
          path="/verifier/donation/:id"
          element={<DonationReview />}
        />

        {/* VERIFIER REVIEWED HISTORY */}
        <Route
          path="/verifier/reviewed-history"
          element={<ReviewedHistory />}
        />

        {/* VERIFIER PROFILE */}
        <Route
          path="/verifier/profile"
          element={<VerifierProfile />}
        />


        {/* ==================== ADMIN ==================== */}

        {/* ADMIN DASHBOARD */}
        <Route
          path="/admin/dashboard"
          element={<AdminDashboard />}
        />

        {/* ADMIN NGO APPROVALS */}
        <Route
          path="/admin/ngo-approvals"
          element={<NgoApprovals />}
        />

        {/* ADMIN USER MANAGEMENT */}
        <Route
          path="/admin/users"
          element={<UserManagement />}
        />

        {/* ADMIN REPORTS */}
        <Route
          path="/admin/reports"
          element={<Reports />}
        />

        {/* ADMIN PROFILE */}
        <Route
          path="/admin/profile"
          element={<AdminProfile />}
          
        />
{/* ==================== AUTHENTICATION ==================== */}

      <Route
  path="/login"
  element={<Login />}
/>

<Route
  path="/forgot-password"
  element={<ForgotPassword />}
/>

<Route
  path="/reset-password"
  element={<ResetPassword />}
/>
      </Routes>
    </BrowserRouter>
  );
}

export default App;