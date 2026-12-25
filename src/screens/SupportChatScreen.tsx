import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, RADII } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';
import { AnimatedBottomSheet } from '../components/Animations';
import { SupportAgentStack } from './SupportHelpScreen';
import { RootStackParamList } from '../navigation/types';
import { api, SupportAttachment, SupportMessageRecord } from '../services/api';
import { supabaseClient } from '../services/supabase';

interface SupportMessage {
  id: string;
  text: string;
  fromUser: boolean;
  attachments?: SupportAttachment[];
}

interface StagedImage {
  id: string;
  uri: string;
  width?: number;
  height?: number;
  mimeType?: string | null;
  fileName?: string | null;
}

const MAX_ATTACHMENTS = 5;

const ATTACH_OPTIONS = [
  { id: 'gallery', label: 'Open gallery', icon: 'image-outline' as const },
  { id: 'photo', label: 'Take a photo', icon: 'camera-outline' as const },
  { id: 'video', label: 'Record a video', icon: 'videocam-outline' as const },
  { id: 'files', label: 'Select files', icon: 'attach-outline' as const },
];

const QUICK_GIFS = ['👋 Hello', '⏳ Checking', '✅ Done', '🙏 Thanks', '📈 Moon', '❓ Help'];

function mapRecordToMessage(rec: SupportMessageRecord): SupportMessage {
  return {
    id: rec.id,
    text: rec.body || '',
    fromUser: rec.sender_role !== 'agent',
    attachments: rec.attachments || [],
  };
}

export const SupportChatScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'SupportChat'>>();
  const { currentAccount, triggerHaptic, showToast } = useAppState();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const [messages, setMessages] = useState<SupportMessage[]>(() => {
    if (route.params?.agentName === 'Alina') {
      return [
        {
          id: 'alina-1',
          text: 'Could you please describe your question or share the transaction ID so we can check right away?',
          fromUser: false,
        },
      ];
    }
    if (route.params?.initialPrompt) {
      return [{ id: 'init', text: route.params.initialPrompt, fromUser: true }];
    }
    return [];
  });
  const [draft, setDraft] = useState('');
  const [focused, setFocused] = useState(false);
  const [attachSheet, setAttachSheet] = useState(false);
  const [gifSheet, setGifSheet] = useState(false);
  const [stagedImages, setStagedImages] = useState<StagedImage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadMessages = async () => {
      try {
        const res = await api.getSupportMessages(currentAccount.uid);
        if (!active || !res.messages.length) return;
        setMessages(res.messages.map(mapRecordToMessage));
        setTimeout(() => scrollRef.current?.scrollToEnd({ animated: false }), 80);
      } catch {
        // Keep local fallback messages if offline or env is not configured
      }
    };

    loadMessages();

    if (!supabaseClient) {
      return () => {
        active = false;
      };
    }

    const channel = supabaseClient
      .channel(`support-messages-${currentAccount.uid}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'support_messages',
          filter: `user_id=eq.${currentAccount.uid}`,
        },
        (payload) => {
          const rec = payload.new as SupportMessageRecord;
          if (!rec?.id) return;
          setMessages((prev) => {
            if (prev.some((m) => m.id === rec.id)) return prev;
            return [...prev, mapRecordToMessage(rec)];
          });
          setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 60);
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabaseClient?.removeChannel(channel);
    };
  }, [currentAccount.uid]);

  const handlePickFromGallery = async () => {
    const remaining = MAX_ATTACHMENTS - stagedImages.length;
    if (remaining <= 0) {
      showToast(`You can attach up to ${MAX_ATTACHMENTS} images per message`);
      return;
    }

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showToast('Allow photo access in Settings to upload images');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: remaining,
      quality: 0.7,
      orderedSelection: true,
    });

    if (result.canceled || !result.assets.length) return;

    const picked: StagedImage[] = result.assets.slice(0, remaining).map((asset, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      uri: asset.uri,
      width: asset.width,
      height: asset.height,
      mimeType: asset.mimeType,
      fileName: asset.fileName,
    }));

    setStagedImages((prev) => [...prev, ...picked].slice(0, MAX_ATTACHMENTS));
    if (result.assets.length > remaining) {
      showToast(`Maximum ${MAX_ATTACHMENTS} images per message`);
    }
  };

  const removeStagedImage = (id: string) => {
    triggerHaptic();
    setStagedImages((prev) => prev.filter((img) => img.id !== id));
  };

  const sendMessage = async (textToSend?: string) => {
    const isQuickText = typeof textToSend === 'string';
    const clean = (isQuickText ? textToSend : draft).trim();
    const imagesToSend = isQuickText ? [] : stagedImages;

    if ((!clean && imagesToSend.length === 0) || isSending) return;

    triggerHaptic();
    setIsSending(true);

    try {
      const uploadedAttachments = await Promise.all(
        imagesToSend.map((img, idx) =>
          api.uploadSupportImage(currentAccount.uid, img, idx)
        )
      );

      const res = await api.sendSupportMessage({
        uid: currentAccount.uid,
        body: clean,
        attachments: uploadedAttachments,
      });

      const savedMsg = mapRecordToMessage(res.message);
      setMessages((prev) => (prev.some((m) => m.id === savedMsg.id) ? prev : [...prev, savedMsg]));

      if (!isQuickText) {
        setDraft('');
        setStagedImages([]);
      }
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 60);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to send message';
      showToast(msg);
    } finally {
      setIsSending(false);
    }
  };

  const canSend = (draft.trim().length > 0 || stagedImages.length > 0) && !isSending;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* White Header (02:07.5) */}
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
            <Text style={styles.headerTitle}>
              {route.params?.agentName ? `${route.params.agentName} · Cwallet` : 'Cwallet'}
            </Text>
            <View style={styles.replyRow}>
              <Ionicons name="time-outline" size={12} color={COLORS.textSecondary} />
              <Text style={styles.replyText}>Back in 3 hours</Text>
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

          {messages.map((msg) => {
            const imgs = msg.attachments ?? [];
            const hasImages = imgs.length > 0;
            const hasText = msg.text.length > 0;
            return (
              <View
                key={msg.id}
                style={[
                  styles.bubble,
                  msg.fromUser ? styles.userBubble : styles.agentBubble,
                  hasImages && styles.imageBubble,
                ]}
              >
                {hasImages && (
                  <View style={imgs.length === 1 ? styles.singleImageWrap : styles.imageGrid}>
                    {imgs.map((img) => (
                      <TouchableOpacity
                        key={img.path || img.url}
                        activeOpacity={0.9}
                        onPress={() => {
                          triggerHaptic();
                          setPreviewImageUrl(img.url);
                        }}
                      >
                        <Image
                          source={{ uri: img.url }}
                          style={imgs.length === 1 ? styles.singleImage : styles.gridImage}
                          resizeMode="cover"
                        />
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
                {hasText && (
                  <Text style={[styles.bubbleText, hasImages && styles.imageCaption]}>
                    {msg.text}
                  </Text>
                )}
              </View>
            );
          })}
        </ScrollView>

        {/* Waiting status after user sends a message */}
        {messages.some((m) => m.fromUser) && (
          <View style={styles.waitingRow}>
            <SupportAgentStack size={20} />
            <Text style={styles.waitingText}>Waiting for a teammate</Text>
          </View>
        )}

        {/* Bottom Composer */}
        <View style={styles.composerWrap}>
          <View style={[styles.composerBox, focused && styles.composerBoxFocused]}>
            {stagedImages.length > 0 && (
              <View style={styles.stagingWrap}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.stagingRow}
                >
                  {stagedImages.map((img) => (
                    <View key={img.id} style={styles.stagedThumbWrap}>
                      <Image source={{ uri: img.uri }} style={styles.stagedThumb} resizeMode="cover" />
                      <TouchableOpacity
                        style={styles.removeThumbBtn}
                        onPress={() => removeStagedImage(img.id)}
                        hitSlop={6}
                        accessibilityLabel="Remove image"
                      >
                        <Ionicons name="close" size={12} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
                <Text style={styles.stagingCount}>
                  {stagedImages.length}/{MAX_ATTACHMENTS} selected
                </Text>
              </View>
            )}
            <TextInput
              style={styles.input}
              placeholder={stagedImages.length > 0 ? 'Add a caption...' : 'Message...'}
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
                    showToast('Hold microphone in native chat to send voice note');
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
                {isSending ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons
                    name="arrow-up"
                    size={17}
                    color={canSend ? '#FFFFFF' : '#9CA3AF'}
                  />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* Attachment Sheet (02:09.5) */}
      <AnimatedBottomSheet visible={attachSheet} onClose={() => setAttachSheet(false)} maxHeightPct={0.42}>
        <View style={styles.sheetList}>
          {ATTACH_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.id}
              style={styles.attachRow}
              onPress={() => {
                triggerHaptic();
                setAttachSheet(false);
                if (opt.id === 'gallery') {
                  handlePickFromGallery().catch((err) => {
                    showToast(err instanceof Error ? err.message : 'Unable to open gallery');
                  });
                } else {
                  showToast(`${opt.label} selected`);
                }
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

      {/* Full-Screen Image Viewer Modal */}
      <Modal
        visible={previewImageUrl !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setPreviewImageUrl(null)}
      >
        <Pressable style={styles.viewerBackdrop} onPress={() => setPreviewImageUrl(null)}>
          <SafeAreaView style={styles.viewerSafeArea} edges={['top', 'bottom']}>
            <TouchableOpacity
              style={styles.viewerCloseBtn}
              onPress={() => setPreviewImageUrl(null)}
              hitSlop={12}
              accessibilityLabel="Close image preview"
            >
              <Ionicons name="close" size={26} color="#FFFFFF" />
            </TouchableOpacity>
            {previewImageUrl && (
              <Image
                source={{ uri: previewImageUrl }}
                style={styles.viewerImage}
                resizeMode="contain"
              />
            )}
          </SafeAreaView>
        </Pressable>
      </Modal>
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
  imageBubble: {
    paddingHorizontal: 6,
    paddingVertical: 6,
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
  imageCaption: {
    paddingHorizontal: 8,
    paddingTop: 6,
    paddingBottom: 4,
  },
  singleImageWrap: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  singleImage: {
    width: 220,
    height: 180,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    maxWidth: 224,
  },
  gridImage: {
    width: 110,
    height: 110,
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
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
    borderColor: '#84CC16',
  },
  stagingWrap: {
    marginBottom: 8,
  },
  stagingRow: {
    gap: 8,
    paddingTop: 4,
    paddingRight: 4,
  },
  stagedThumbWrap: {
    position: 'relative',
  },
  stagedThumb: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
  },
  removeThumbBtn: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(17,17,17,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stagingCount: {
    marginTop: 4,
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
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
  viewerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
  },
  viewerSafeArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewerCloseBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 2,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerImage: {
    width: '100%',
    height: '100%',
  },
});
