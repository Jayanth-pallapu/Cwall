import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AnimatedBottomSheet } from './Animations';
import { useAppState } from '../context/AppStateContext';
import { COLORS, RADII } from '../theme/tokens';
import { RootStackParamList } from '../navigation/types';

export const MiniAppOAuthSheet: React.FC = () => {
  const { oauthPrompt, closeOAuthPrompt, authorizeApp } = useAppState();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  if (!oauthPrompt) return null;

  const handleAuthorize = () => {
    authorizeApp(oauthPrompt.appId, oauthPrompt.appName);
    const target = {
      appId: oauthPrompt.appId,
      appName: oauthPrompt.appName,
      iconBg: oauthPrompt.iconBg,
      iconLabel: oauthPrompt.iconLabel,
    };
    closeOAuthPrompt();
    navigation.navigate('MiniAppWebView', target);
  };

  return (
    <AnimatedBottomSheet visible={!!oauthPrompt} onClose={closeOAuthPrompt}>
      <View style={styles.headerRow}>
        <View style={[styles.appIcon, { backgroundColor: oauthPrompt.iconBg }]}>
          <Text style={[styles.appIconLabel, { color: oauthPrompt.iconFg }]}>{oauthPrompt.iconLabel}</Text>
        </View>
        <View style={styles.headerTextWrap}>
          <Text style={styles.title}>Open {oauthPrompt.appName}</Text>
          <Text style={styles.subtitle}>Made by {oauthPrompt.publisher}</Text>
        </View>
      </View>

      <View style={styles.scopeCard}>
        <View style={styles.scopeRow}>
          <Ionicons name="person-outline" size={20} color={COLORS.textPrimary} />
          <View style={styles.scopeText}>
            <Text style={styles.scopeTitle}>See your Cwallet ID and email</Text>
            <Text style={styles.scopeSub}>No new account needed</Text>
          </View>
        </View>
        <View style={[styles.scopeRow, { marginTop: 16 }]}>
          <Ionicons name="wallet-outline" size={20} color={COLORS.textPrimary} />
          <View style={styles.scopeText}>
            <Text style={styles.scopeTitle}>Pay for orders</Text>
            <Text style={styles.scopeSub}>Charged from your balance when you order</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.primaryBtn} activeOpacity={0.85} onPress={handleAuthorize}>
        <Text style={styles.primaryBtnText}>Authorize and Open</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryBtn} activeOpacity={0.7} onPress={closeOAuthPrompt}>
        <Text style={styles.secondaryBtnText}>Not now</Text>
      </TouchableOpacity>

      <Text style={styles.footerNote}>One-time setup · Revoke in Me › App access</Text>
    </AnimatedBottomSheet>
  );
};

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  appIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  appIconLabel: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerTextWrap: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  scopeCard: {
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.lg,
    padding: 16,
    marginBottom: 20,
  },
  scopeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  scopeText: {
    marginLeft: 12,
    flex: 1,
  },
  scopeTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  scopeSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  primaryBtn: {
    backgroundColor: COLORS.bgDarkCard,
    height: 50,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: COLORS.textWhite,
    fontSize: 15,
    fontWeight: '600',
  },
  secondaryBtn: {
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  secondaryBtnText: {
    color: COLORS.textSecondary,
    fontSize: 15,
    fontWeight: '600',
  },
  footerNote: {
    textAlign: 'center',
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 6,
  },
});
