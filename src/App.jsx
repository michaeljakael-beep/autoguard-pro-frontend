// src/App.jsx - Updated with Multiple Login Routes + ProtectedRoute
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

// Components
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

// Pages
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";                    // Guard Login
import StaffLogin from "./pages/StaffLogin";         // Staff Login
import ManagementLogin from "./pages/ManagementLogin"; // Management Login
import Signup from "./pages/Signup";
import Profile from "./pages/Profile";
import Advance from "./pages/advance";
import Clients from "./pages/clients/Clients";
import VisitorCheckin from "./pages/VisitorCheckin";
import BadgeGeneration from "./pages/receptionist/BadgeGeneration";
import Geolocation from "./pages/Geolocation";
import Support from "./pages/Support";
import AdminTickets from "./pages/admin/AdminTickets";
import Report from "./pages/Report";
import Incident from "./pages/Incident";
import UserList from "./pages/userlist";
import Payroll from "./pages/payroll";
import ShiftRoster from "./pages/ShiftRoster";
//import HRDashboard from "./pages/dashboard/HRDashboard";
import DailyActivityReport from "./pages/DailyActivityReport";
import GuardRegister from "./pages/Hr/GuardRegister";
import Message from "./pages/message";
import GuardClock from "./pages/guards/GuardClock";
import GuardPatrol from "./pages/guards/GuardPatrol";
import ChequeRecorder from "./pages/receptionist/ChequeRecorder";
//import AdminDashboard from "./pages/dashboard/AdminDashboard";
import Settings from "./pages/Settings";
import AutoMasterPayroll from "./pages/admin/AutoMasterPayroll";
import Zone from "./pages/zone";
import ParameterizedReport from "./pages/ParameterizedReport";
import HRApprovals from "./pages/HRApprovals";
//import DirectorObDashboard from "./pages/dashboard/DirectorObDashboard";
import SupervisorObDashboard from "./pages/SupervisorObDashboard";
import Ob from "./pages/Ob";
import SiteSelector from "./components/SiteSelector";
//import GuardDashboard from "./pages/dashboard/guarddash";
//import IncidentReport from "./pages/IncidentReport";
import IncidentManagement from "./pages/incidentManagement";
import SupervisorPatrol from "./pages/supervisors/SupervisorPatrol";
import GuardChecklist from "./pages/guards/GuardChecklist";
import VisitorBadges from "./pages/VisitorBadges";
import LowStockAlert from "./pages/storekeeper/Alerts/LowStockAlert";
import MyProfile from "./pages/storekeeper/Profile/MyProfile"; 
import AddItem from "./pages/storekeeper/Inventory/AddItem";
import EditItem from "./pages/storekeeper/Inventory/EditItem";
import InventoryList from "./pages/storekeeper/Inventory/InventoryList";
import ItemDetails from "./pages/storekeeper/Inventory/ItemDetails";
import Reports from "./pages/storekeeper/Reports/Reports";
import ReportDetails from "./pages/storekeeper/Reports/ReportDetails";
import SuppliersList from "./pages/storekeeper/Suppliers/SuppliersList";
import AddSupplier from "./pages/storekeeper/Suppliers/AddSupplier";
import StockAdjustment from "./pages/storekeeper/Transactions/StockAdjustment";
import IssueItems from "./pages/storekeeper/Transactions/IssueItems";
import ReceiveGoods from "./pages/storekeeper/Transactions/ReceiveGoods";
import ReturnItems from "./pages/storekeeper/Transactions/ReturnItems";
import Dashboard from "./pages/Dashboard";
import ReportPage from "./pages/ReportPage";
import AdminApplications from "./pages/AdminApplications";



function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* ===================== PUBLIC ROUTES ===================== */}
          <Route path="/" element={<LandingPage />} />
          
          {/* Multiple Login Routes */}
          <Route path="/login" element={<Login />} />                    {/* Guard Login */}
          <Route path="/staff-login" element={<StaffLogin />} />         {/* Staff Login */}
          <Route path="/management-login" element={<ManagementLogin />} /> {/* Management Login */}

          <Route path="/signup" element={<Signup />} />

          {/* ===================== PROTECTED ROUTES ===================== */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              {/* Default Dashboard */}
               <Route path="/dashboard" element={<Dashboard />} />

              {/* Other Protected Pages */}
              <Route path="/profile" element={<Profile />} />
              <Route path="/advance" element={<Advance />} />
              <Route path="/geolocation" element={<Geolocation />} />
              <Route path="/support" element={<Support />} />
              <Route path="/Report" element={<Report />} />
              <Route path="/incidents" element={<Incident />} />
              <Route path="/admin-tickets" element={<AdminTickets />} />
              <Route path="/payroll" element={<Payroll />} />
              <Route path="/user-list" element={<UserList />} />
              <Route path="/Clients" element={<Clients />} />
              <Route path="/visitor-checkin" element={<VisitorCheckin />} />
              <Route path="/badge-generation" element={<BadgeGeneration />} />
              <Route path="/shift-roster" element={<ShiftRoster />} />
             {/*  <Route path="/hr-dashboard" element={<HRDashboard />} />*/}
              <Route path="/daily-activity-report" element={<DailyActivityReport />} />
              <Route path="/guard-register" element={<GuardRegister />} />
              {<Route path="/message" element={<Message />} /> }
              <Route path="/guardclock" element={<GuardClock />} />
              <Route path="/guardpatrol" element={<GuardPatrol />} />
              <Route path="/ChequeRecorder" element={<ChequeRecorder />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/AutoMasterPayroll" element={<AutoMasterPayroll />} />
              <Route path="/Zone" element={<Zone />} />
              <Route path="/ParameterizedReport" element={<ParameterizedReport />} />
              <Route path="/hrapprovals" element={<HRApprovals />} />
              <Route path="/Ob" element={<Ob />} />
              {/*<Route path="/ob/director-dashboard" element={<DirectorObDashboard />} />*/}
              <Route path="/ob/supervisor-dashboard" element={<SupervisorObDashboard />} />
              <Route path="/ob/site-selector" element={<SiteSelector />} />
              {/*<Route path="/guarddash" element={<GuardDashboard />} />*/}
              {/*<Route path="/incidentreport" element={<IncidentReport />} />*/}
              <Route path="/incidentManagement" element={<IncidentManagement />} />
              <Route path="/supervisor-patrol" element={<SupervisorPatrol />} />
              <Route path="/guard-checklist/:patrolId" element={<GuardChecklist />} />
              <Route path="/visitor-badges" element={<VisitorBadges />} />
              <Route path="/LowStockAlert" element={<LowStockAlert />} />
              <Route path="/my-profile" element={<MyProfile />} />
              <Route path="/add-item" element={<AddItem />} />
              <Route path="/edit-item/:itemId" element={<EditItem />} />
              <Route path="/inventory-list" element={<InventoryList />} />
              <Route path="/item-details/:itemId" element={<ItemDetails />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/reports/:reportType" element={<ReportDetails />} />
              <Route path="/suppliers" element={<SuppliersList />} />
              <Route path="/add-supplier" element={<AddSupplier />} />
              <Route path="/stock-adjustment" element={<StockAdjustment />} />
              <Route path="/issue-items" element={<IssueItems />} />
              <Route path="/receive-goods" element={<ReceiveGoods />} />
              <Route path="/return-items" element={<ReturnItems />} />
              <Route path="/ReportPage" element={<ReportPage />} /> 
              <Route path="/admin-applications" element={<AdminApplications />} />




              {/* You can add more role-specific routes later if needed */}
            </Route>
          </Route>

          {/* ===================== CATCH-ALL ROUTE ===================== */}
          {/* Redirect unknown routes to appropriate login based on context or default to staff-login */}
          <Route path="*" element={<Navigate to="/staff-login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;