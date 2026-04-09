/**
 * App.tsx — Root application for VIDYUT B2B Commerce Platform.
 * Routes:
 *   / -> Admin dashboard (redirect)
 *   /admin/* -> ERP modules
 *   /products -> Product catalog
 *   /bill/:billId -> Invoice/quotation view
 */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/context/CartContext";
import { AdminProvider } from "@/context/AdminContext";
import { ThemeProvider } from "@/context/ThemeContext";

import InvoicePage from "./pages/InvoicePage";
import NotFound from "./pages/NotFound";
import ProductsPage from "./pages/ProductsPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminLayout from "./components/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminBilling from "./pages/admin/AdminBilling";
import AdminWork from "./pages/admin/AdminWork";
import AdminCRM from "./pages/admin/AdminCRM";
import AdminInventory from "./pages/admin/AdminInventory";
import AdminServices from "./pages/admin/AdminServices";
import AdminHRMS from "./pages/admin/AdminHRMS";
import AdminFinance from "./pages/admin/AdminFinance";
import AdminReports from "./pages/admin/AdminReports";
import AdminSettings from "./pages/admin/AdminSettings";
import SalesModule from "./pages/admin/SalesModule";
import WorkModule from "./pages/admin/WorkModule";
import MarketingModule from "./pages/admin/MarketingModule";
import ProjectsModule from "./pages/admin/ProjectsModule";
import DocumentsModule from "./pages/admin/DocumentsModule";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <TooltipProvider>
        <AdminProvider>
          <CartProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Navigate to="/admin" replace />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/bill/:billId" element={<InvoicePage />} />
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="sales" element={<SalesModule />} />
                  <Route path="billing" element={<AdminBilling />} />
                  <Route path="work" element={<AdminWork />} />
                  <Route path="work-module" element={<WorkModule />} />
                  <Route path="marketing" element={<MarketingModule />} />
                  <Route path="crm" element={<AdminCRM />} />
                  <Route path="inventory" element={<AdminInventory />} />
                  <Route path="services" element={<AdminServices />} />
                  <Route path="hrms" element={<AdminHRMS />} />
                  <Route path="finance" element={<AdminFinance />} />
                  <Route path="projects" element={<ProjectsModule />} />
                  <Route path="documents" element={<DocumentsModule />} />
                  <Route path="reports" element={<AdminReports />} />
                  <Route path="settings" element={<AdminSettings />} />
                </Route>
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </CartProvider>
        </AdminProvider>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
