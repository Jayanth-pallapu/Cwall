import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { COLORS, RADII } from '../theme/tokens';
import { RootStackParamList } from '../navigation/types';

export const ChatDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'ChatDetail'>>();
  const { email, uid } = route.params;
  const [isFriend, setIsFriend] = useState(false);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.headerEmail}>{email}</Text>
          <Text style={styles.headerUid}>ID: {uid}</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={{ color: '#FFF', fontWeight: '700' }}>{email.slice(0, 1).toUpperCase()}</Text>
        </View>
      </View>

      {!isFriend && (
        <View style={styles.bannerWrap}>
          <Text style={styles.bannerNote}>This user is not your friend</Text>
          <View style={styles.bannerBtns}>
            <TouchableOpacity style={styles.addBtn} onPress={() => setIsFriend(true)}>
              <Text style={styles.addBtnText}>Add Contact</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.blockBtn}>
              <Text style={styles.blockBtnText}>Block User</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <View style={{ flex: 1 }} />

      <View style={styles.inputBar}>
        <Text style={styles.disabledInputText}>
          {isFriend ? 'Type a message...' : 'Wait for a reply to send message.'}
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgSecondary },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 10,
    backgroundColor: COLORS.bgPrimary,
  },
  headerEmail: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  headerUid: { fontSize: 11, color: COLORS.textMuted },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerWrap: {
    backgroundColor: COLORS.bgPrimary,
    paddingHorizontal: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  bannerNote: { fontSize: 12, color: COLORS.textMuted, textAlign: 'center', marginBottom: 10 },
  bannerBtns: { flexDirection: 'row', gap: 10 },
  addBtn: {
    flex: 1,
    backgroundColor: COLORS.bgSecondary,
    paddingVertical: 10,
    borderRadius: RADII.pill,
    alignItems: 'center',
  },
  addBtnText: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  blockBtn: {
    flex: 1,
    backgroundColor: '#FEE2E2',
    paddingVertical: 10,
    borderRadius: RADII.pill,
    alignItems: 'center',
  },
  blockBtnText: { fontSize: 13, fontWeight: '600', color: COLORS.lossDark },
  inputBar: {
    backgroundColor: COLORS.bgTertiary,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: RADII.pill,
    paddingHorizontal: 16,
    height: 44,
    justifyContent: 'center',
  },
  disabledInputText: { fontSize: 13, color: COLORS.textMuted },
});
