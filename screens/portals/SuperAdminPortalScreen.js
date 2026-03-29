import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import RoleShell from '../../components/RoleShell';
import { authorizedApiFetch } from '../../config/api';
import { useAuth } from '../../context/AuthContext';

function Panel({ title, subtitle, children }) {
  return (
    <View style={styles.panel}>
      <Text style={styles.panelTitle}>{title}</Text>
      {subtitle ? <Text style={styles.panelSubtitle}>{subtitle}</Text> : null}
      {children}
    </View>
  );
}

function StatCard({ label, value }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

export default function SuperAdminPortalScreen() {
  const { token, user, signOut } = useAuth();
  const [selectedKey, setSelectedKey] = useState('overview');
  const [summary, setSummary] = useState(null);
  const [admins, setAdmins] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adminForm, setAdminForm] = useState({ name: '', email: '', phone: '', password: '' });

  const sections = useMemo(() => ([
    { key: 'overview', label: 'Dashboard', icon: 'diamond-outline' },
    { key: 'reports', label: 'Reports', icon: 'stats-chart-outline' },
    { key: 'admins', label: 'Admins', icon: 'people-outline' },
    { key: 'ratings', label: 'Ratings', icon: 'star-outline' },
  ]), []);

  async function loadPortalData() {
    const [summaryResponse, adminsResponse, ratingsResponse] = await Promise.all([
      authorizedApiFetch('/orders/reports/summary', token),
      authorizedApiFetch('/admin/admins', token),
      authorizedApiFetch('/orders/ratings/all', token),
    ]);

    const summaryData = await summaryResponse.json();
    const adminsData = await adminsResponse.json();
    const ratingsData = await ratingsResponse.json();

    if (!summaryResponse.ok) {
      throw new Error(summaryData.error || 'Unable to load reports');
    }

    if (!adminsResponse.ok) {
      throw new Error(adminsData.error || 'Unable to load admins');
    }

    if (!ratingsResponse.ok) {
      throw new Error(ratingsData.error || 'Unable to load ratings');
    }

    setSummary(summaryData.summary || null);
    setAdmins(adminsData.admins || []);
    setRatings(ratingsData.ratings || []);
  }

  useEffect(() => {
    loadPortalData()
      .catch((error) => Alert.alert('Super admin dashboard', error.message))
      .finally(() => setLoading(false));
  }, [token]);

  async function createAdmin() {
    if (!adminForm.name || !adminForm.email || !adminForm.password) {
      Alert.alert('Create admin', 'Name, email, and password are required.');
      return;
    }

    try {
      const response = await authorizedApiFetch('/admin/admins', token, {
        method: 'POST',
        body: JSON.stringify(adminForm),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to create admin');
      }

      setAdminForm({ name: '', email: '', phone: '', password: '' });
      await loadPortalData();
      Alert.alert('Admin created', 'The staff account is ready to use.');
    } catch (error) {
      Alert.alert('Create admin', error.message);
    }
  }

  async function deactivateAdmin(adminId) {
    try {
      const response = await authorizedApiFetch(`/admin/admins/${adminId}`, token, {
        method: 'DELETE',
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to deactivate admin');
      }

      await loadPortalData();
    } catch (error) {
      Alert.alert('Deactivate admin', error.message);
    }
  }

  const renderContent = () => {
    if (loading) {
      return <ActivityIndicator size="large" color="#0d6dff" style={{ marginTop: 40 }} />;
    }

    if (selectedKey === 'reports') {
      return (
        <Panel title="Business reports" subtitle="Live operational figures for the entire laundromat.">
          <View style={styles.statsRow}>
            <StatCard label="Customers" value={summary?.totalCustomers || 0} />
            <StatCard label="Orders" value={summary?.totalOrders || 0} />
            <StatCard label="Pending" value={summary?.pendingOrders || 0} />
            <StatCard label="Revenue" value={`KES ${summary?.totalRevenue || 0}`} />
          </View>
        </Panel>
      );
    }

    if (selectedKey === 'admins') {
      return (
        <>
          <Panel title="Create admin" subtitle="Only the owner can create and remove laundromat staff accounts.">
            <Text style={styles.inputLabel}>Name</Text>
            <TextInput value={adminForm.name} onChangeText={(value) => setAdminForm((current) => ({ ...current, name: value }))} placeholder="Admin full name" placeholderTextColor="#8292a8" style={styles.input} />
            <Text style={styles.inputLabel}>Email</Text>
            <TextInput value={adminForm.email} onChangeText={(value) => setAdminForm((current) => ({ ...current, email: value }))} placeholder="staff@diplomats.com" placeholderTextColor="#8292a8" style={styles.input} />
            <Text style={styles.inputLabel}>Phone</Text>
            <TextInput value={adminForm.phone} onChangeText={(value) => setAdminForm((current) => ({ ...current, phone: value }))} placeholder="07xxxxxxxx" placeholderTextColor="#8292a8" style={styles.input} />
            <Text style={styles.inputLabel}>Password</Text>
            <TextInput value={adminForm.password} onChangeText={(value) => setAdminForm((current) => ({ ...current, password: value }))} placeholder="Temporary password" placeholderTextColor="#8292a8" style={styles.input} />
            <TouchableOpacity style={styles.primaryButton} onPress={createAdmin}>
              <Text style={styles.primaryButtonText}>Create admin account</Text>
            </TouchableOpacity>
          </Panel>
          <Panel title="Current admins" subtitle="Deactivate staff accounts when needed.">
            {admins.map((admin) => (
              <View key={admin._id} style={styles.adminCard}>
                <View>
                  <Text style={styles.adminName}>{admin.name}</Text>
                  <Text style={styles.adminMeta}>{admin.email}</Text>
                  <Text style={styles.adminMeta}>{admin.phone || 'No phone saved'}</Text>
                </View>
                <TouchableOpacity style={styles.deleteButton} onPress={() => deactivateAdmin(admin._id)}>
                  <Text style={styles.deleteButtonText}>Deactivate</Text>
                </TouchableOpacity>
              </View>
            ))}
          </Panel>
        </>
      );
    }

    if (selectedKey === 'ratings') {
      return (
        <Panel title="Customer ratings" subtitle="Review star ratings and comments from completed orders.">
          {ratings.map((rating) => (
            <View key={rating._id} style={styles.ratingCard}>
              <Text style={styles.ratingStars}>{'★'.repeat(rating.stars)}</Text>
              <Text style={styles.adminName}>{rating.customer?.name}</Text>
              <Text style={styles.adminMeta}>{rating.order?.orderNumber} · {rating.order?.serviceCategory}</Text>
              <Text style={styles.ratingComment}>{rating.comment || 'No comment provided.'}</Text>
            </View>
          ))}
        </Panel>
      );
    }

    return (
      <>
        <View style={styles.statsRow}>
          <StatCard label="Total customers" value={summary?.totalCustomers || 0} />
          <StatCard label="Pending orders" value={summary?.pendingOrders || 0} />
          <StatCard label="Ready orders" value={summary?.readyOrders || 0} />
        </View>
        <Panel title="Owner control center" subtitle="This landing page is built for the overall business owner: review reports, monitor customer sentiment, and manage the staff accounts.">
          <Text style={styles.helperText}>The super admin has full visibility across order volume, pending work, invoicing flow, revenue, and customer satisfaction.</Text>
        </Panel>
      </>
    );
  };

  return (
    <RoleShell
      roleLabel="Super Admin"
      welcomeTitle="Owner and oversight dashboard"
      subtitle="Control staff accounts, inspect reports, review ratings, and monitor the full Diplomats operation."
      userName={user?.name || 'Owner'}
      sections={sections}
      selectedKey={selectedKey}
      onSelect={setSelectedKey}
      onSignOut={signOut}
    >
      {renderContent()}
    </RoleShell>
  );
}

const styles = StyleSheet.create({
  statsRow: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  statCard: { flex: 1, minWidth: 180, borderRadius: 24, backgroundColor: '#eef7ff', padding: 18 },
  statLabel: { color: '#647b95', fontSize: 13 },
  statValue: { color: '#133454', fontSize: 30, fontWeight: '800', marginTop: 10 },
  panel: { marginTop: 18, borderRadius: 24, backgroundColor: '#fff', padding: 20 },
  panelTitle: { color: '#14324e', fontSize: 22, fontWeight: '800' },
  panelSubtitle: { color: '#627891', marginTop: 8, marginBottom: 16, lineHeight: 21 },
  helperText: { color: '#516981', lineHeight: 22 },
  inputLabel: { color: '#173454', fontWeight: '700', marginBottom: 8, marginTop: 10 },
  input: { borderRadius: 16, backgroundColor: '#f3f8fd', paddingHorizontal: 14, paddingVertical: 14, color: '#16314c' },
  primaryButton: { marginTop: 18, borderRadius: 18, paddingVertical: 16, alignItems: 'center', backgroundColor: '#0d6dff' },
  primaryButtonText: { color: '#fff', fontWeight: '800' },
  adminCard: { borderRadius: 18, backgroundColor: '#f6fbff', padding: 16, marginTop: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  adminName: { color: '#14324e', fontWeight: '800', fontSize: 16 },
  adminMeta: { color: '#5d738c', marginTop: 6 },
  deleteButton: { borderRadius: 999, backgroundColor: '#ffdada', paddingHorizontal: 14, paddingVertical: 10 },
  deleteButtonText: { color: '#8d2b2b', fontWeight: '800' },
  ratingCard: { borderRadius: 18, backgroundColor: '#fff8ec', padding: 16, marginTop: 12 },
  ratingStars: { color: '#d78e1f', fontSize: 18, letterSpacing: 2 },
  ratingComment: { color: '#4f657d', marginTop: 10, lineHeight: 21 },
});