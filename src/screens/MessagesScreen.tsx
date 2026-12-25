import React, { useState } from 'react';
import {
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
import { AnimatedBottomSheet } from '../components/Animations';
import { RootStackParamList } from '../navigation/types';

export const MessagesScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    wealthHubDismissed,
    dismissWealthHub,
    unreadNotificationsCount,
    chatThreads,
    addChatUser,
    clearChatThreads,
    triggerHaptic,
  } = useAppState();

  const [addUserSheet, setAddUserSheet] = useState(false);
  const [contactsSheet, setContactsSheet] = useState(false);
  const [newContactQuery, setNewContactQuery] = useState('');

  const handleAddContact = () => {
    if (!newContactQuery.trim()) return;
    addChatUser(newContactQuery);
    setNewContactQuery('');
    setAddUserSheet(false);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Header (01:24.0) */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.userAvatar}
          onPress={() => navigation.navigate('MainTabs', { screen: 'Me' })}
        >
          <Text style={{ fontSize: 16 }}>🦆</Text>
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => navigation.navigate('Luckybox')} hitSlop={6}>
            <Ionicons name="gift-outline" size={21} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setContactsSheet(true)} hitSlop={6}>
            <Ionicons name="book-outline" size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setAddUserSheet(true)} hitSlop={6}>
            <Ionicons name="add" size={25} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={chatThreads.length === 0 ? { flexGrow: 1 } : undefined}
      >
        {/* Cwallet Wealth Hub Official Banner */}
        {!wealthHubDismissed && chatThreads.length > 0 && (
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

        {/* Pinned Notifications Row with Unread Badge (01:24.0) */}
        <TouchableOpacity
          style={styles.threadRow}
          onPress={() => {
            triggerHaptic();
            navigation.navigate('Notifications');
          }}
        >
          <View style={[styles.threadAvatar, { backgroundColor: '#0EA5E9' }]}>
            <Ionicons name="notifications-outline" size={22} color="#FFFFFF" />
          </View>
          <View style={styles.threadBody}>
            <Text style={styles.threadTitle}>Notifications</Text>
            <Text style={styles.threadSub}>Send</Text>
          </View>
          <View style={styles.notifRightCol}>
            <Text style={styles.threadDate}>12-22</Text>
            {unreadNotificationsCount > 0 && (
              <View style={styles.limeBadge}>
                <Text style={styles.limeBadgeText}>{unreadNotificationsCount}</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>

        {/* P2P Threads or Exact Video "Welcome to Chats" Empty State (01:24.0) */}
        {chatThreads.length === 0 ? (
          <View style={styles.welcomeEmptyWrap}>
            <Text style={styles.welcomeTitle}>Welcome to Chats</Text>
            <Text style={styles.welcomeSub}>
              Chat with your friends using end-to-end encryption.{'\n'}
              Send crypto and luckybox instantly within the chat.
            </Text>
            <TouchableOpacity
              style={styles.addUsersBtn}
              onPress={() => {
                triggerHaptic();
                setAddUserSheet(true);
              }}
            >
              <Text style={styles.addUsersBtnText}>Add Users</Text>
            </TouchableOpacity>
          </View>
        ) : (
          chatThreads.map((chat) => (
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
          ))
        )}
      </ScrollView>

      {/* Add Users Sheet */}
      <AnimatedBottomSheet visible={addUserSheet} onClose={() => setAddUserSheet(false)} maxHeightPct={0.45}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Add Users</Text>
          <TouchableOpacity onPress={() => setAddUserSheet(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        <Text style={styles.sheetDesc}>
          Search by Cwallet ID or email to start an encrypted chat and send zero-fee transfers.
        </Text>
        <View style={styles.sheetInputWrap}>
          <TextInput
            style={styles.sheetInput}
            placeholder="Enter Cwallet ID or email"
            placeholderTextColor={COLORS.textMuted}
            value={newContactQuery}
            onChangeText={setNewContactQuery}
            onSubmitEditing={handleAddContact}
          />
        </View>
        <TouchableOpacity
          style={[
            styles.sheetPrimaryBtn,
            !newContactQuery.trim() && { backgroundColor: COLORS.bgTertiary },
          ]}
          disabled={!newContactQuery.trim()}
          onPress={handleAddContact}
        >
          <Text
            style={[
              styles.sheetPrimaryText,
              !newContactQuery.trim() && { color: COLORS.textMuted },
            ]}
          >
            Add Contact
          </Text>
        </TouchableOpacity>
      </AnimatedBottomSheet>

      {/* Contacts & Chat Management Sheet */}
      <AnimatedBottomSheet visible={contactsSheet} onClose={() => setContactsSheet(false)} maxHeightPct={0.42}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Chats & Contacts</Text>
          <TouchableOpacity onPress={() => setContactsSheet(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.sheetActionRow}
          onPress={() => {
            setContactsSheet(false);
            setAddUserSheet(true);
          }}
        >
          <Ionicons name="person-add-outline" size={20} color={COLORS.textPrimary} />
          <Text style={styles.sheetActionText}>Add new user</Text>
        </TouchableOpacity>
        {chatThreads.length > 0 && (
          <TouchableOpacity
            style={styles.sheetActionRow}
            onPress={() => {
              clearChatThreads();
              setContactsSheet(false);
            }}
          >
            <Ionicons name="trash-outline" size={20} color={COLORS.lossDark} />
            <Text style={[styles.sheetActionText, { color: COLORS.lossDark }]}>
              Clear chat list
            </Text>
          </TouchableOpacity>
        )}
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
    paddingVertical: 10,
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 18 },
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
  threadSub: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 2 },
  notifRightCol: { alignItems: 'flex-end', gap: 5 },
  threadDate: { fontSize: 12, color: COLORS.textMuted },
  limeBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#7ED321',
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  limeBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  welcomeEmptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingBottom: 64,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  welcomeSub: {
    fontSize: 13.5,
    lineHeight: 20,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 10,
  },
  addUsersBtn: {
    marginTop: 20,
    backgroundColor: COLORS.bgDarkCard,
    paddingHorizontal: 24,
    paddingVertical: 11,
    borderRadius: RADII.pill,
  },
  addUsersBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  sheetDesc: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 18, marginBottom: 14 },
  sheetInputWrap: {
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    height: 46,
    justifyContent: 'center',
    marginBottom: 16,
  },
  sheetInput: { fontSize: 14, color: COLORS.textPrimary },
  sheetPrimaryBtn: {
    height: 48,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgDarkCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetPrimaryText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  sheetActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
  },
  sheetActionText: { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary },
});
