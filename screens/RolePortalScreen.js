import React from 'react';
import CustomerPortalScreen from './portals/CustomerPortalScreen';
import AdminPortalScreen from './portals/AdminPortalScreen';
import SuperAdminPortalScreen from './portals/SuperAdminPortalScreen';
import { useAuth } from '../context/AuthContext';

export default function RolePortalScreen() {
  const { user } = useAuth();

  if (user?.role === 'super-admin') {
    return <SuperAdminPortalScreen />;
  }

  if (user?.role === 'admin') {
    return <AdminPortalScreen />;
  }

  return <CustomerPortalScreen />;
}