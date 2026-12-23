import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, RADII } from '../theme/tokens';
import { CHAT_THREADS } from '../data/mockData';
import { useAppState } from '../context/AppStateContext';
import { RootStackParamList } from '../navigation/types';

export const MessagesScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { wealthHubDismissed, dismissWealthHub, triggerHaptic } = useAppState();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.userAvatar}>
          <Text style={{ fontSize: 16 }}>🦆</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => navigation.navigate('Luckybox')}>
            <Ionicons name="gift-outline" size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Send')}>
            <Ionicons name="person-add-outline" size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Send')}>
            <Ionicons name="add" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Cwallet Wealth Hub Official Banner */}
        {!wealthHubDismissed && (
          <View style={styles.wealthBanner}>
            <View style={styles.wealthIcon}>
              <Text style={{ color: '#A3F746', fontWeight: '800', fontSize: 14 }}>C</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={styles.wealthTitle}>Cwallet Wealth Hub</Text>
                <View style={styles.officialTag}>
                  <Text style={styles.officialTagText}>Official</Text>
                </View>
              </View>
              <Text style={styles.wealthSub} numberOfLines={1}>
                Cwallet's official community. Weekly bo...
              </Text>
            </View>
            <TouchableOpacity style={styles.joinPill}>
              <Text style={styles.joinPillText}>Join</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={dismissWealthHub} hitSlop={8} style={{ marginLeft: 6 }}>
              <Ionicons name="close" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>
        )}

        {/* Pinned Notifications Row */}
        <TouchableOpacity
          style={styles.threadRow}
          onPress={() => {
            triggerHaptic();
            navigation.navigate('Notifications');
          }}
        >
          <View style={[styles.threadAvatar, { backgroundColor: '#2563EB' }]}>
            <Ionicons name="notifications" size={20} color="#FFFFFF" />
          </View>
          <View style={styles.threadBody}>
            <Text style={styles.threadTitle}>Notifications</Text>
            <Text style={styles.threadSub}>Login from new IP</Text>
          </View>
          <Text style={styles.threadDate}>12-01</Text>
        </TouchableOpacity>

        {/* P2P Threads */}
        {CHAT_THREADS.map((chat) => (
          <TouchableOpacity
            key={chat.id}
            style={styles.threadRow}
            onPress={() => {
              triggerHaptic();
              navigation.navigate('ChatDetail', { email: chat.email, uid: chat.uid });
            }}
          >
            <View style={[styles.threadAvatar, { backgroundColor: chat.color }]}>
              <Text style={{ fontWeight: '700', color: chat.color === '#1F2937' ? '#FFF' : '#111' }}>
                {chat.email.slice(0, 1).toUpperCase()}
              </Text>
            </View>
            <View style={styles.threadBody}>
              <Text style={styles.threadTitle}>{chat.email}</Text>
            </View>
            <Text style={styles.threadDate}>{chat.date}</Text>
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
    paddingVertical: 10,
  },
  userAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  wealthBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSecondary,
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 12,
    borderRadius: RADII.lg,
  },
  wealthIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wealthTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  officialTag: { backgroundColor: '#ECFCCB', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  officialTagText: { fontSize: 10, fontWeight: '700', color: COLORS.profitDark },
  wealthSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  joinPill: {
    backgroundColor: COLORS.accentLimeSoft,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    marginLeft: 8,
  },
  joinPillText: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary },
  threadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 13,
  },
  threadAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  threadBody: { flex: 1, marginLeft: 12 },
  threadTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  threadSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  threadDate: { fontSize: 12, color: COLORS.textMuted },
});
