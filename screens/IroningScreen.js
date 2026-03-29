import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons, MaterialIcons, FontAwesome } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const ironingItems = [
  { id: 'dress-shirt', name: 'Dress Shirt', icon: '👔' },
  { id: 'pants', name: 'Pants/Trousers', icon: '👖' },
  { id: 'skirt', name: 'Skirt', icon: '👗' },
  { id: 'blouse', name: 'Blouse', icon: '👚' },
  { id: 'dress', name: 'Dress', icon: '👗' },
  { id: 'uniform', name: 'Uniform', icon: '🧥' },
  { id: 'table-linen', name: 'Table Linen', icon: '🍽️' },
  { id: 'bed-sheet', name: 'Bed Sheet', icon: '🛏️' },
];

const pressOptions = [
  { id: 'standard', name: 'Standard Press', description: 'Professional finish for everyday wear.' },
  { id: 'crisp', name: 'Extra Crisp', description: 'Sharper creases for formal garments.' },
  { id: 'light', name: 'Light Steam', description: 'Soft press for delicate fabrics.' },
];

const starchOptions = [
  { id: 'none', name: 'No Starch' },
  { id: 'light', name: 'Light Starch' },
  { id: 'heavy', name: 'Heavy Starch' },
];

export default function IroningScreen() {
  const navigation = useNavigation();
  const [quantities, setQuantities] = useState({
    'dress-shirt': 0,
    pants: 0,
    skirt: 0,
    blouse: 0,
    dress: 0,
    uniform: 0,
    'table-linen': 0,
    'bed-sheet': 0,
  });
  const [pressType, setPressType] = useState('standard');
  const [starchType, setStarchType] = useState('none');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [showTips, setShowTips] = useState(false);
  const [previousOrder, setPreviousOrder] = useState(null);

  const totalPieces = Object.values(quantities).reduce((sum, quantity) => sum + quantity, 0);

  const updateQuantity = (itemId, increment) => {
    setQuantities((current) => ({
      ...current,
      [itemId]: Math.max(0, (current[itemId] || 0) + increment),
    }));
  };

  const validateOrder = () => {
    if (totalPieces === 0) {
      Alert.alert('Error', 'Please select at least one item.');
      return false;
    }

    if (specialInstructions.length > 400) {
      Alert.alert('Error', 'Special instructions must be under 400 characters.');
      return false;
    }

    return true;
  };

  const buildOrderData = () => ({
    serviceType: 'ironing',
    quantities,
    pressType,
    starchType,
    specialInstructions,
    total: 0,
    pricingStatus: 'assessment-required',
  });

  const handleSchedulePickup = () => {
    if (!validateOrder()) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      navigation.navigate('PickupSchedule', { orderData: buildOrderData() });
    }, 900);
  };

  const handleAddToCart = () => {
    if (!validateOrder()) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      Alert.alert('Added to Cart', 'Your ironing request was saved without a preset price.');
    }, 700);
  };

  const handleRepeatOrder = () => {
    if (!previousOrder) return;

    setQuantities(previousOrder.quantities);
    setPressType(previousOrder.pressType);
    setStarchType(previousOrder.starchType);
    setSpecialInstructions(previousOrder.specialInstructions);
  };

  const handleReset = () => {
    setQuantities({
      'dress-shirt': 0,
      pants: 0,
      skirt: 0,
      blouse: 0,
      dress: 0,
      uniform: 0,
      'table-linen': 0,
      'bed-sheet': 0,
    });
    setPressType('standard');
    setStarchType('none');
    setSpecialInstructions('');
  };

  useEffect(() => {
    setPreviousOrder({
      quantities: {
        'dress-shirt': 3,
        pants: 2,
        skirt: 0,
        blouse: 1,
        dress: 0,
        uniform: 0,
        'table-linen': 0,
        'bed-sheet': 0,
      },
      pressType: 'crisp',
      starchType: 'light',
      specialInstructions: 'Keep collars sharp and avoid extra heat on delicate seams.',
    });
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Ionicons name="arrow-back" size={24} color="#2D3436" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ironing Service</Text>
        <TouchableOpacity style={styles.headerBtn}>
          <MaterialIcons name="shopping-cart" size={24} color="#2D3436" />
        </TouchableOpacity>
      </View>

      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>Pressed To Presentation Standard</Text>
        <Text style={styles.heroText}>Tell the team what needs pressing and how you want it finished. Final charges are reviewed after garment assessment and sent by email.</Text>
        <View style={styles.heroBadge}>
          <FontAwesome name="check-circle" size={16} color="#1B7F5A" />
          <Text style={styles.heroBadgeText}>No preset prices shown in-app</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Press Preference</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {pressOptions.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={[styles.choiceCard, pressType === option.id && styles.choiceCardSelected]}
              onPress={() => setPressType(option.id)}
              disabled={loading}
            >
              <Text style={styles.choiceTitle}>{option.name}</Text>
              <Text style={styles.choiceDescription}>{option.description}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Starch Preference</Text>
        <View style={styles.segmentRow}>
          {starchOptions.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={[styles.segment, starchType === option.id && styles.segmentSelected]}
              onPress={() => setStarchType(option.id)}
              disabled={loading}
            >
              <Text style={[styles.segmentText, starchType === option.id && styles.segmentTextSelected]}>{option.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Select Items</Text>
        <Text style={styles.sectionSubtitle}>Choose what needs ironing. The team will assess the final invoice after intake.</Text>
        <View style={styles.itemGrid}>
          {ironingItems.map((item) => (
            <View key={item.id} style={styles.itemCard}>
              <Text style={styles.itemIcon}>{item.icon}</Text>
              <Text style={styles.itemName}>{item.name}</Text>
              <View style={styles.quantityRow}>
                <TouchableOpacity style={styles.quantityBtn} onPress={() => updateQuantity(item.id, -1)} disabled={loading || quantities[item.id] === 0}>
                  <Ionicons name="remove" size={18} color="#1B7F5A" />
                </TouchableOpacity>
                <Text style={styles.quantityValue}>{quantities[item.id]}</Text>
                <TouchableOpacity style={styles.quantityBtn} onPress={() => updateQuantity(item.id, 1)} disabled={loading}>
                  <Ionicons name="add" size={18} color="#1B7F5A" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Special Instructions</Text>
        <TextInput
          style={styles.instructionsInput}
          multiline
          value={specialInstructions}
          onChangeText={setSpecialInstructions}
          placeholder="Note delicate seams, preferred hanger return, urgent events, or garment-specific handling."
          editable={!loading}
          maxLength={400}
        />
        <Text style={styles.helperText}>{specialInstructions.length}/400 characters</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Assessment Workflow</Text>
        <Text style={styles.workflowText}>Your request is logged without a fixed amount. Diplomats Drycleaners confirms pressing complexity, turnaround, and the final invoice after garment review.</Text>
        <Text style={styles.workflowMeta}>Pieces selected: {totalPieces}</Text>
      </View>

      <View style={styles.card}>
        <TouchableOpacity style={styles.tipHeader} onPress={() => setShowTips((current) => !current)}>
          <Text style={styles.sectionTitle}>Quick Tips</Text>
          <Ionicons name={showTips ? 'chevron-up' : 'chevron-down'} size={20} color="#1B7F5A" />
        </TouchableOpacity>
        {showTips && (
          <View style={styles.tipList}>
            <Text style={styles.tipItem}>Separate items with embellishments or heat-sensitive fabric.</Text>
            <Text style={styles.tipItem}>Mention event deadlines in the instructions field.</Text>
            <Text style={styles.tipItem}>Flag uniforms and formalwear if you need crease consistency across the set.</Text>
          </View>
        )}
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.secondaryButton} onPress={handleAddToCart} disabled={loading}>
          <Text style={styles.secondaryButtonText}>Add To Cart</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primaryButton} onPress={handleSchedulePickup} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Schedule Pickup</Text>}
        </TouchableOpacity>
      </View>

      <View style={styles.utilityRow}>
        <TouchableOpacity style={styles.utilityButton} onPress={handleRepeatOrder} disabled={!previousOrder || loading}>
          <Text style={styles.utilityButtonText}>Repeat Previous</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.utilityButton} onPress={handleReset} disabled={loading}>
          <Text style={styles.utilityButtonText}>Reset</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F1EA',
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D3436',
  },
  heroCard: {
    backgroundColor: '#E3EFE8',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#204133',
    marginBottom: 8,
  },
  heroText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#35594A',
    marginBottom: 12,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroBadgeText: {
    color: '#1B7F5A',
    fontWeight: '600',
    marginLeft: 8,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3436',
    marginBottom: 10,
  },
  sectionSubtitle: {
    color: '#667085',
    marginBottom: 14,
    lineHeight: 20,
  },
  choiceCard: {
    width: 180,
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#F6F8F5',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E6ECE6',
  },
  choiceCardSelected: {
    borderColor: '#1B7F5A',
    backgroundColor: '#EBF7F1',
  },
  choiceTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#204133',
    marginBottom: 6,
  },
  choiceDescription: {
    color: '#5A6B63',
    lineHeight: 18,
  },
  segmentRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  segment: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: '#F2F4F1',
    marginRight: 10,
    marginBottom: 10,
  },
  segmentSelected: {
    backgroundColor: '#1B7F5A',
  },
  segmentText: {
    color: '#3C4A45',
    fontWeight: '600',
  },
  segmentTextSelected: {
    color: '#FFFFFF',
  },
  itemGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  itemCard: {
    width: '48%',
    backgroundColor: '#F8F7F2',
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
  },
  itemIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 10,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quantityBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#E8F3ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#204133',
  },
  instructionsInput: {
    minHeight: 120,
    borderRadius: 16,
    backgroundColor: '#F8F7F2',
    padding: 14,
    textAlignVertical: 'top',
    color: '#2D3436',
  },
  helperText: {
    marginTop: 10,
    color: '#7C8782',
    textAlign: 'right',
  },
  workflowText: {
    color: '#4A5C55',
    lineHeight: 21,
    marginBottom: 10,
  },
  workflowMeta: {
    color: '#1B7F5A',
    fontWeight: '700',
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tipList: {
    marginTop: 8,
  },
  tipItem: {
    color: '#4A5C55',
    lineHeight: 20,
    marginBottom: 8,
  },
  actionsRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D9D3',
    marginRight: 6,
  },
  secondaryButtonText: {
    color: '#2D3436',
    fontWeight: '700',
  },
  primaryButton: {
    flex: 1,
    backgroundColor: '#1B7F5A',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    marginLeft: 6,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  utilityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  utilityButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  utilityButtonText: {
    color: '#5A6B63',
    fontWeight: '600',
  },
});
