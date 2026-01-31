
export enum AppStore {
  GOOGLE_PLAY = 'Google Play',
  APP_STORE = 'App Store',
  FDROID = 'F-Droid',
  GITHUB = 'GitHub'
}

export interface UpdateRecord {
  id: string;
  version: string;
  date: string;
  changelog: string;
  important: boolean;
}

export interface TrackedApp {
  id: string;
  name: string;
  packageName: string;
  store: AppStore;
  iconUrl: string;
  currentVersion: string;
  latestVersion: string;
  lastChecked: string;
  history: UpdateRecord[];
  isNewUpdateAvailable: boolean;
}

export interface AppMetadataResponse {
  name: string;
  version: string;
  changelog: string;
  iconUrl?: string;
}
