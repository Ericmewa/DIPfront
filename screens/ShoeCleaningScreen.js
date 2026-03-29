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

const shoeTypes = [
  { id: 'sneakers', name: 'Sneakers/Athletic', icon: '👟', description: 'Canvas, mesh, and everyday trainers.' },
  { id: 'leather-dress', name: 'Leather Dress Shoes', icon: '👞', description: 'Formal leather and office shoes.' },
  { id: 'canvas', name: 'Canvas Shoes', icon: '🥿', description: 'Fabric shoes and casual slip-ons.' },
  { id: 'boots-ankle', name: 'Ankle Boots', icon: '🥾', description: 'Short boots and structured ankle pairs.' },
  { id: 'boots-knee', name: 'Tall Boots', icon: '👢', description: 'Long boots needing extra interior care.' },
  { id: 'sandals', name: 'Sandals/Slides', icon: '🩴', description: 'Open footwear and light refresh jobs.' },
];

const cleaningLevels = [
  { id: 'quick', name: 'Quick Refresh', description: 'Surface clean and deodorize.' },
  { id: 'standard', name: 'Standard Deep Clean', description: 'Deep clean with stain attention.' },
  { id: 'premium', name: 'Premium Restore', description: 'Detailed restoration for delicate or heavily worn pairs.' },
];

const addOns = [
  { id: 'waterproofing', name: 'Waterproofing Treatment', icon: '💧' },
  { id: 'color-restore', name: 'Color Restoration', icon: '🎨' },
  { id: 'scuff-removal', name: 'Scuff Mark Removal', icon: '✨' },
  { id: 'lace-replacement', name: 'Lace Replacement', icon: '🪢' },
  { id: 'insole-refresh', name: 'Insole Refresh', icon: '👣' },
];

export default function ShoeCleaningScreen() {
  const navigation = useNavigation();
  const [shoeEntries, setShoeEntries] = useState([]);
  const [cleaningLevel, setCleaningLevel] = useState('standard');
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCareGuide, setShowCareGuide] = useState(false);
  const [previousOrder, setPreviousOrder] = useState(null);

  const addShoeEntry = (shoeType) => {
    const newEntry = {
      id: Date.now().toString(),
      type: shoeType.id,
      quantity: 1,
      material: 'standard',
      condition: 'good',
      notes: '',
    };

    setShoeEntries((current) => [...current, newEntry]);
  };

  const updateShoeEntry = (entryId, updates) => {
    setShoeEntries((current) => current.map((entry) => (entry.id === entryId ? { ...entry, ...updates } : entry)));
  };

  const removeShoeEntry = (entryId) => {
    setShoeEntries((current) => current.filter((entry) => entry.id !== entryId));
  };

  const toggleAddOn = (addOnId) => {
    setSelectedAddOns((current) => (
      current.includes(addOnId)
        ? current.filter((value) => value !== addOnId)
        : [...current, addOnId]
    ));
  };

  const totalPairs = shoeEntries.reduce((sum, entry) => sum + entry.quantity, 0);

  const validateOrder = () => {
    if (shoeEntries.length === 0) {
      Alert.alert('Error', 'Add at least one shoe type to continue.');
      return false;
    }

    if (specialInstructions.length > 400) {
      Alert.alert('Error', 'Special instructions must be under 400 characters.');
      return false;
    }

    return true;
  };

  const buildOrderData = () => ({
    serviceType: 'shoe-cleaning',
    shoeEntries,
    cleaningLevel,
    selectedAddOns,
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
      Alert.alert('Added to Cart', 'Your shoe cleaning request was saved without a preset price.');
    }, 700);
  };

  const handleRepeatOrder = () => {
    if (!previousOrder) return;

    setShoeEntries(previousOrder.shoeEntries);
    setCleaningLevel(previousOrder.cleaningLevel);
    setSelectedAddOns(previousOrder.selectedAddOns);
    setSpecialInstructions(previousOrder.specialInstructions);
  };

  const handleReset = () => {
    setShoeEntries([]);
    setCleaningLevel('standard');
    setSelectedAddOns([]);
    setSpecialInstructions('');
  };

  useEffect(() => {
    setPreviousOrder({
      shoeEntries: [
        {
          id: 'previous-1',
          type: 'sneakers',
          quantity: 2,
          material: 'mesh',
          condition: 'worn',
          notes: 'Focus on midsoles and odor removal.',
        },
      ],
      cleaningLevel: 'premium',
      selectedAddOns: ['waterproofing'],
      specialInstructions: 'Please protect the logo print and avoid harsh bleach on the uppers.',
    });
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Ionicons name="arrow-back" size={24} color="#2D3436" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Shoe Cleaning</Text>
        <TouchableOpacity style={styles.headerBtn}>
          <MaterialIcons name="shopping-cart" size={24} color="#2D3436" />
        </TouchableOpacity>
      </View>

      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>Restore Every Step</Text>
        <Text style={styles.heroText}>Pick the shoe types, care depth, and finishing extras you need. Diplomats Drycleaners confirms the final invoice after inspecting the pair condition.</Text>
        <View style={styles.heroBadge}>
          <FontAwesome name="shield" size={16} color="#8B5E1A" />
          <Text style={styles.heroBadgeText}>Assessment-first pricing</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Cleaning Level</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {cleaningLevels.map((level) => (
            <TouchableOpacity
              key={level.id}
              style={[styles.choiceCard, cleaningLevel === level.id && styles.choiceCardSelected]}
              onPress={() => setCleaningLevel(level.id)}
              disabled={loading}
            >
              <Text style={styles.choiceTitle}>{level.name}</Text>
              <Text style={styles.choiceDescription}>{level.description}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Add Shoe Types</Text>
        <View style={styles.typeGrid}>
          {shoeTypes.map((shoeType) => (
            <TouchableOpacity key={shoeType.id} style={styles.typeCard} onPress={() => addShoeEntry(shoeType)} disabled={loading}>
              <Text style={styles.typeIcon}>{shoeType.icon}</Text>
              <Text style={styles.typeName}>{shoeType.name}</Text>
              <Text style={styles.typeDescription}>{shoeType.description}</Text>
              <Text style={styles.typeAction}>Add</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Order Details</Text>
        {shoeEntries.length === 0 ? (
          <Text style={styles.emptyState}>No shoe types added yet.</Text>
        ) : (
          shoeEntries.map((entry) => (
            <View key={entry.id} style={styles.entryCard}>
              <View style={styles.entryHeader}>
                <Text style={styles.entryTitle}>{shoeTypes.find((type) => type.id === entry.type)?.name || 'Shoe Entry'}</Text>
                <TouchableOpacity onPress={() => removeShoeEntry(entry.id)} disabled={loading}>
                  <Ionicons name="trash-outline" size={20} color="#B23A48" />
                </TouchableOpacity>
              </View>

              <View style={styles.quantityRow}>
                <TouchableOpacity style={styles.quantityBtn} onPress={() => updateShoeEntry(entry.id, { quantity: Math.max(1, entry.quantity - 1) })} disabled={loading}>
                  <Ionicons name="remove" size={18} color="#8B5E1A" />
                </TouchableOpacity>
                <Text style={styles.quantityValue}>{entry.quantity} pair(s)</Text>
                <TouchableOpacity style={styles.quantityBtn} onPress={() => updateShoeEntry(entry.id, { quantity: entry.quantity + 1 })} disabled={loading}>
                  <Ionicons name="add" size={18} color="#8B5E1A" />
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.entryInput}
                value={entry.material}
                onChangeText={(value) => updateShoeEntry(entry.id, { material: value })}
                placeholder="Material, e.g. suede, leather, mesh"
                editable={!loading}
              />
              <TextInput
                style={styles.entryInput}
                value={entry.condition}
                onChangeText={(value) => updateShoeEntry(entry.id, { condition: value })}
                placeholder="Condition, e.g. worn, stained, delicate"
                editable={!loading}
              />
              <TextInput
                style={[styles.entryInput, styles.notesInput]}
                value={entry.notes}
                onChangeText={(value) => updateShoeEntry(entry.id, { notes: value })}
                placeholder="Pair-specific notes"
                editable={!loading}
                multiline
              />
            </View>
          ))
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Finishing Add-Ons</Text>
        <View style={styles.addOnGrid}>
          {addOns.map((addOn) => {
            const selected = selectedAddOns.includes(addOn.id);
            return (
              <TouchableOpacity
                key={addOn.id}
                style={[styles.addOnCard, selected && styles.addOnCardSelected]}
                onPress={() => toggleAddOn(addOn.id)}
                disabled={loading}
              >
                <Text style={styles.addOnIcon}>{addOn.icon}</Text>
                <Text style={styles.addOnName}>{addOn.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Special Instructions</Text>
        <TextInput
          style={styles.instructionsInput}
          multiline
          value={specialInstructions}
          onChangeText={setSpecialInstructions}
          placeholder="Mention color bleed concerns, sole care, odor treatment, or event deadlines."
          editable={!loading}
          maxLength={400}
        />
        <Text style={styles.helperText}>{specialInstructions.length}/400 characters</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Assessment Workflow</Text>
        <Text style={styles.workflowText}>The app records the shoe care request only. Final pricing is confirmed after intake review, material inspection, and pair condition assessment.</Text>
        <Text style={styles.workflowMeta}>Pairs logged: {totalPairs}</Text>
      </View>

      <View style={styles.card}>
        <TouchableOpacity style={styles.tipHeader} onPress={() => setShowCareGuide((current) => !current)}>
          <Text style={styles.sectionTitle}>Care Guide</Text>
          <Ionicons name={showCareGuide ? 'chevron-up' : 'chevron-down'} size={20} color="#8B5E1A" />
        </TouchableOpacity>
        {showCareGuide && (
          <View>
            <Text style={styles.tipItem}>List delicate materials clearly so the team can choose the right treatment.</Text>
            <Text style={styles.tipItem}>If a pair has color transfer or sole separation, mention it before pickup.</Text>
            <Text style={styles.tipItem}>Use pair-specific notes when two entries need different outcomes.</Text>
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
    backgroundColor: '#F6F0E6',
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
    backgroundColor: '#F4E3C5',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#603813',
    marginBottom: 8,
  },
  heroText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#7A5730',
    marginBottom: 12,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroBadgeText: {
    marginLeft: 8,
    color: '#8B5E1A',
    fontWeight: '700',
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
    marginBottom: 12,
  },
  choiceCard: {
    width: 200,
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#FAF5EE',
    borderWidth: 1,
    borderColor: '#EADFD1',
    marginRight: 12,
  },
  choiceCardSelected: {
    borderColor: '#8B5E1A',
    backgroundColor: '#F9EEDC',
  },
  choiceTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#603813',
    marginBottom: 6,
  },
  choiceDescription: {
    color: '#75573A',
    lineHeight: 18,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  typeCard: {
    width: '48%',
    backgroundColor: '#FCF8F2',
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
  },
  typeIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  typeName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2D3436',
    marginBottom: 6,
  },
  typeDescription: {
    color: '#6C6A68',
    lineHeight: 18,
    minHeight: 54,
  },
  typeAction: {
    marginTop: 10,
    color: '#8B5E1A',
    fontWeight: '700',
  },
  emptyState: {
    color: '#7C7A77',
  },
  entryCard: {
    borderRadius: 18,
    backgroundColor: '#FBF7F0',
    padding: 14,
    marginBottom: 12,
  },
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  entryTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2D3436',
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  quantityBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F2E6D4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#603813',
  },
  entryInput: {
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    padding: 12,
    color: '#2D3436',
    marginBottom: 10,
  },
  notesInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  addOnGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  addOnCard: {
    width: '48%',
    backgroundColor: '#FBF7F0',
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EFE3D5',
  },
  addOnCardSelected: {
    borderColor: '#8B5E1A',
    backgroundColor: '#F9EEDC',
  },
  addOnIcon: {
    fontSize: 22,
    marginBottom: 8,
  },
  addOnName: {
    fontWeight: '700',
    color: '#603813',
  },
  instructionsInput: {
    minHeight: 120,
    borderRadius: 16,
    backgroundColor: '#FBF7F0',
    padding: 14,
    textAlignVertical: 'top',
    color: '#2D3436',
  },
  helperText: {
    marginTop: 10,
    color: '#7C7A77',
    textAlign: 'right',
  },
  workflowText: {
    color: '#5E5952',
    lineHeight: 21,
    marginBottom: 10,
  },
  workflowMeta: {
    color: '#8B5E1A',
    fontWeight: '700',
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tipItem: {
    color: '#5E5952',
    lineHeight: 20,
    marginTop: 8,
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
    borderColor: '#D9D0C4',
    marginRight: 6,
  },
  secondaryButtonText: {
    color: '#2D3436',
    fontWeight: '700',
  },
  primaryButton: {
    flex: 1,
    backgroundColor: '#8B5E1A',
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
    color: '#6E685E',
    fontWeight: '600',
  },
});
