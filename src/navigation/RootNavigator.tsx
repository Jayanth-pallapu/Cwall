import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../theme/tokens';
import { MainTabParamList, RootStackParamList } from './types';

import { WalletScreen } from '../screens/WalletScreen';
import { TradeScreen } from '../screens/TradeScreen';
import { MessagesScreen } from '../screens/MessagesScreen';
import { AppsScreen } from '../screens/AppsScreen';
import { MeScreen } from '../screens/MeScreen';

import { BalanceDetailScreen } from '../screens/BalanceDetailScreen';
import { SendScreen } from '../screens/SendScreen';
import { ReceiveScreen } from '../screens/ReceiveScreen';
import { BuySellScreen } from '../screens/BuySellScreen';
import { CozyCardScreen } from '../screens/CozyCardScreen';
import { ReferralCenterScreen } from '../screens/ReferralCenterScreen';
import { LuckyboxScreen } from '../screens/LuckyboxScreen';
import { AllServicesScreen } from '../screens/AllServicesScreen';
import { ChatDetailScreen } from '../screens/ChatDetailScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { TransactionsScreen } from '../screens/TransactionsScreen';
import { MiniAppWebViewScreen } from '../screens/MiniAppWebViewScreen';
import { SecurityCenterScreen } from '../screens/SecurityCenterScreen';
import { AppAccessScreen } from '../screens/AppAccessScreen';
import { AddressBookScreen } from '../screens/AddressBookScreen';
import { ProfileSettingsScreen } from '../screens/ProfileSettingsScreen';
import { AccountManagementScreen } from '../screens/AccountManagementScreen';
import { BuySellPaymentScreen } from '../screens/BuySellPaymentScreen';
import { SupportHelpScreen } from '../screens/SupportHelpScreen';
import { SupportChatScreen } from '../screens/SupportChatScreen';
import { AssetsScreen } from '../screens/AssetsScreen';
import { TokenDetailScreen } from '../screens/TokenDetailScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const MainTabs: React.FC = () => (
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
            return <MaterialCommunityIcons name="finance" size={23} color={color} />;
          case 'Messages':
            return <Ionicons name={focused ? 'chatbubble-ellipses' : 'chatbubble-ellipses-outline'} size={22} color={color} />;
          case 'Apps':
            return <Ionicons name={focused ? 'grid' : 'grid-outline'} size={21} color={color} />;
          case 'Me':
            return <Ionicons name={focused ? 'person' : 'person-outline'} size={21} color={color} />;
        }
      },
    })}
  >
    <Tab.Screen name="Wallet" component={WalletScreen} />
    <Tab.Screen name="Trade" component={TradeScreen} />
    <Tab.Screen name="Messages" component={MessagesScreen} />
    <Tab.Screen name="Apps" component={AppsScreen} />
    <Tab.Screen name="Me" component={MeScreen} />
  </Tab.Navigator>
);

export const RootNavigator: React.FC = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      animation: 'slide_from_right',
    }}
  >
    <Stack.Screen name="MainTabs" component={MainTabs} />
    <Stack.Screen name="BalanceDetail" component={BalanceDetailScreen} />
    <Stack.Screen name="Send" component={SendScreen} />
    <Stack.Screen name="Receive" component={ReceiveScreen} />
    <Stack.Screen name="BuySell" component={BuySellScreen} />
    <Stack.Screen name="CozyCard" component={CozyCardScreen} />
    <Stack.Screen name="ReferralCenter" component={ReferralCenterScreen} />
    <Stack.Screen name="Luckybox" component={LuckyboxScreen} />
    <Stack.Screen name="AllServices" component={AllServicesScreen} />
    <Stack.Screen name="ChatDetail" component={ChatDetailScreen} />
    <Stack.Screen name="Notifications" component={NotificationsScreen} />
    <Stack.Screen name="Transactions" component={TransactionsScreen} />
    <Stack.Screen name="MiniAppWebView" component={MiniAppWebViewScreen} />
    <Stack.Screen name="SecurityCenter" component={SecurityCenterScreen} />
    <Stack.Screen name="AppAccess" component={AppAccessScreen} />
    <Stack.Screen name="AddressBook" component={AddressBookScreen} />
    <Stack.Screen name="ProfileSettings" component={ProfileSettingsScreen} />
    <Stack.Screen name="AccountManagement" component={AccountManagementScreen} />
    <Stack.Screen name="BuySellPayment" component={BuySellPaymentScreen} />
    <Stack.Screen name="SupportHelp" component={SupportHelpScreen} />
    <Stack.Screen name="SupportChat" component={SupportChatScreen} />
    <Stack.Screen name="Assets" component={AssetsScreen} />
    <Stack.Screen name="TokenDetail" component={TokenDetailScreen} />
  </Stack.Navigator>
);
