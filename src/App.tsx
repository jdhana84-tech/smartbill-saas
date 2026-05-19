/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Plans from "./pages/Plans";
import ManagePlans from "./pages/admin/ManagePlans";
import Users from "./pages/admin/Users";
import Success from "./pages/payment/Success";
import Failure from "./pages/payment/Failure";
import Analytics from "./pages/Analytics";
import Invoices from "./pages/Invoices";
import InvoiceDetail from "./pages/InvoiceDetail";
import Settings from "./pages/Settings";
import AuditLogs from "./pages/admin/AuditLogs";
import Organizations from "./pages/admin/Organizations";
import Subscriptions from "./pages/admin/Subscriptions";
import UserSubscriptions from "./pages/UserSubscriptions";
import Support from "./pages/staff/Support";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import { AuthProvider } from "./context/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="login" element={<Login />} />
              <Route path="signup" element={<Signup />} />
              
              <Route element={<ProtectedRoute />}>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="pricing" element={<Plans />} />
                <Route path="subscriptions" element={<UserSubscriptions />} />
                <Route path="settings" element={<Settings />} />
                <Route path="payment/success" element={<Success />} />
                <Route path="payment/failure" element={<Failure />} />
                <Route path="invoices" element={<Invoices />} />
                <Route path="invoices/:id" element={<InvoiceDetail />} />
              </Route>

              <Route element={<AdminRoute allowedRoles={["admin", "super_admin"]} />}>
                <Route path="admin/plans" element={<ManagePlans />} />
                <Route path="analytics" element={<Analytics />} />
              </Route>

              <Route element={<AdminRoute allowedRoles={["admin", "staff", "super_admin"]} />}>
                <Route path="admin/users" element={<Users />} />
                <Route path="admin/subscriptions" element={<Subscriptions />} />
              </Route>

              <Route element={<AdminRoute allowedRoles={["staff", "admin", "super_admin"]} />}>
                <Route path="staff/support" element={<Support />} />
              </Route>

              <Route element={<AdminRoute allowedRoles={["super_admin"]} />}>
                <Route path="admin/organizations" element={<Organizations />} />
                <Route path="admin/logs" element={<AuditLogs />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </AuthProvider>
  );
}

