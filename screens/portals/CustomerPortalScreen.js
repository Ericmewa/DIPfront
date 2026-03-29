import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { authorizedApiFetch } from '../../config/api';
import { useAuth } from '../../context/AuthContext';
import RoleShell from '../../components/RoleShell';

const serviceOptions = [
  { value: 'dry-cleaning', label: 'Dry Cleaning' },
  { value: 'wash-fold', label: 'Wash & Fold' },
  { value: 'ironing', label: 'Ironing Services' },
  { value: 'shoe-cleaning', label: 'Shoe Cleaning' },
  { value: 'carpet-cleaning', label: 'Carpet Cleaning' },
  { value: 'deep-cleaning', label: 'Deep Cleaning' },
  { value: 'special-care', label: 'Special Care' },
  { value: 'alterations', label: 'Alterations' },
];

const initialForm = {
  serviceCategory: 'dry-cleaning',
  itemsSummary: '',
  pickupAddress: '',
  deliveryAddress: '',
  pickupDate: '',
  deliveryDate: '',
  total: '',
  specialInstructions: '',
};

function StatCard({ label, value, tone }) {
  return (
    <View style={[styles.statCard, tone === 'dark' && styles.statCardDark]}>
      <Text style={[styles.statLabel, tone === 'dark' && styles.statLabelDark]}>{label}</Text>
      <Text style={[styles.statValue, tone === 'dark' && styles.statValueDark]}>{value}</Text>
    </View>
  );
}

function Panel({ title, subtitle, children }) {
  return (
    <View style={styles.panel}>
      <Text style={styles.panelTitle}>{title}</Text>
      {subtitle ? <Text style={styles.panelSubtitle}>{subtitle}</Text> : null}
      {children}
    </View>
  );
}

export default function CustomerPortalScreen() {
  const { token, user, signOut } = useAuth();
  const [selectedKey, setSelectedKey] = useState('overview');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(initialForm);

  const sections = useMemo(() => ([
    { key: 'overview', label: 'Dashboard', icon: 'home-outline' },
    { key: 'services', label: 'Services', icon: 'sparkles-outline' },
    { key: 'new-order', label: 'New Order', icon: 'bag-add-outline' },
    { key: 'orders', label: 'My Orders', icon: 'cube-outline' },
    { key: 'support', label: 'Support', icon: 'call-outline' },
  ]), []);

  async function loadOrders() {
    const response = await authorizedApiFetch('/orders', token);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Unable to load orders');
    }

    setOrders(data.orders || []);
  }

  useEffect(() => {
    loadOrders()
      .catch((error) => Alert.alert('Orders', error.message))
      .finally(() => setLoading(false));
  }, [token]);

  async function handleCreateOrder() {
    if (!form.itemsSummary || !form.pickupAddress || !form.pickupDate || !form.deliveryDate || !form.total) {
      Alert.alert('Incomplete order', 'Please add the item list, addresses, dates, and estimated total.');
      return;
    }

    setSubmitting(true);
    try {
      const items = form.itemsSummary
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
        .map((item) => ({ name: item, quantity: 1, unitPrice: 0 }));

      const response = await authorizedApiFetch('/orders', token, {
        method: 'POST',
        body: JSON.stringify({
          serviceCategory: form.serviceCategory,
          items,
          pickupAddress: form.pickupAddress,
          deliveryAddress: form.deliveryAddress || form.pickupAddress,
          pickupDate: form.pickupDate,
          deliveryDate: form.deliveryDate,
          total: Number(form.total),
          specialInstructions: form.specialInstructions,
          contactPhone: user.phone,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to create order');
      }

      await loadOrders();
      setForm(initialForm);
      setSelectedKey('orders');
      Alert.alert('Order created', 'Your pickup request has been submitted to Diplomats Drycleaners.');
    } catch (error) {
      Alert.alert('Order failed', error.message);
    } finally {
      setSubmitting(false);
    }
  }

  const orderStats = {
    active: orders.filter((order) => !['completed', 'cancelled'].includes(order.status)).length,
    ready: orders.filter((order) => order.status === 'ready').length,
    unpaid: orders.filter((order) => order.paymentStatus !== 'paid').length,
  };

  const renderContent = () => {
    if (loading) {
      return <ActivityIndicator size="large" color="#0d6dff" style={styles.loader} />;
    }

    if (selectedKey === 'services') {
      return (
        <Panel title="Services on offer" subtitle="From garment care to deep home fabrics, these are the main service lanes available to customers.">
          <View style={styles.grid}>
            {serviceOptions.map((service) => (
              <View key={service.value} style={styles.serviceCard}>
                <Text style={styles.serviceCardTitle}>{service.label}</Text>
                <Text style={styles.serviceCardCopy}>Pickup, shop assessment, invoicing, treatment, and delivery updates are tracked in the app.</Text>
              </View>
            ))}
          </View>
        </Panel>
      );
    }

    if (selectedKey === 'new-order') {
      return (
        <Panel title="Request a pickup" subtitle="Create a new laundry order for collection at your location.">
          <Text style={styles.inputLabel}>Service category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {serviceOptions.map((option) => {
              const active = option.value === form.serviceCategory;
              return (
                <TouchableOpacity
                  key={option.value}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setForm((current) => ({ ...current, serviceCategory: option.value }))}
                >
                  <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>{option.label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <Text style={styles.inputLabel}>Items</Text>
          <TextInput
            value={form.itemsSummary}
            onChangeText={(value) => setForm((current) => ({ ...current, itemsSummary: value }))}
            placeholder="Example: 2 suits, 1 duvet, 4 shirts"
            placeholderTextColor="#8190a5"
            style={styles.input}
          />

          <Text style={styles.inputLabel}>Pickup address</Text>
          <TextInput value={form.pickupAddress} onChangeText={(value) => setForm((current) => ({ ...current, pickupAddress: value }))} placeholder="Estate, street, house or office" placeholderTextColor="#8190a5" style={styles.input} />

          <Text style={styles.inputLabel}>Delivery address</Text>
          <TextInput value={form.deliveryAddress} onChangeText={(value) => setForm((current) => ({ ...current, deliveryAddress: value }))} placeholder="Leave blank to use pickup address" placeholderTextColor="#8190a5" style={styles.input} />

          <View style={styles.twoColumnRow}>
            <View style={styles.column}>
              <Text style={styles.inputLabel}>Pickup date and time</Text>
              <TextInput value={form.pickupDate} onChangeText={(value) => setForm((current) => ({ ...current, pickupDate: value }))} placeholder="2026-04-01 10:00" placeholderTextColor="#8190a5" style={styles.input} />
            </View>
            <View style={styles.column}>
              <Text style={styles.inputLabel}>Delivery date and time</Text>
              <TextInput value={form.deliveryDate} onChangeText={(value) => setForm((current) => ({ ...current, deliveryDate: value }))} placeholder="2026-04-03 16:00" placeholderTextColor="#8190a5" style={styles.input} />
            </View>
          </View>

          <Text style={styles.inputLabel}>Estimated amount</Text>
          <TextInput value={form.total} onChangeText={(value) => setForm((current) => ({ ...current, total: value }))} placeholder="Amount in KES" placeholderTextColor="#8190a5" keyboardType="numeric" style={styles.input} />

          <Text style={styles.inputLabel}>Special instructions</Text>
          <TextInput value={form.specialInstructions} onChangeText={(value) => setForm((current) => ({ ...current, specialInstructions: value }))} placeholder="Fabric concerns, gate directions, timing notes" placeholderTextColor="#8190a5" multiline style={[styles.input, styles.multilineInput]} />

          <TouchableOpacity style={styles.primaryButton} onPress={handleCreateOrder} disabled={submitting}>
            <Text style={styles.primaryButtonText}>{submitting ? 'Submitting...' : 'Submit order request'}</Text>
          </TouchableOpacity>
        </Panel>
      );
    }

    if (selectedKey === 'orders') {
      return (
        <Panel title="My orders" subtitle="Track invoice status, processing updates, and readiness for pickup or delivery.">
          {orders.length === 0 ? <Text style={styles.emptyState}>No orders yet. Create your first pickup request from the New Order tab.</Text> : null}
          {orders.map((order) => (
            <View key={order._id} style={styles.orderCard}>
              <View style={styles.orderCardTop}>
                <View>
                  <Text style={styles.orderNumber}>{order.orderNumber}</Text>
                  <Text style={styles.orderService}>{order.serviceCategory}</Text>
                </View>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusBadgeText}>{order.status}</Text>
                </View>
              </View>
              <Text style={styles.orderCopy}>Pickup: {order.pickup?.address}</Text>
              <Text style={styles.orderCopy}>Delivery: {order.delivery?.address}</Text>
              <Text style={styles.orderCopy}>Invoice total: KES {order.pricing?.total || 0}</Text>
              <Text style={styles.orderCopy}>Payment: {order.paymentStatus}</Text>
            </View>
          ))}
        </Panel>
      );
    }

    if (selectedKey === 'support') {
      return (
        <Panel title="Support and communication" subtitle="The laundromat team can be reached directly for changes to pickup timing, fabrics, or delivery details.">
          <View style={styles.supportCard}>
            <Text style={styles.supportLabel}>Phone</Text>
            <Text style={styles.supportValue}>0758953075</Text>
            <Text style={styles.supportValue}>0720871726</Text>
          </View>
          <View style={styles.supportCard}>
            <Text style={styles.supportLabel}>Email</Text>
            <Text style={styles.supportValue}>diplomatsdrycleaners@gmail.com</Text>
          </View>
          <View style={styles.supportCard}>
            <Text style={styles.supportLabel}>How the service flow works</Text>
            <Text style={styles.supportCopy}>1. You place a service request.</Text>
            <Text style={styles.supportCopy}>2. An attendant collects the items from your location.</Text>
            <Text style={styles.supportCopy}>3. The shop assesses the load and emails the invoice.</Text>
            <Text style={styles.supportCopy}>4. Once cleaning is complete, you receive a ready-for-pickup or delivery email.</Text>
          </View>
        </Panel>
      );
    }

    return (
      <>
        <View style={styles.statsRow}>
          <StatCard label="Active orders" value={orderStats.active} tone="dark" />
          <StatCard label="Ready items" value={orderStats.ready} />
          <StatCard label="Pending payments" value={orderStats.unpaid} />
        </View>
        <Panel title="Customer dashboard" subtitle="Your landing page is focused on ordering, tracking, and staying informed through the full Diplomats service cycle.">
          <Text style={styles.featureTitle}>What you can do here</Text>
          <Text style={styles.featureCopy}>Browse the services offered, request pickup, follow status changes, view invoiced amounts, and contact the store directly when you need support.</Text>
        </Panel>
        <Panel title="Latest orders" subtitle="Most recent customer activity.">
          {orders.slice(0, 3).map((order) => (
            <View key={order._id} style={styles.timelineCard}>
              <Text style={styles.timelineHeading}>{order.orderNumber}</Text>
              <Text style={styles.timelineText}>{order.status}</Text>
            </View>
          ))}
        </Panel>
      </>
    );
  };

  return (
    <RoleShell
      roleLabel="Customer"
      welcomeTitle="Customer command center"
      subtitle="Book laundry services, follow invoices, and stay updated from pickup to completed delivery."
      userName={user?.name || 'Customer'}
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
  loader: {
    marginTop: 40,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 14,
    flexWrap: 'wrap',
  },
  statCard: {
    flex: 1,
    minWidth: 180,
    borderRadius: 24,
    backgroundColor: '#f4fbff',
    padding: 18,
  },
  statCardDark: {
    backgroundColor: '#0d6dff',
  },
  statLabel: {
    color: '#6a7f98',
    fontSize: 13,
  },
  statLabelDark: {
    color: '#d6e7ff',
  },
  statValue: {
    color: '#0b2844',
    fontSize: 32,
    fontWeight: '800',
    marginTop: 12,
  },
  statValueDark: {
    color: '#fff',
  },
  panel: {
    marginTop: 18,
    borderRadius: 24,
    backgroundColor: '#fff',
    padding: 20,
  },
  panelTitle: {
    color: '#132f4c',
    fontSize: 22,
    fontWeight: '800',
  },
  panelSubtitle: {
    color: '#627891',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
    marginBottom: 18,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  serviceCard: {
    width: '100%',
    maxWidth: 260,
    borderRadius: 20,
    padding: 16,
    backgroundColor: '#eef7ff',
  },
  serviceCardTitle: {
    color: '#123555',
    fontWeight: '800',
    fontSize: 16,
  },
  serviceCardCopy: {
    color: '#58718b',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 10,
  },
  inputLabel: {
    color: '#173454',
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 10,
  },
  input: {
    borderRadius: 16,
    backgroundColor: '#f3f8fd',
    paddingHorizontal: 14,
    paddingVertical: 14,
    color: '#16314c',
  },
  multilineInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  twoColumnRow: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  column: {
    flex: 1,
    minWidth: 220,
  },
  chipRow: {
    gap: 10,
    paddingBottom: 8,
  },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#ebf4ff',
  },
  chipActive: {
    backgroundColor: '#0d6dff',
  },
  chipLabel: {
    color: '#245078',
    fontWeight: '700',
  },
  chipLabelActive: {
    color: '#fff',
  },
  primaryButton: {
    marginTop: 20,
    backgroundColor: '#0d6dff',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 15,
  },
  orderCard: {
    borderRadius: 20,
    backgroundColor: '#f8fbff',
    padding: 16,
    marginTop: 12,
  },
  orderCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderNumber: {
    color: '#0d3357',
    fontSize: 16,
    fontWeight: '800',
  },
  orderService: {
    color: '#5d738c',
    marginTop: 4,
  },
  statusBadge: {
    borderRadius: 999,
    backgroundColor: '#fff1c9',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  statusBadgeText: {
    color: '#8d5a1d',
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  orderCopy: {
    color: '#567089',
    marginTop: 8,
  },
  supportCard: {
    borderRadius: 18,
    backgroundColor: '#eef6ff',
    padding: 16,
    marginTop: 10,
  },
  supportLabel: {
    color: '#173454',
    fontWeight: '800',
  },
  supportValue: {
    color: '#365876',
    fontSize: 15,
    marginTop: 6,
  },
  supportCopy: {
    color: '#365876',
    marginTop: 8,
    lineHeight: 21,
  },
  featureTitle: {
    color: '#173454',
    fontWeight: '800',
    fontSize: 16,
  },
  featureCopy: {
    color: '#546c86',
    marginTop: 10,
    lineHeight: 22,
  },
  timelineCard: {
    borderLeftWidth: 3,
    borderLeftColor: '#0d6dff',
    paddingLeft: 12,
    marginTop: 12,
  },
  timelineHeading: {
    color: '#16314c',
    fontWeight: '800',
  },
  timelineText: {
    color: '#5c738e',
    marginTop: 4,
  },
  emptyState: {
    color: '#5b748f',
  },
});