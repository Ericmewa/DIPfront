import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Switch,
  Modal,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons, MaterialIcons, FontAwesome } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const LIMITS = {
  minimumWeight: 5,
  maximumWeight: 50,
};

const detergentOptions = [
  { id: 'regular', name: 'Regular' },
  { id: 'hypoallergenic', name: 'Hypoallergenic' },
  { id: 'fragrance-free', name: 'Fragrance-Free' },
  { id: 'eco-friendly', name: 'Eco-Friendly' },
];

const laundryTypes = [
  { id: 'mixed', name: 'Mixed' },
  { id: 'whites', name: 'Lights/Whites' },
  { id: 'darks', name: 'Darks' },
  { id: 'colors', name: 'Colors' },
  { id: 'delicates', name: 'Delicates' },
];

const waterTemps = ['Cold', 'Warm', 'Hot'];
const dryerOptions = ['Regular Dry', 'Low Heat', 'Air Dry'];
const foldStyles = [
  { id: 'standard', name: 'Standard Fold' },
  { id: 'military', name: 'Military Fold' },
  { id: 'hung', name: 'Hang Items' },
];
const recurringFrequencies = ['Weekly', 'Bi-Weekly'];

export default function WashFoldScreen() {
  const navigation = useNavigation();
  const [weight, setWeight] = useState(10);
  const [sortType, setSortType] = useState('mixed');
  const [detergent, setDetergent] = useState('regular');
  const [fabricSoftener, setFabricSoftener] = useState(false);
  const [waterTemp, setWaterTemp] = useState('Warm');
  const [dryerPreference, setDryerPreference] = useState('Regular Dry');
  const [stainTreatment, setStainTreatment] = useState(false);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [foldStyle, setFoldStyle] = useState('standard');
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringFrequency, setRecurringFrequency] = useState('Weekly');
  const [recurringDay, setRecurringDay] = useState('Monday');
  const [loading, setLoading] = useState(false);
  const [showDetergentInfo, setShowDetergentInfo] = useState(false);
  const [showFoldInfo, setShowFoldInfo] = useState(false);
  const [error, setError] = useState('');
  const [previousOrder, setPreviousOrder] = useState(null);

  const getBagCount = () => {
    if (weight <= 10) return '1 bag';
    if (weight <= 20) return '2 bags';
    if (weight <= 30) return '3 bags';
    if (weight <= 40) return '4 bags';
    return '5 bags';
  };

  const getWeightCategory = () => {
    if (weight < 10) return 'Small';
    if (weight < 20) return 'Medium';
    if (weight < 30) return 'Large';
    return 'Extra Large';
  };

  const getEcoImpact = () => ({
    waterSaved: weight * 2,
    energySaved: weight * 0.2,
  });

  const validateOrder = () => {
    if (weight < LIMITS.minimumWeight) {
      setError(`Minimum weight is ${LIMITS.minimumWeight} lbs.`);
      return false;
    }
    if (weight > LIMITS.maximumWeight) {
      setError(`Maximum weight is ${LIMITS.maximumWeight} lbs.`);
      return false;
    }
    if (specialInstructions.length > 500) {
      setError('Special instructions max 500 characters.');
      return false;
    }
    setError('');
    return true;
  };

  const handleWeightChange = (increment) => {
    let newWeight = weight + increment;
    if (newWeight < LIMITS.minimumWeight) newWeight = LIMITS.minimumWeight;
    if (newWeight > LIMITS.maximumWeight) newWeight = LIMITS.maximumWeight;
    setWeight(newWeight);
  };

  const handleWeightManualInput = (text) => {
    let num = parseInt(text, 10);
    if (Number.isNaN(num)) return;
    if (num < LIMITS.minimumWeight) num = LIMITS.minimumWeight;
    if (num > LIMITS.maximumWeight) num = LIMITS.maximumWeight;
    setWeight(num);
  };

  const handleSchedulePickup = () => {
    if (!validateOrder()) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      navigation.navigate('PickupSchedule', {
        orderData: {
          serviceType: 'wash-fold',
          weight,
          options: {
            sortType,
            detergent,
            fabricSoftener,
            waterTemp,
            dryerPreference,
            stainTreatment,
            foldStyle,
          },
          specialInstructions,
          isRecurring,
          recurringFrequency,
          recurringDay,
          total: 0,
        },
      });
    }, 1200);
  };

  const handleAddToCart = () => {
    if (!validateOrder()) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      Alert.alert('Added to Cart', 'Your Wash & Fold request has been added without a preset price.');
    }, 800);
  };

  const handleRepeatOrder = () => {
    if (!previousOrder) return;
    setWeight(previousOrder.weight);
    setSortType(previousOrder.sortType);
    setDetergent(previousOrder.detergent);
    setFabricSoftener(previousOrder.fabricSoftener);
    setWaterTemp(previousOrder.waterTemp);
    setDryerPreference(previousOrder.dryerPreference);
    setStainTreatment(previousOrder.stainTreatment);
    setSpecialInstructions(previousOrder.specialInstructions);
    setFoldStyle(previousOrder.foldStyle);
    setIsRecurring(previousOrder.isRecurring);
    setRecurringFrequency(previousOrder.recurringFrequency);
    setRecurringDay(previousOrder.recurringDay);
  };

  const handleReset = () => {
    setWeight(10);
    setSortType('mixed');
    setDetergent('regular');
    setFabricSoftener(false);
    setWaterTemp('Warm');
    setDryerPreference('Regular Dry');
    setStainTreatment(false);
    setSpecialInstructions('');
    setFoldStyle('standard');
    setIsRecurring(false);
    setRecurringFrequency('Weekly');
    setRecurringDay('Monday');
    setError('');
  };

  useEffect(() => {
    setPreviousOrder({
      weight: 15,
      sortType: 'mixed',
      detergent: 'eco-friendly',
      fabricSoftener: true,
      waterTemp: 'Warm',
      dryerPreference: 'Low Heat',
      stainTreatment: true,
      specialInstructions: 'Please use eco detergent.',
      foldStyle: 'military',
      isRecurring: false,
      recurringFrequency: 'Weekly',
      recurringDay: 'Monday',
    });
  }, []);

  const ecoImpact = getEcoImpact();

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Wash & Fold</Text>
        <TouchableOpacity style={styles.headerBtn}>
          <MaterialIcons name="shopping-cart" size={24} color="#333" />
          <View style={styles.cartBadge}><Text style={styles.cartBadgeText}>1</Text></View>
        </TouchableOpacity>
      </View>

      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>Fresh & Folded</Text>
        <Text style={styles.heroDesc}>We wash, dry, and fold. The final charge is assessed at the shop and sent later by email.</Text>
        <View style={styles.ecoBadge}>
          <FontAwesome name="leaf" size={16} color="#4CAF50" />
          <Text style={styles.ecoBadgeText}>Eco-Friendly Detergent Available</Text>
        </View>
      </View>

      {/* Weight Selector Card */}
      <View style={styles.card}>
        <Text style={styles.sectionLabel}>How much laundry?</Text>
        <View style={styles.weightRow}>
          <TouchableOpacity style={styles.weightBtn} onPress={() => handleWeightChange(-1)} disabled={loading || weight <= LIMITS.minimumWeight}>
            <Ionicons name="remove-circle" size={32} color={weight <= LIMITS.minimumWeight ? '#ccc' : '#4CAF50'} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.weightDisplay} onPress={() => {}}>
            <TextInput
              style={styles.weightInput}
              value={weight.toString()}
              keyboardType="numeric"
              editable={!loading}
              onChangeText={handleWeightManualInput}
            />
            <Text style={styles.weightUnit}>lbs</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.weightBtn} onPress={() => handleWeightChange(1)} disabled={loading || weight >= LIMITS.maximumWeight}>
            <Ionicons name="add-circle" size={32} color={weight >= LIMITS.maximumWeight ? '#ccc' : '#4CAF50'} />
          </TouchableOpacity>
        </View>
        <Text style={styles.weightNotice}>Minimum {LIMITS.minimumWeight} lbs • Max {LIMITS.maximumWeight} lbs</Text>
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${(weight / LIMITS.maximumWeight) * 100}%` }]} />
        </View>
        <Text style={styles.weightCategory}>{getWeightCategory()} Load • {getBagCount()} <Text style={styles.bagEst}>({weight} lbs)</Text></Text>
        <Text style={styles.weightGuide}>5 lbs = 5-7 shirts • 10 lbs = 10-15 items • 20 lbs = Family of 4</Text>
      </View>

      {/* Laundry Sorting Section */}
      <View style={styles.card}>
        <Text style={styles.sectionLabel}>How should we sort?</Text>
        <View style={styles.chipRow}>
          {laundryTypes.map(type => (
            <TouchableOpacity
              key={type.id}
              style={[styles.chip, sortType === type.id && styles.chipSelected]}
              onPress={() => setSortType(type.id)}
              disabled={loading}
            >
              <Text style={styles.chipText}>{type.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.helpText}>We'll sort similar items together</Text>
      </View>

      {/* Detergent Selection */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.sectionLabel}>Detergent Preference</Text>
          <TouchableOpacity onPress={() => setShowDetergentInfo(true)}>
            <Ionicons name="information-circle" size={20} color="#4CAF50" />
          </TouchableOpacity>
        </View>
        <View style={styles.chipRow}>
          {detergentOptions.map(opt => (
            <TouchableOpacity
              key={opt.id}
              style={[styles.chip, detergent === opt.id && styles.chipSelected]}
              onPress={() => setDetergent(opt.id)}
              disabled={loading}
            >
              <Text style={styles.chipText}>{opt.name}</Text>
              {opt.id === 'eco-friendly' && <FontAwesome name="leaf" size={14} color="#4CAF50" style={{ marginLeft: 4 }} />}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Additional Options Card */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.sectionLabel}>Additional Options</Text>
        </View>
        <View style={styles.optionsRow}>
          <Text style={styles.optionLabel}>Fabric Softener</Text>
          <Switch value={fabricSoftener} onValueChange={setFabricSoftener} disabled={loading} thumbColor={fabricSoftener ? '#4CAF50' : '#ccc'} />
        </View>
        <View style={styles.optionsRow}>
          <Text style={styles.optionLabel}>Water Temp</Text>
          <View style={styles.segmentRow}>
            {waterTemps.map(temp => (
              <TouchableOpacity
                key={temp}
                style={[styles.segment, waterTemp === temp && styles.segmentSelected]}
                onPress={() => setWaterTemp(temp)}
                disabled={loading}
              >
                <Text style={styles.segmentText}>{temp}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={styles.optionsRow}>
          <Text style={styles.optionLabel}>Dryer</Text>
          <View style={styles.segmentRow}>
            {dryerOptions.map(opt => (
              <TouchableOpacity
                key={opt}
                style={[styles.segment, dryerPreference === opt && styles.segmentSelected]}
                onPress={() => setDryerPreference(opt)}
                disabled={loading}
              >
                <Text style={styles.segmentText}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={styles.optionsRow}>
          <Text style={styles.optionLabel}>Stain Pretreatment</Text>
          <TouchableOpacity style={styles.checkboxRow} onPress={() => setStainTreatment(!stainTreatment)} disabled={loading}>
            <Ionicons name={stainTreatment ? 'checkbox' : 'square-outline'} size={24} color={stainTreatment ? '#4CAF50' : '#ccc'} />
            <Text style={styles.stainFee}>Requested for assessment</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Special Requests */}
      <View style={styles.card}>
        <Text style={styles.sectionLabel}>Special Instructions</Text>
        <TextInput
          style={styles.specialInput}
          placeholder="Any specific instructions? Delicate items, allergies, etc."
          value={specialInstructions}
          onChangeText={setSpecialInstructions}
          editable={!loading}
          maxLength={500}
        />
        <Text style={styles.charCount}>{specialInstructions.length}/500</Text>
      </View>

      {/* Fold Style */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.sectionLabel}>Fold Style</Text>
          <TouchableOpacity onPress={() => setShowFoldInfo(true)}>
            <Ionicons name="information-circle" size={20} color="#4CAF50" />
          </TouchableOpacity>
        </View>
        <View style={styles.chipRow}>
          {foldStyles.map(opt => (
            <TouchableOpacity
              key={opt.id}
              style={[styles.chip, foldStyle === opt.id && styles.chipSelected]}
              onPress={() => setFoldStyle(opt.id)}
              disabled={loading}
            >
              <Text style={styles.chipText}>{opt.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Assessment Card */}
      <View style={styles.card}>
        <Text style={styles.sectionLabel}>Invoice Sent After Assessment</Text>
        <Text style={styles.priceNote}>Wash and fold charges are confirmed after the laundry is weighed and assessed at the shop.</Text>
        <Text style={styles.priceLock}>The final invoice is emailed to the customer with the confirmed amount and service timeline.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionLabel}>Assessment Workflow</Text>
        <Text style={styles.infoText}>Promotions and loyalty updates are applied after the order is reviewed and invoiced by the shop team.</Text>
      </View>

      {/* Eco Impact Calculator */}
      <View style={styles.card}>
        <Text style={styles.sectionLabel}>Eco Impact</Text>
        <View style={styles.ecoRow}>
          <FontAwesome name="tint" size={18} color="#4CAF50" />
          <Text style={styles.ecoImpact}>Water Saved: {ecoImpact.waterSaved} gal</Text>
        </View>
        <View style={styles.ecoRow}>
          <FontAwesome name="bolt" size={18} color="#4CAF50" />
          <Text style={styles.ecoImpact}>Energy Saved: {ecoImpact.energySaved.toFixed(1)} kWh</Text>
        </View>
      </View>

      {/* Recurring Order Section */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.sectionLabel}>Make it recurring?</Text>
          <Switch value={isRecurring} onValueChange={setIsRecurring} disabled={loading} thumbColor={isRecurring ? '#4CAF50' : '#ccc'} />
        </View>
        {isRecurring && (
          <View style={styles.recurringRow}>
            <Text style={styles.optionLabel}>Frequency</Text>
            <View style={styles.segmentRow}>
              {recurringFrequencies.map(freq => (
                <TouchableOpacity
                  key={freq}
                  style={[styles.segment, recurringFrequency === freq && styles.segmentSelected]}
                  onPress={() => setRecurringFrequency(freq)}
                  disabled={loading}
                >
                  <Text style={styles.segmentText}>{freq}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.optionLabel}>Day</Text>
            <TextInput
              style={styles.recurringDayInput}
              value={recurringDay}
              onChangeText={setRecurringDay}
              editable={!loading}
            />
          </View>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionRow}>
        <TouchableOpacity style={[styles.actionBtn, styles.secondaryBtn]} onPress={handleAddToCart} disabled={loading}>
          {loading ? <ActivityIndicator color="#4CAF50" /> : <Text style={styles.actionBtnText}>Add to Cart</Text>}
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, styles.primaryBtn]} onPress={handleSchedulePickup} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.actionBtnTextPrimary}>Schedule Pickup</Text>}
        </TouchableOpacity>
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {/* Related Services Section */}
      <View style={styles.relatedRow}>
        <TouchableOpacity style={styles.relatedBtn} onPress={() => navigation.navigate('IroningScreen')}>
          <MaterialIcons name="iron" size={20} color="#4CAF50" />
          <Text style={styles.relatedBtnText}>Ironing</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.relatedBtn} onPress={() => navigation.navigate('DryCleaningScreen')}>
          <FontAwesome name="tint" size={20} color="#4CAF50" />
          <Text style={styles.relatedBtnText}>Dry Cleaning</Text>
        </TouchableOpacity>
      </View>

      {/* Quick Repeat Previous Order */}
      <View style={styles.repeatRow}>
        <TouchableOpacity style={styles.repeatBtn} onPress={handleRepeatOrder} disabled={!previousOrder || loading}>
          <MaterialIcons name="history" size={20} color="#4CAF50" />
          <Text style={styles.repeatBtnText}>Repeat Previous Order</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.resetBtn} onPress={handleReset} disabled={loading}>
          <Ionicons name="refresh" size={20} color="#4CAF50" />
          <Text style={styles.resetBtnText}>Reset Form</Text>
        </TouchableOpacity>
      </View>

      {/* Detergent Info Modal */}
      <Modal visible={showDetergentInfo} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Detergent Options</Text>
            <Text style={styles.modalText}>• Regular: Standard detergent.
• Hypoallergenic: For sensitive skin.
• Fragrance-Free: No scent.
• Eco-Friendly: Plant-based with less environmental impact.</Text>
            <TouchableOpacity style={styles.modalClose} onPress={() => setShowDetergentInfo(false)}>
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Fold Info Modal */}
      <Modal visible={showFoldInfo} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Fold Styles</Text>
            <Text style={styles.modalText}>• Standard Fold: Neat, regular folding.
• Military Fold: Crisp, uniform folds.
• Hang Items: Shirts and blouses are returned on hangers where suitable.</Text>
            <TouchableOpacity style={styles.modalClose} onPress={() => setShowFoldInfo(false)}>
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F7',
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerBtn: {
    padding: 8,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  cartBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  cartBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  heroCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  heroDesc: {
    fontSize: 15,
    color: '#555',
    marginBottom: 8,
  },
  heroPrice: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
  },
  ecoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 4,
  },
  ecoBadgeText: {
    color: '#4CAF50',
    fontSize: 13,
    marginLeft: 6,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  weightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  weightBtn: {
    padding: 8,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  weightDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
    backgroundColor: '#F1F8E9',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  weightInput: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    width: 60,
    textAlign: 'center',
    backgroundColor: 'transparent',
  },
  weightUnit: {
    fontSize: 18,
    color: '#555',
    marginLeft: 4,
  },
  weightNotice: {
    fontSize: 13,
    color: '#888',
    marginBottom: 4,
    textAlign: 'center',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    marginVertical: 6,
    width: '100%',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  weightCategory: {
    fontSize: 14,
    color: '#333',
    marginTop: 4,
    textAlign: 'center',
  },
  bagEst: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  weightGuide: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
    textAlign: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  chip: {
    backgroundColor: '#F1F8E9',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  chipSelected: {
    backgroundColor: '#4CAF50',
    borderColor: '#388E3C',
  },
  chipText: {
    color: '#333',
    fontSize: 14,
    fontWeight: 'bold',
  },
  upcharge: {
    color: '#4CAF50',
    fontSize: 12,
    marginLeft: 4,
  },
  helpText: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  optionLabel: {
    fontSize: 14,
    color: '#333',
    fontWeight: 'bold',
  },
  segmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  segment: {
    backgroundColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  segmentSelected: {
    backgroundColor: '#4CAF50',
  },
  segmentText: {
    color: '#333',
    fontSize: 14,
    fontWeight: 'bold',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stainFee: {
    color: '#4CAF50',
    fontSize: 12,
    marginLeft: 6,
  },
  specialInput: {
    backgroundColor: '#F1F8E9',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: '#333',
    minHeight: 44,
    marginBottom: 4,
  },
  charCount: {
    fontSize: 12,
    color: '#888',
    textAlign: 'right',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  priceTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  priceNote: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  infoText: {
    fontSize: 13,
    color: '#555',
    lineHeight: 19,
  },
  priceLock: {
    fontSize: 12,
    color: '#4CAF50',
    marginTop: 2,
    fontWeight: 'bold',
  },
  promoToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  promoInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  promoInput: {
    flex: 1,
    backgroundColor: '#F1F8E9',
    borderRadius: 8,
    padding: 10,
    fontSize: 15,
    color: '#333',
    marginRight: 8,
  },
  promoBtn: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  promoBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  loyaltyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  loyaltyPoints: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
  },
  ecoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  ecoImpact: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
  },
  recurringRow: {
    marginTop: 8,
  },
  recurringDayInput: {
    backgroundColor: '#F1F8E9',
    borderRadius: 8,
    padding: 10,
    fontSize: 15,
    color: '#333',
    marginTop: 4,
    marginBottom: 8,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 16,
  },
  actionBtn: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 14,
    marginHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 120,
  },
  primaryBtn: {
    backgroundColor: '#4CAF50',
  },
  secondaryBtn: {
    backgroundColor: '#E0E0E0',
  },
  actionBtnText: {
    color: '#333',
    fontWeight: 'bold',
    fontSize: 16,
  },
  actionBtnTextPrimary: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  errorText: {
    color: '#D32F2F',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 8,
  },
  relatedRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 8,
  },
  relatedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginHorizontal: 8,
  },
  relatedBtnText: {
    color: '#4CAF50',
    fontWeight: 'bold',
    marginLeft: 6,
    fontSize: 15,
  },
  repeatRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 8,
  },
  repeatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginHorizontal: 8,
  },
  repeatBtnText: {
    color: '#333',
    fontWeight: 'bold',
    marginLeft: 6,
    fontSize: 15,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginHorizontal: 8,
  },
  resetBtnText: {
    color: '#4CAF50',
    fontWeight: 'bold',
    marginLeft: 6,
    fontSize: 15,
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    width: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  modalText: {
    fontSize: 15,
    color: '#555',
    marginBottom: 16,
  },
  modalClose: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignSelf: 'center',
  },
  modalCloseText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
});