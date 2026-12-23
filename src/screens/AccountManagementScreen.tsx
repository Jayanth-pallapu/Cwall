import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, RADII } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';

export const AccountManagementScreen: React.FC = () => {
  const navigation = useNavigation();
  const { currentAccount, otherAccounts, switchAccount } = useAppState();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Account Management</Text>
        <Ionicons name="pencil-outline" size={18} color={COLORS.textPrimary} />
      </View>

      <View style={styles.body}>
        <Text style={styles.sectionLabel}>CURRENT ACCOUNT</Text>
        <View style={styles.accountRow}>
          <View style={styles.avatar}><Text style={{ fontSize: 18 }}>🦆</Text></View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.name}>{currentAccount.nickname}</Text>
            <Text style={styles.uid}>{currentAccount.uid}</Text>
          </View>
          <TouchableOpacity onPress={() => Alert.alert('Log out', 'Confirm log out')}>
            <Text style={styles.actionText}>Log out ›</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.sectionLabel, { marginTop: 24 }]}>OTHER ACCOUNTS</Text>
        {otherAccounts.map((acc) => (
          <View key={acc.uid} style={styles.accountRow}>
            <View style={[styles.avatar, { backgroundColor: '#1F2937' }]}>
              <Text style={{ color: '#FFF', fontWeight: '700' }}>{acc.email.slice(0, 1).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.name}>{acc.email}</Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                switchAccount(acc.uid);
                navigation.goBack();
              }}
            >
              <Text style={styles.actionText}>Switch to ›</Text>
            </TouchableOpacity>
          </View>
        ))}

        <TouchableOpacity
          style={styles.addRow}
          onPress={() => Alert.alert('Add Account', 'Sign in with another Cwallet account')}
        >
          <Ionicons name="person-add-outline" size={18} color={COLORS.accentBorderFocus} />
          <Text style={styles.addText}>Add Another Account</Text>
        </TouchableOpacity>
      </View>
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
  body: { paddingHorizontal: 18, paddingTop: 14 },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted, marginBottom: 10 },
  accountRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  uid: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  actionText: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 22 },
  addText: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
});
