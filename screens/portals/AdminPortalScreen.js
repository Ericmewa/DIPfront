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

export default function AdminPortalScreen() {
  const { token, user, signOut } = useAuth();
  const [selectedKey, setSelectedKey] = useState('overview');
  const [orders, setOrders] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [invoiceForm, setInvoiceForm] = useState({ orderId: '', amount: '', dueDate: '', reference: '' });

  const sections = useMemo(() => ([
    { key: 'overview', label: 'Dashboard', icon: 'speedometer-outline' },
    { key: 'orders', label: 'Orders', icon: 'file-tray-stacked-outline' },
    { key: 'invoices', label: 'Invoices', icon: 'mail-outline' },
    { key: 'delivery', label: 'Delivery', icon: 'bicycle-outline' },
  ]), []);

  async function loadPortalData() {
    const [ordersResponse, summaryResponse] = await Promise.all([
      authorizedApiFetch('/orders', token),
      authorizedApiFetch('/orders/reports/summary', token),
    ]);

    const ordersData = await ordersResponse.json();
    const summaryData = await summaryResponse.json();

    if (!ordersResponse.ok) {
      throw new Error(ordersData.error || 'Unable to load orders');
    }

    if (!summaryResponse.ok) {
      throw new Error(summaryData.error || 'Unable to load summary');
    }

    setOrders(ordersData.orders || []);
    setSummary(summaryData.summary || null);
  }

  useEffect(() => {
    loadPortalData()
      .catch((error) => Alert.alert('Admin dashboard', error.message))
      .finally(() => setLoading(false));
  }, [token]);

  async function updateOrderStatus(orderId, status) {
    try {
      const response = await authorizedApiFetch(`/orders/${orderId}/status`, token, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to update status');
      }

      await loadPortalData();
    } catch (error) {
      Alert.alert('Status update', error.message);
    }
  }

  async function sendInvoice() {
    if (!invoiceForm.orderId || !invoiceForm.amount || !invoiceForm.dueDate) {
      Alert.alert('Invoice details', 'Please select an order and provide amount plus due date.');
      return;
    }

    try {
      const response = await authorizedApiFetch(`/orders/${invoiceForm.orderId}/invoice`, token, {
        method: 'POST',
        body: JSON.stringify({
          amount: Number(invoiceForm.amount),
          dueDate: invoiceForm.dueDate,
          reference: invoiceForm.reference,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to send invoice');
      }

      setInvoiceForm({ orderId: '', amount: '', dueDate: '', reference: '' });
      await loadPortalData();
      Alert.alert('Invoice sent', 'Customer invoice has been emailed successfully.');
    } catch (error) {
      Alert.alert('Invoice', error.message);
    }
  }

  const renderContent = () => {
    if (loading) {
      return <ActivityIndicator size="large" color="#0d6dff" style={{ marginTop: 40 }} />;
    }

    if (selectedKey === 'orders') {
      return (
        <Panel title="Shop orders" subtitle="Update stage changes as items move from collection to processing and completion.">
          {orders.map((order) => (
            <View key={order._id} style={styles.orderCard}>
              <Text style={styles.orderNumber}>{order.orderNumber}</Text>
              <Text style={styles.orderMeta}>{order.customer?.name} · {order.serviceCategory}</Text>
              <Text style={styles.orderMeta}>Status: {order.status}</Text>
              <View style={styles.actionRow}>
                {['received', 'processing', 'ready', 'completed'].map((status) => (
                  <TouchableOpacity key={status} style={styles.actionChip} onPress={() => updateOrderStatus(order._id, status)}>
                    <Text style={styles.actionChipText}>{status}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}
        </Panel>
      );
    }

    if (selectedKey === 'invoices') {
      return (
        <Panel title="Invoice customers" subtitle="When the items reach the shop and you assess the charges, send the invoice from here.">
          <Text style={styles.inputLabel}>Choose order</Text>
          <View style={styles.choiceWrap}>
            {orders.slice(0, 6).map((order) => {
              const active = invoiceForm.orderId === order._id;
              return (
                <TouchableOpacity key={order._id} style={[styles.choiceChip, active && styles.choiceChipActive]} onPress={() => setInvoiceForm((current) => ({ ...current, orderId: order._id }))}>
                  <Text style={[styles.choiceChipText, active && styles.choiceChipTextActive]}>{order.orderNumber}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={styles.inputLabel}>Amount</Text>
          <TextInput value={invoiceForm.amount} onChangeText={(value) => setInvoiceForm((current) => ({ ...current, amount: value }))} keyboardType="numeric" placeholder="KES 1500" placeholderTextColor="#8292a8" style={styles.input} />
          <Text style={styles.inputLabel}>Due date</Text>
          <TextInput value={invoiceForm.dueDate} onChangeText={(value) => setInvoiceForm((current) => ({ ...current, dueDate: value }))} placeholder="2026-04-03 17:00" placeholderTextColor="#8292a8" style={styles.input} />
          <Text style={styles.inputLabel}>Reference</Text>
          <TextInput value={invoiceForm.reference} onChangeText={(value) => setInvoiceForm((current) => ({ ...current, reference: value }))} placeholder="Optional invoice reference" placeholderTextColor="#8292a8" style={styles.input} />
          <TouchableOpacity style={styles.primaryButton} onPress={sendInvoice}>
            <Text style={styles.primaryButtonText}>Send invoice email</Text>
          </TouchableOpacity>
        </Panel>
      );
    }

    if (selectedKey === 'delivery') {
      const readyOrders = orders.filter((order) => ['ready', 'out-for-delivery', 'completed'].includes(order.status));
      return (
        <Panel title="Delivery board" subtitle="This board helps attendants focus on items that are ready or moving out for delivery.">
          {readyOrders.map((order) => (
            <View key={order._id} style={styles.deliveryCard}>
              <Text style={styles.orderNumber}>{order.orderNumber}</Text>
              <Text style={styles.orderMeta}>{order.customer?.name}</Text>
              <Text style={styles.orderMeta}>{order.delivery?.address}</Text>
            </View>
          ))}
        </Panel>
      );
    }

    return (
      <>
        <View style={styles.statsRow}>
          <StatCard label="Pending orders" value={summary?.pendingOrders || 0} />
          <StatCard label="Invoiced" value={summary?.invoicedOrders || 0} />
          <StatCard label="Ready" value={summary?.readyOrders || 0} />
        </View>
        <Panel title="Admin operations dashboard" subtitle="This view is designed for laundromat staff handling incoming items, invoicing, and operational updates.">
          <Text style={styles.helperText}>Use the Orders tab to move garments through the workflow. Use the Invoices tab to email assessed charges to customers. When items are cleaned and packaged, mark them ready so the customer receives the ready email.</Text>
        </Panel>
      </>
    );
  };

  return (
    <RoleShell
      roleLabel="Admin"
      welcomeTitle="Shop operations dashboard"
      subtitle="Manage received items, invoice customers, and prepare completed orders for delivery."
      userName={user?.name || 'Admin'}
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
  orderCard: { borderRadius: 18, backgroundColor: '#f6fbff', padding: 16, marginTop: 12 },
  orderNumber: { color: '#14324e', fontWeight: '800', fontSize: 16 },
  orderMeta: { color: '#5d738c', marginTop: 6 },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  actionChip: { borderRadius: 999, backgroundColor: '#0d6dff', paddingHorizontal: 12, paddingVertical: 9 },
  actionChipText: { color: '#fff', fontWeight: '700', textTransform: 'capitalize' },
  inputLabel: { color: '#173454', fontWeight: '700', marginBottom: 8, marginTop: 10 },
  input: { borderRadius: 16, backgroundColor: '#f3f8fd', paddingHorizontal: 14, paddingVertical: 14, color: '#16314c' },
  choiceWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  choiceChip: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: '#ecf5ff' },
  choiceChipActive: { backgroundColor: '#0d6dff' },
  choiceChipText: { color: '#234f78', fontWeight: '700' },
  choiceChipTextActive: { color: '#fff' },
  primaryButton: { marginTop: 18, borderRadius: 18, paddingVertical: 16, alignItems: 'center', backgroundColor: '#0d6dff' },
  primaryButtonText: { color: '#fff', fontWeight: '800' },
  deliveryCard: { borderRadius: 18, padding: 16, marginTop: 12, backgroundColor: '#eef7ff' },
});