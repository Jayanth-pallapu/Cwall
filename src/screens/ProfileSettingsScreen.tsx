import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, RADII } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';
import { XLogoIcon } from '../components/BrandIcons';
import { AnimatedBottomSheet } from '../components/Animations';
import { RootStackParamList } from '../navigation/types';

export const ProfileSettingsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { currentAccount, updateNickname, triggerHaptic, showToast } = useAppState();

  const [kycSheet, setKycSheet] = useState(false);
  const [nicknameSheet, setNicknameSheet] = useState(false);
  const [draftName, setDraftName] = useState(currentAccount.nickname);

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
        {/* Identity / KYC Section (02:19.5) */}
        <Text style={styles.sectionTitle}>Identity</Text>
        <View style={styles.groupCard}>
          <TouchableOpacity
            style={styles.row}
            onPress={() => {
              triggerHaptic();
              setKycSheet(true);
            }}
          >
            <Ionicons name="id-card-outline" size={18} color={COLORS.textPrimary} />
            <Text style={styles.rowLabel}>KYC Verification</Text>
            <Text
              style={[
                styles.rowVal,
                currentAccount.verified && { color: COLORS.profitDark, fontWeight: '600' },
              ]}
            >
              {currentAccount.verified ? 'Verified' : 'Unverified'}
            </Text>
            <Ionicons name="chevron-forward" size={15} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Profile</Text>
        <View style={styles.groupCard}>
          <TouchableOpacity
            style={styles.row}
            onPress={() => showToast('Avatar synced with your Cwallet profile')}
          >
            <Ionicons name="person-circle-outline" size={18} color={COLORS.textPrimary} />
            <Text style={styles.rowLabel}>Profile picture</Text>
            <View style={styles.miniAvatar}>
              <Text style={{ fontSize: 14 }}>🦆</Text>
            </View>
            <Ionicons name="chevron-forward" size={15} color={COLORS.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.row}
            onPress={() => {
              setDraftName(currentAccount.nickname);
              setNicknameSheet(true);
            }}
          >
            <Ionicons name="at-outline" size={18} color={COLORS.textPrimary} />
            <Text style={styles.rowLabel}>Nickname</Text>
            <Text style={styles.rowVal}>{currentAccount.nickname}</Text>
            <Ionicons name="chevron-forward" size={15} color={COLORS.textMuted} />
          </TouchableOpacity>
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
          <TouchableOpacity
            style={styles.row}
            onPress={() => showToast('Telegram OAuth ready')}
          >
            <Ionicons name="paper-plane-outline" size={18} color={COLORS.textPrimary} />
            <Text style={styles.rowLabel}>Telegram</Text>
            <Text style={styles.rowVal}>Connect now</Text>
            <Ionicons name="chevron-forward" size={15} color={COLORS.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.row}
            onPress={() => showToast('X OAuth ready')}
          >
            <View style={{ width: 18, alignItems: 'center' }}>
              <XLogoIcon size={15} color={COLORS.textPrimary} />
            </View>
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

          <TouchableOpacity
            style={styles.row}
            onPress={() =>
              Alert.alert(
                'Delete account',
                'Account deletion permanently removes your Cwallet ID after a 7-day cooling period.'
              )
            }
          >
            <Ionicons name="person-remove-outline" size={18} color={COLORS.textPrimary} />
            <Text style={styles.rowLabel}>Delete account</Text>
            <Ionicons name="chevron-forward" size={15} color={COLORS.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.row}
            onPress={() => Alert.alert('Log out', 'Are you sure you want to sign out of this session?')}
          >
            <Ionicons name="log-out-outline" size={18} color={COLORS.lossDark} />
            <Text style={[styles.rowLabel, { color: COLORS.lossDark }]}>Log out</Text>
            <Ionicons name="chevron-forward" size={15} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* KYC Status Bottom Sheet */}
      <AnimatedBottomSheet visible={kycSheet} onClose={() => setKycSheet(false)} maxHeightPct={0.42}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>KYC Verification</Text>
          <TouchableOpacity onPress={() => setKycSheet(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        <Text style={styles.sheetDesc}>
          Account {currentAccount.nickname} (UID: {currentAccount.uid}) has{' '}
          {currentAccount.verified ? 'Verified Level 1 KYC' : 'Unverified status'} with full fiat Buy/Sell and CozyCard access.
        </Text>
      </AnimatedBottomSheet>

      {/* Edit Nickname Bottom Sheet */}
      <AnimatedBottomSheet visible={nicknameSheet} onClose={() => setNicknameSheet(false)} maxHeightPct={0.42}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Edit Nickname</Text>
          <TouchableOpacity onPress={() => setNicknameSheet(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.inputBox}>
          <TextInput
            style={styles.input}
            value={draftName}
            onChangeText={setDraftName}
            placeholder="Enter nickname"
            placeholderTextColor={COLORS.textMuted}
          />
        </View>
        <TouchableOpacity
          style={styles.saveBtn}
          onPress={() => {
            updateNickname(draftName);
            setNicknameSheet(false);
          }}
        >
          <Text style={styles.saveBtnText}>Save</Text>
        </TouchableOpacity>
      </AnimatedBottomSheet>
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
  miniAvatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  sheetDesc: { fontSize: 13.5, lineHeight: 20, color: COLORS.textSecondary },
  inputBox: {
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    height: 46,
    justifyContent: 'center',
    marginBottom: 16,
  },
  input: { fontSize: 15, color: COLORS.textPrimary },
  saveBtn: {
    height: 48,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgDarkCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
