import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import LoginPage from '../pages/auth/LoginPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import DashboardPage from '../pages/dashboard/DashboardPage';
import OwnerListPage from '../pages/owners/OwnerListPage';
import OwnerCreatePage from '../pages/owners/OwnerCreatePage';
import OwnerDetailPage from '../pages/owners/OwnerDetailPage';
import PropertyListPage from '../pages/properties/PropertyListPage';
import PropertyDetailPage from '../pages/properties/PropertyDetailPage';
import PermissionManagerPage from '../pages/permissions/PermissionManagerPage';
import SubscriptionPage from '../pages/subscriptions/SubscriptionPage';
import PlanListPage from '../pages/subscriptions/PlanListPage';
import ReportsPage from '../pages/reports/ReportsPage';
import AuditLogPage from '../pages/audit-logs/AuditLogPage';
import SettingsPage from '../pages/settings/SettingsPage';
import PrivateRoute from './PrivateRoute';

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  {
    path: '/',
    element: <PrivateRoute><MainLayout /></PrivateRoute>,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'owners', element: <OwnerListPage /> },
      { path: 'owners/new', element: <OwnerCreatePage /> },
      { path: 'owners/:id', element: <OwnerDetailPage /> },
      { path: 'properties', element: <PropertyListPage /> },
      { path: 'properties/:id', element: <PropertyDetailPage /> },
      { path: 'permissions', element: <PermissionManagerPage /> },
      { path: 'subscriptions', element: <SubscriptionPage /> },
      { path: 'subscriptions/plans', element: <PlanListPage /> },
      { path: 'reports', element: <ReportsPage /> },
      { path: 'audit-logs', element: <AuditLogPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
  { path: '*', element: <Navigate to="/dashboard" replace /> },
]);

export default router;
