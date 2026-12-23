import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, RADII } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';
import { RootStackParamList } from '../navigation/types';

export const ProfileSettingsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { currentAccount } = useAppState();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile and Settings</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.sectionTitle}>Profile</Text>
        <View style={styles.groupCard}>
          <View style={styles.row}>
            <Ionicons name="person-circle-outline" size={18} color={COLORS.textPrimary} />
            <Text style={styles.rowLabel}>Profile picture</Text>
            <Text style={{ fontSize: 18, marginRight: 6 }}>🦆</Text>
            <Ionicons name="chevron-forward" size={15} color={COLORS.textMuted} />
          </View>
          <View style={styles.row}>
            <Ionicons name="at-outline" size={18} color={COLORS.textPrimary} />
            <Text style={styles.rowLabel}>Nickname</Text>
            <Text style={styles.rowVal}>{currentAccount.nickname}</Text>
            <Ionicons name="chevron-forward" size={15} color={COLORS.textMuted} />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Payments</Text>
        <View style={styles.groupCard}>
          <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('BuySellPayment')}>
            <Ionicons name="card-outline" size={18} color={COLORS.textPrimary} />
            <Text style={styles.rowLabel}>Buy/Sell payment</Text>
            <Ionicons name="chevron-forward" size={15} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Linked accounts</Text>
        <View style={styles.groupCard}>
          <TouchableOpacity style={styles.row} onPress={() => Alert.alert('Telegram', 'Connect Telegram account')}>
            <Ionicons name="paper-plane-outline" size={18} color={COLORS.textPrimary} />
            <Text style={styles.rowLabel}>Telegram</Text>
            <Text style={styles.rowVal}>Connect now</Text>
            <Ionicons name="chevron-forward" size={15} color={COLORS.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.row} onPress={() => Alert.alert('X', 'Connect X account')}>
            <Ionicons name="logo-twitter" size={18} color={COLORS.textPrimary} />
            <Text style={styles.rowLabel}>X</Text>
            <Text style={styles.rowVal}>Connect now</Text>
            <Ionicons name="chevron-forward" size={15} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.groupCard}>
          <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('AccountManagement')}>
            <Ionicons name="people-outline" size={18} color={COLORS.textPrimary} />
            <Text style={styles.rowLabel}>Switch account</Text>
            <Ionicons name="chevron-forward" size={15} color={COLORS.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.row}>
            <Ionicons name="person-remove-outline" size={18} color={COLORS.textPrimary} />
            <Text style={styles.rowLabel}>Delete account</Text>
            <Ionicons name="chevron-forward" size={15} color={COLORS.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.row} onPress={() => Alert.alert('Log out', 'Signed out of session')}>
            <Ionicons name="log-out-outline" size={18} color={COLORS.lossDark} />
            <Text style={[styles.rowLabel, { color: COLORS.lossDark }]}>Log out</Text>
            <Ionicons name="chevron-forward" size={15} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>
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
  scroll: { paddingHorizontal: 18, paddingBottom: 32 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginTop: 18, marginBottom: 8 },
  groupCard: { backgroundColor: COLORS.bgSecondary, borderRadius: RADII.lg, paddingHorizontal: 14 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15 },
  rowLabel: { flex: 1, fontSize: 14, fontWeight: '500', color: COLORS.textPrimary, marginLeft: 12 },
  rowVal: { fontSize: 13, color: COLORS.textMuted, marginRight: 6 },
});
