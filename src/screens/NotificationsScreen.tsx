import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, RADII } from '../theme/tokens';
import { RootStackParamList } from '../navigation/types';

const CATEGORIES = [
  { id: 'Announcement', title: 'Announcement', preview: 'Attention | SUI Network Maintenance ...', date: '07-27', color: '#2563EB', icon: 'megaphone' as const },
  { id: 'Campaign', title: 'Campaign', preview: '💰 Lesson 03 is Live: Make Your Mone...', date: '08-05', color: '#22C55E', icon: 'rocket' as const },
  { id: 'Trade', title: 'Trade', preview: '', date: '', color: '#EC4899', icon: 'bar-chart' as const },
  { id: 'Transactions', title: 'Transactions', preview: 'Receive', date: '07-31', color: '#14B8A6', icon: 'swap-horizontal' as const },
  { id: 'New Listings', title: 'New Listings', preview: '🚀 Cwallet Weekly Listing Roundup (Ju...', date: '07-31', color: '#F97316', icon: 'sparkles' as const },
  { id: 'Account', title: 'Account', preview: 'Login from new IP', date: '12-01', color: '#84CC16', icon: 'person' as const },
  { id: 'Settings', title: 'Settings', preview: '', date: '', color: '#71717A', icon: 'settings' as const },
];

export const NotificationsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <MaterialCommunityIcons name="broom" size={20} color={COLORS.textPrimary} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={styles.row}
            onPress={() => {
              if (cat.id === 'Transactions') {
                navigation.navigate('Transactions', { initialFilter: 'Transfer' });
              }
            }}
          >
            <View style={[styles.iconBox, { backgroundColor: cat.color }]}>
              <Ionicons name={cat.icon} size={20} color="#FFFFFF" />
            </View>
            <View style={styles.body}>
              <View style={styles.topRow}>
                <Text style={styles.title}>{cat.title}</Text>
                {!!cat.date && <Text style={styles.date}>{cat.date}</Text>}
              </View>
              {!!cat.preview && (
                <Text style={styles.preview} numberOfLines={1}>
                  {cat.preview}
                </Text>
              )}
            </View>
          </TouchableOpacity>
        ))}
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
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 13 },
  iconBox: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, marginLeft: 12 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  date: { fontSize: 12, color: COLORS.textMuted },
  preview: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
});
