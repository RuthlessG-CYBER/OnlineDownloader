export type RootStackParamList = {
  MainTabs: undefined;
  Metadata: { url: string; fileName: string; fileSize: number; mimeType: string };
  Download: { downloadId: string; fileName: string; fileSize: number };
};

export type MainTabParamList = {
  Home: undefined;
  History: undefined;
  Settings: undefined;
};
