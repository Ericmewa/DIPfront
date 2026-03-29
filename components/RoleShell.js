import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function RoleShell({
  roleLabel,
  welcomeTitle,
  subtitle,
  userName,
  sections,
  selectedKey,
  onSelect,
  onSignOut,
  children,
}) {
  const { width } = useWindowDimensions();
  const compact = width < 900;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[styles.container, compact && styles.containerCompact]}>
        <View style={[styles.sidebar, compact && styles.sidebarCompact]}>
          <View>
            <Text style={styles.brand}>DIPLOMATS</Text>
            <Text style={styles.brandSub}>Drycleaners & Laundry</Text>
            <View style={styles.rolePill}>
              <Text style={styles.rolePillText}>{roleLabel}</Text>
            </View>
          </View>

          <View style={styles.menuGroup}>
            {sections.map((section) => {
              const active = selectedKey === section.key;
              return (
                <TouchableOpacity
                  key={section.key}
                  style={[styles.menuItem, active && styles.menuItemActive]}
                  activeOpacity={0.85}
                  onPress={() => onSelect(section.key)}
                >
                  <Ionicons
                    name={section.icon}
                    size={18}
                    color={active ? '#083b67' : '#e7f2ff'}
                  />
                  <Text style={[styles.menuLabel, active && styles.menuLabelActive]}>{section.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity style={styles.signOutButton} onPress={onSignOut} activeOpacity={0.85}>
            <Ionicons name="log-out-outline" size={18} color="#fff" />
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.contentWrap}>
          <View style={styles.headerCard}>
            <View>
              <Text style={styles.welcomeEyebrow}>{roleLabel}</Text>
              <Text style={styles.welcomeTitle}>{welcomeTitle}</Text>
              <Text style={styles.welcomeSubtitle}>{subtitle}</Text>
            </View>
            <View style={styles.userBadge}>
              <Text style={styles.userBadgeLabel}>Signed in as</Text>
              <Text style={styles.userBadgeName}>{userName}</Text>
            </View>
          </View>

          <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
            {children}
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#dfeefc',
  },
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#dfeefc',
  },
  containerCompact: {
    flexDirection: 'column',
  },
  sidebar: {
    width: 220,
    backgroundColor: '#0d2f4d',
    paddingHorizontal: 16,
    paddingTop: 28,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  sidebarCompact: {
    width: '100%',
  },
  brand: {
    color: '#fff5d8',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 3,
  },
  brandSub: {
    color: '#c8def4',
    fontSize: 13,
    marginTop: 6,
  },
  rolePill: {
    alignSelf: 'flex-start',
    marginTop: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#174e7d',
  },
  rolePillText: {
    color: '#eaf6ff',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  menuGroup: {
    marginTop: 24,
    gap: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  menuItemActive: {
    backgroundColor: '#fff1c9',
  },
  menuLabel: {
    color: '#e7f2ff',
    fontSize: 14,
    fontWeight: '600',
  },
  menuLabelActive: {
    color: '#083b67',
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: '#174e7d',
  },
  signOutText: {
    color: '#fff',
    fontWeight: '700',
  },
  contentWrap: {
    flex: 1,
    padding: 18,
  },
  headerCard: {
    borderRadius: 28,
    backgroundColor: '#fff8ec',
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#7b9fc4',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 6,
  },
  welcomeEyebrow: {
    color: '#c06a1f',
    textTransform: 'uppercase',
    fontWeight: '700',
    letterSpacing: 1.4,
    fontSize: 12,
  },
  welcomeTitle: {
    color: '#112a45',
    fontSize: 28,
    fontWeight: '800',
    marginTop: 8,
  },
  welcomeSubtitle: {
    color: '#50657d',
    fontSize: 15,
    marginTop: 8,
    maxWidth: 520,
  },
  userBadge: {
    borderRadius: 20,
    backgroundColor: '#dcefff',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  userBadgeLabel: {
    color: '#5c738f',
    fontSize: 12,
  },
  userBadgeName: {
    color: '#102b45',
    fontSize: 16,
    fontWeight: '800',
    marginTop: 4,
  },
  content: {
    flex: 1,
    marginTop: 18,
  },
  contentContainer: {
    paddingBottom: 40,
  },
});