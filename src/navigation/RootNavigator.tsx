import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';
import { TabAppsDiamondIcon, TabCandlestickIcon } from '../components/BrandIcons';
import { MainTabParamList, RootStackParamList } from './types';

import { WalletScreen } from '../screens/WalletScreen';
import { TradeScreen } from '../screens/TradeScreen';
import { MessagesScreen } from '../screens/MessagesScreen';
import { AppsScreen } from '../screens/AppsScreen';
import { MeScreen } from '../screens/MeScreen';

import { BalanceDetailScreen } from '../screens/BalanceDetailScreen';
import { SendScreen } from '../screens/SendScreen';
import { SendTokenScreen } from '../screens/SendTokenScreen';
import { ReceiveScreen } from '../screens/ReceiveScreen';
import { ReceiveQrScreen } from '../screens/ReceiveQrScreen';
import { BuySellScreen } from '../screens/BuySellScreen';
import { CozyCardScreen } from '../screens/CozyCardScreen';
import { ReferralCenterScreen } from '../screens/ReferralCenterScreen';
import { LuckyboxScreen } from '../screens/LuckyboxScreen';
import { AllServicesScreen } from '../screens/AllServicesScreen';
import { ChatDetailScreen } from '../screens/ChatDetailScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import {
  AccountNotificationsScreen,
  AnnouncementNotificationsScreen,
  CampaignNotificationsScreen,
  NewListingsNotificationsScreen,
  TradeNotificationsScreen,
} from '../screens/NotificationSubScreens';
import { PushNotificationsScreen } from '../screens/PushNotificationsScreen';
import { TransactionsScreen } from '../screens/TransactionsScreen';
import { MiniAppWebViewScreen } from '../screens/MiniAppWebViewScreen';
import { SecurityCenterScreen } from '../screens/SecurityCenterScreen';
import { AppAccessScreen } from '../screens/AppAccessScreen';
import { AddressBookScreen } from '../screens/AddressBookScreen';
import { AccountStatementsScreen } from '../screens/AccountStatementsScreen';
import { ProfileSettingsScreen } from '../screens/ProfileSettingsScreen';
import { AccountManagementScreen } from '../screens/AccountManagementScreen';
import { BuySellPaymentScreen } from '../screens/BuySellPaymentScreen';
import { SupportHelpScreen } from '../screens/SupportHelpScreen';
import { SupportChatScreen } from '../screens/SupportChatScreen';
import { AssetsScreen } from '../screens/AssetsScreen';
import { TokenDetailScreen } from '../screens/TokenDetailScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const MainTabs: React.FC = () => {
  const { unreadNotificationsCount } = useAppState();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.textPrimary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarStyle: {
          backgroundColor: COLORS.bgPrimary,
          borderTopColor: COLORS.borderLight,
          height: 60,
          paddingBottom: 6,
          paddingTop: 4,
        },
        tabBarIcon: ({ focused, color }) => {
          switch (route.name) {
            case 'Wallet':
              return <Ionicons name={focused ? 'wallet' : 'wallet-outline'} size={22} color={color} />;
            case 'Trade':
              return <TabCandlestickIcon focused={focused} color={color} size={22} />;
            case 'Messages':
              return (
                <Ionicons
                  name={focused ? 'chatbubble-ellipses' : 'chatbubble-ellipses-outline'}
                  size={22}
                  color={color}
                />
              );
            case 'Apps':
              return <TabAppsDiamondIcon focused={focused} color={color} size={21} />;
            case 'Me':
              return <Ionicons name={focused ? 'person' : 'person-outline'} size={21} color={color} />;
          }
        },
      })}
    >
      <Tab.Screen name="Wallet" component={WalletScreen} />
      <Tab.Screen name="Trade" component={TradeScreen} />
      <Tab.Screen
        name="Messages"
        component={MessagesScreen}
        options={{
          tabBarBadge: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: '#7ED321',
            color: '#FFFFFF',
            fontSize: 10,
            fontWeight: '800',
            minWidth: 18,
            height: 18,
            lineHeight: 14,
          },
        }}
      />
      <Tab.Screen name="Apps" component={AppsScreen} />
      <Tab.Screen name="Me" component={MeScreen} />
    </Tab.Navigator>
  );
};

export const RootNavigator: React.FC = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      animation: 'slide_from_right',
      gestureEnabled: true,
      fullScreenGestureEnabled: true,
    }}
  >
    <Stack.Screen name="MainTabs" component={MainTabs} />
    <Stack.Screen name="BalanceDetail" component={BalanceDetailScreen} />
    <Stack.Screen name="Send" component={SendScreen} />
    <Stack.Screen name="SendToken" component={SendTokenScreen} />
    <Stack.Screen name="Receive" component={ReceiveScreen} />
    <Stack.Screen name="ReceiveQr" component={ReceiveQrScreen} />
    <Stack.Screen name="BuySell" component={BuySellScreen} />
    <Stack.Screen name="CozyCard" component={CozyCardScreen} />
    <Stack.Screen name="ReferralCenter" component={ReferralCenterScreen} />
    <Stack.Screen name="Luckybox" component={LuckyboxScreen} />
    <Stack.Screen name="AllServices" component={AllServicesScreen} />
    <Stack.Screen name="ChatDetail" component={ChatDetailScreen} />
    <Stack.Screen name="Notifications" component={NotificationsScreen} />
    <Stack.Screen name="AnnouncementNotifications" component={AnnouncementNotificationsScreen} />
    <Stack.Screen name="CampaignNotifications" component={CampaignNotificationsScreen} />
    <Stack.Screen name="TradeNotifications" component={TradeNotificationsScreen} />
    <Stack.Screen name="NewListingsNotifications" component={NewListingsNotificationsScreen} />
    <Stack.Screen name="AccountNotifications" component={AccountNotificationsScreen} />
    <Stack.Screen name="PushNotifications" component={PushNotificationsScreen} />
    <Stack.Screen name="Transactions" component={TransactionsScreen} />
    <Stack.Screen name="MiniAppWebView" component={MiniAppWebViewScreen} />
    <Stack.Screen name="SecurityCenter" component={SecurityCenterScreen} />
    <Stack.Screen name="AppAccess" component={AppAccessScreen} />
    <Stack.Screen name="AddressBook" component={AddressBookScreen} />
    <Stack.Screen name="AccountStatements" component={AccountStatementsScreen} />
    <Stack.Screen name="ProfileSettings" component={ProfileSettingsScreen} />
    <Stack.Screen name="AccountManagement" component={AccountManagementScreen} />
    <Stack.Screen name="BuySellPayment" component={BuySellPaymentScreen} />
    <Stack.Screen
      name="SupportHelp"
      component={SupportHelpScreen}
      options={{ animation: 'slide_from_bottom' }}
    />
    <Stack.Screen name="SupportChat" component={SupportChatScreen} />
    <Stack.Screen name="Assets" component={AssetsScreen} />
    <Stack.Screen name="TokenDetail" component={TokenDetailScreen} />
  </Stack.Navigator>
);
