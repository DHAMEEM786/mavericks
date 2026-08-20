import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { SeniorModeProvider } from './contexts/SeniorModeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { ToastProvider } from './contexts/ToastContext';

import { MainLayout } from './layouts/MainLayout';
import { ProtectedRoute } from './components/ProtectedRoute';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { RoleSelectionPage } from './pages/RoleSelectionPage';

// Provider Pages
import { ProviderDashboardPage } from './pages/provider/ProviderDashboardPage';
import { ProviderOnboardingPage } from './pages/provider/ProviderOnboardingPage';
import { AISkillWizardPage } from './pages/provider/AISkillWizardPage';
import { BusinessBuilderPage } from './pages/provider/BusinessBuilderPage';
import { ProviderProductsPage } from './pages/provider/ProviderProductsPage';
import { ProviderServicesPage } from './pages/provider/ProviderServicesPage';
import { ProviderOrdersPage } from './pages/provider/ProviderOrdersPage';
import { ProviderEarningsPage } from './pages/provider/ProviderEarningsPage';
import { ProviderProfilePage } from './pages/provider/ProviderProfilePage';
import { AIGrowthAssistantPage } from './pages/provider/AIGrowthAssistantPage';
import { ProviderRequestsInboxPage } from './pages/provider/ProviderRequestsInboxPage';
import { RequestOrderDetailPage } from './pages/provider/RequestOrderDetailPage';
import { ProviderCalendarPage } from './pages/provider/ProviderCalendarPage';

// Customer Pages
import { CustomerDashboardPage } from './pages/customer/CustomerDashboardPage';
import { CustomerSearchPage } from './pages/customer/CustomerSearchPage';
import { CustomerOrdersPage } from './pages/customer/CustomerOrdersPage';
import { CustomerProfilePage } from './pages/customer/CustomerProfilePage';
import { CustomerNewRequestPage } from './pages/customer/CustomerNewRequestPage';

// Shared Pages
import { ProviderDetailsPage } from './pages/ProviderDetailsPage';
import { NotFoundPage } from './pages/NotFoundPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SeniorModeProvider>
          <LanguageProvider>
            <ToastProvider>
              <Routes>
                <Route path="/" element={<MainLayout />}>
                  {/* Public Routes */}
                  <Route index element={<LandingPage />} />
                  <Route path="login" element={<LoginPage />} />
                  <Route path="signup" element={<SignupPage />} />
                  <Route path="role-selection" element={<RoleSelectionPage />} />
                  <Route path="providers/:id" element={<ProviderDetailsPage />} />

                  {/* Provider Routes */}
                  <Route
                    path="provider/dashboard"
                    element={
                      <ProtectedRoute allowedRole="provider">
                        <ProviderDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="provider/onboarding"
                    element={
                      <ProtectedRoute allowedRole="provider">
                        <ProviderOnboardingPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="provider/ai-wizard"
                    element={
                      <ProtectedRoute allowedRole="provider">
                        <AISkillWizardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="provider/business"
                    element={
                      <ProtectedRoute allowedRole="provider">
                        <BusinessBuilderPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="provider/products"
                    element={
                      <ProtectedRoute allowedRole="provider">
                        <ProviderProductsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="provider/services"
                    element={
                      <ProtectedRoute allowedRole="provider">
                        <ProviderServicesPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="provider/orders"
                    element={
                      <ProtectedRoute allowedRole="provider">
                        <ProviderOrdersPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="provider/earnings"
                    element={
                      <ProtectedRoute allowedRole="provider">
                        <ProviderEarningsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="provider/profile"
                    element={
                      <ProtectedRoute allowedRole="provider">
                        <ProviderProfilePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="provider/opportunities"
                    element={
                      <ProtectedRoute allowedRole="provider">
                        <AIGrowthAssistantPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="provider/ai-assistant"
                    element={
                      <ProtectedRoute allowedRole="provider">
                        <AIGrowthAssistantPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="provider/requests"
                    element={
                      <ProtectedRoute allowedRole="provider">
                        <ProviderRequestsInboxPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="provider/requests/:id"
                    element={
                      <ProtectedRoute allowedRole="provider">
                        <RequestOrderDetailPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="provider/calendar"
                    element={
                      <ProtectedRoute allowedRole="provider">
                        <ProviderCalendarPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Customer Routes */}
                  <Route
                    path="customer/dashboard"
                    element={
                      <ProtectedRoute allowedRole="customer">
                        <CustomerDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="customer/search"
                    element={
                      <ProtectedRoute allowedRole="customer">
                        <CustomerSearchPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="customer/orders"
                    element={
                      <ProtectedRoute allowedRole="customer">
                        <CustomerOrdersPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="customer/request/new"
                    element={
                      <ProtectedRoute allowedRole="customer">
                        <CustomerNewRequestPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="customer/profile"
                    element={
                      <ProtectedRoute allowedRole="customer">
                        <CustomerProfilePage />
                      </ProtectedRoute>
                    }
                  />

                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </ToastProvider>
          </LanguageProvider>
        </SeniorModeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
