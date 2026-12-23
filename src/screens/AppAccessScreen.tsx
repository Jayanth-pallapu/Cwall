import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, RADII } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';

export const AppAccessScreen: React.FC = () => {
  const navigation = useNavigation();
  const { authorizedApps } = useAppState();
  const appEntries = Object.entries(authorizedApps);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>App Access</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.darkCard}>
          <Text style={styles.cardSmall}>App Access</Text>
          <Text style={styles.cardBig}>No limits set</Text>
          <Text style={styles.cardSub}>
            You will be asked to set up spending limit when visiting an app for the first time.
          </Text>
        </View>

        {appEntries.length > 0 && (
          <View style={styles.authList}>
            <Text style={styles.authHeading}>Authorized Apps</Text>
            {appEntries.map(([id, info]) => (
              <View key={id} style={styles.authRow}>
                <Text style={styles.authName}>{info.name}</Text>
                <Text style={styles.authLimit}>
                  {info.limit ? `$${info.limit} limit` : 'Authorized'}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  scroll: { paddingHorizontal: 18, paddingTop: 10 },
  darkCard: { backgroundColor: '#1E1F22', borderRadius: RADII.lg, padding: 18 },
  cardSmall: { color: '#9CA3AF', fontSize: 11 },
  cardBig: { color: '#FFFFFF', fontSize: 20, fontWeight: '800', marginTop: 4 },
  cardSub: { color: '#D1D5DB', fontSize: 12, marginTop: 8, lineHeight: 17 },
  authList: { marginTop: 22 },
  authHeading: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 10 },
  authRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.bgSecondary,
    padding: 14,
    borderRadius: RADII.md,
    marginBottom: 8,
  },
  authName: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  authLimit: { fontSize: 12, color: COLORS.profitDark, fontWeight: '600' },
});
