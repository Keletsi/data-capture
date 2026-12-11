export type Role = 'rep' | 'admin' | 'superadmin';

/** What kind of business a card captures. Legacy cards without it are salons. */
export type BusinessType = 'salon' | 'coffee';

/** Whether the business already has WiFi on site. Blank means not captured. */
export type WifiStatus = 'Yes' | 'No' | '';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  active: boolean;
  color: string;
  createdAt: string;
  passwordSet: boolean;
  authProvider?: string;
}

export interface Salon {
  id: string;
  /** Missing on legacy cards; treat those as `salon`. */
  businessType?: BusinessType;
  salonName: string;
  ownerName: string;
  contactNumber: string;
  email: string;
  address: string;
  wifi?: WifiStatus;
  interest?: string;
  notes?: string;
  meetingAt?: string;
  capturedById: string;
  capturedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface SalonInput {
  /** Defaults to `salon` on create. */
  businessType?: BusinessType;
  salonName: string;
  ownerName: string;
  contactNumber: string;
  email: string;
  address: string;
  wifi?: WifiStatus;
  interest?: string;
  notes?: string;
  meetingAt?: string;
}

export interface Stats {
  total: number;
  mine: number;
  /** Visible salon cards (legacy cards without a type count as salons). */
  salons: number;
  /** Visible coffee-shop cards. */
  coffee: number;
  thisWeek: number;
  contactable: number;
  meetings: number;
  lastCaptureAt: string | null;
}

export interface SecretsStatus {
  smtp: boolean;
  resend: boolean;
}

export interface FirebaseStatus {
  configured: boolean;
  projectId: string | null;
  clientEmail?: string | null;
  credentialSource?: string | null;
  lastOkAt?: string | null;
  lastError: string | null;
  reads: number;
  writes: number;
}

export interface StoreStatus {
  mode: string;
  ready: boolean;
  lastSyncAt: string | null;
  lastError: string | null;
  pendingWrites: number;
  dataDir: string;
  counts: Record<string, number>;
  firebase: FirebaseStatus;
  secrets: SecretsStatus;
}

export interface AuthStatus {
  bootstrapped: boolean;
  firstRun: boolean;
  firstRunCredentials: { email: string; password: string } | null;
  mode: string;
  google?: GoogleStatus;
}

export interface GoogleStatus {
  enabled: boolean;
  provider: string;
  projectId: string | null;
  note?: string;
}

export interface BootstrapPayload {
  user: PublicUser;
  salons: Salon[];
  stats: Stats;
  users: PublicUser[];
  secrets: SecretsStatus;
  store: StoreStatus;
}

export interface HealthPayload {
  ok: boolean;
  service: string;
  version: string;
  counts: { salons: number; users: number };
  secrets: SecretsStatus;
  store: StoreStatus;
}
