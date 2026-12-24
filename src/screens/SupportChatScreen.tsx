import React, { useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, RADII } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';
import { AnimatedBottomSheet } from '../components/Animations';
import { SupportAgentStack } from './SupportHelpScreen';
import { RootStackParamList } from '../navigation/types';

interface SupportMessage {
  id: string;
  text: string;
  fromUser: boolean;
}

const ATTACH_OPTIONS = [
  { id: 'gallery', label: 'Open gallery', icon: 'image-outline' as const },
  { id: 'photo', label: 'Take a photo', icon: 'camera-outline' as const },
  { id: 'video', label: 'Record a video', icon: 'videocam-outline' as const },
  { id: 'files', label: 'Select files', icon: 'attach-outline' as const },
];

const QUICK_GIFS = ['👋 Hello', '⏳ Checking', '✅ Done', '🙏 Thanks', '📈 Moon', '❓ Help'];

export const SupportChatScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'SupportChat'>>();
  const { triggerHaptic } = useAppState();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const [messages, setMessages] = useState<SupportMessage[]>(() =>
    route.params?.initialPrompt
      ? [{ id: 'init', text: route.params.initialPrompt, fromUser: true }]
      : []
  );
  const [draft, setDraft] = useState('');
  const [focused, setFocused] = useState(false);
  const [attachSheet, setAttachSheet] = useState(false);
  const [gifSheet, setGifSheet] = useState(false);

  const sendMessage = (textToSend?: string) => {
    const clean = (textToSend ?? draft).trim();
    if (!clean) return;
    triggerHaptic();
    setMessages((prev) => [...prev, { id: String(Date.now()), text: clean, fromUser: true }]);
    setDraft('');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 60);
  };

  const canSend = draft.trim().length > 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* White Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => {
              triggerHaptic();
              navigation.goBack();
            }}
            hitSlop={10}
            style={styles.backBtn}
          >
            <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <SupportAgentStack size={28} />
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>Cwallet</Text>
            <View style={styles.replyRow}>
              <Ionicons name="time-outline" size={12} color={COLORS.textSecondary} />
              <Text style={styles.replyText}>Under 3 minutes</Text>
            </View>
          </View>
        </View>

        {/* Thread Body */}
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.threadContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.introText}>
            Ask us anything, or share your feedback. We will respond as soon as possible.
          </Text>

          <View style={styles.hoursCard}>
            <Ionicons name="information-circle" size={16} color="#111111" style={{ marginTop: 2 }} />
            <Text style={styles.hoursText}>
              Working hours: Monday-- Friday.{'\n'}10:00–20:00 (Tokyo Time: UTC+9)
            </Text>
          </View>

          {messages.map((msg) => (
            <View
              key={msg.id}
              style={[
                styles.bubble,
                msg.fromUser ? styles.userBubble : styles.agentBubble,
              ]}
            >
              <Text style={styles.bubbleText}>{msg.text}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Waiting status after user sends a message */}
        {messages.length > 0 && (
          <View style={styles.waitingRow}>
            <SupportAgentStack size={20} />
            <Text style={styles.waitingText}>Waiting for a teammate</Text>
          </View>
        )}

        {/* Bottom Composer */}
        <View style={styles.composerWrap}>
          <View style={[styles.composerBox, focused && styles.composerBoxFocused]}>
            <TextInput
              style={styles.input}
              placeholder="Message..."
              placeholderTextColor={COLORS.textMuted}
              value={draft}
              onChangeText={setDraft}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              multiline
              maxLength={800}
            />
            <View style={styles.composerActions}>
              <View style={styles.leftTools}>
                <TouchableOpacity
                  onPress={() => {
                    triggerHaptic();
                    setAttachSheet(true);
                  }}
                  hitSlop={8}
                >
                  <Ionicons name="attach-outline" size={21} color={COLORS.textSecondary} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    triggerHaptic();
                    setGifSheet(true);
                  }}
                  hitSlop={8}
                >
                  <View style={styles.gifPill}>
                    <Text style={styles.gifPillText}>GIF</Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    triggerHaptic();
                    Alert.alert('Voice message', 'Voice recording is not available in preview mode.');
                  }}
                  hitSlop={8}
                >
                  <Ionicons name="mic-outline" size={20} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                onPress={() => sendMessage()}
                disabled={!canSend}
                style={[styles.sendBtn, canSend && styles.sendBtnActive]}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="arrow-up"
                  size={17}
                  color={canSend ? '#FFFFFF' : '#9CA3AF'}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* Attachment Sheet */}
      <AnimatedBottomSheet visible={attachSheet} onClose={() => setAttachSheet(false)} maxHeightPct={0.4}>
        <View style={styles.sheetList}>
          {ATTACH_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.id}
              style={styles.attachRow}
              onPress={() => {
                triggerHaptic();
                setAttachSheet(false);
                Alert.alert(opt.label, `${opt.label} picker ready in native build.`);
              }}
            >
              <Ionicons name={opt.icon} size={22} color={COLORS.textPrimary} />
              <Text style={styles.attachLabel}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </AnimatedBottomSheet>

      {/* GIF Picker Sheet */}
      <AnimatedBottomSheet visible={gifSheet} onClose={() => setGifSheet(false)} maxHeightPct={0.45}>
        <Text style={styles.gifSheetTitle}>Quick Reactions & GIFs</Text>
        <View style={styles.gifGrid}>
          {QUICK_GIFS.map((g) => (
            <TouchableOpacity
              key={g}
              style={styles.gifCard}
              onPress={() => {
                setGifSheet(false);
                sendMessage(g);
              }}
            >
              <Text style={styles.gifCardText}>{g}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </AnimatedBottomSheet>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    gap: 10,
  },
  backBtn: { padding: 4 },
  headerInfo: { flex: 1 },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  replyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 1,
  },
  replyText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  threadContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 20,
    gap: 12,
  },
  introText: {
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textSecondary,
    paddingHorizontal: 20,
  },
  hoursCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 4,
  },
  hoursText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: '#111111',
  },
  bubble: {
    maxWidth: '80%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    marginTop: 4,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#B8F16E',
    borderBottomRightRadius: 4,
  },
  agentBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#F3F4F6',
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#111111',
    fontWeight: '500',
  },
  waitingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  waitingText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  composerWrap: {
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 10,
    backgroundColor: '#FFFFFF',
  },
  composerBox: {
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: '#FFFFFF',
  },
  composerBoxFocused: {
    borderColor: '#B8F16E',
  },
  input: {
    minHeight: 28,
    maxHeight: 110,
    fontSize: 15,
    color: COLORS.textPrimary,
    padding: 0,
  },
  composerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  leftTools: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  gifPill: {
    borderWidth: 1.2,
    borderColor: COLORS.textSecondary,
    borderRadius: 5,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  gifPillText: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.textSecondary,
  },
  sendBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnActive: {
    backgroundColor: '#111111',
  },
  sheetList: {
    paddingVertical: 6,
  },
  attachRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
  },
  attachLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  gifSheetTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 14,
  },
  gifGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  gifCard: {
    width: '30%',
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.md,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gifCardText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
});
