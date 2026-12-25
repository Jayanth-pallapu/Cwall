import { NavigatorScreenParams } from '@react-navigation/native';

export type MainTabParamList = {
  Wallet: undefined;
  Trade: undefined;
  Messages: undefined;
  Apps: undefined;
  Me: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  BalanceDetail: undefined;
  Send: undefined;
  SendToken: {
    recipient: string;
    recipientLabel?: string;
    network?: string;
    isInternal?: boolean;
    symbol?: string;
  };
  Receive: { initialMode?: 'On-chain' | 'Cwallet ID' } | undefined;
  ReceiveQr: { symbol: string; networkId: string };
  BuySell: undefined;
  CozyCard: undefined;
  ReferralCenter: undefined;
  Luckybox: undefined;
  AllServices: undefined;
  ChatDetail: { email: string; uid: string };
  Notifications: undefined;
  AnnouncementNotifications: undefined;
  CampaignNotifications: undefined;
  TradeNotifications: undefined;
  NewListingsNotifications: undefined;
  AccountNotifications: undefined;
  PushNotifications: undefined;
  Transactions: { initialFilter?: 'Transfer' | 'Buy/Sell' | 'CozyCard' | 'Finances' } | undefined;
  MiniAppWebView: { appId: string; appName: string; iconBg: string; iconLabel: string };
  SecurityCenter: undefined;
  AppAccess: undefined;
  AddressBook: undefined;
  AccountStatements: undefined;
  ProfileSettings: undefined;
  AccountManagement: undefined;
  BuySellPayment: undefined;
  SupportHelp: undefined;
  SupportChat: { initialPrompt?: string; agentName?: string } | undefined;
  Assets: { initialMode?: 'token' | 'account'; initialAccount?: 'Spot' | 'Perps' | 'Stocks' | 'Savings' | 'Memes' } | undefined;
  TokenDetail: { symbol: string };
};
