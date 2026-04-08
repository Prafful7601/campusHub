export type TabKey = 'home' | 'services' | 'assistant' | 'orders' | 'profile';

export type Campus = {
  id: string;
  name: string;
  city: string;
  state: string;
};

export type VendorType = 'canteen' | 'hostel_store' | 'print_shop' | 'pharmacy';

export type Vendor = {
  id: string;
  name: string;
  type: VendorType;
  isOpen: boolean;
  deliveryFee: string;
  averagePrepMinutes: number;
  zone?: {
    name: string;
  };
  heroTag?: string;
  metadata?: Record<string, unknown>;
};

export type Product = {
  id: string;
  vendorId: string;
  name: string;
  category: string;
  price: string;
  description?: string | null;
  isAvailable: boolean;
};

export type DoctorSlot = {
  id: string;
  doctorName: string;
  specialization: string;
  queueLength: number;
  status: 'available' | 'busy' | 'off_duty';
  zone?: {
    name: string;
  };
  availableFrom?: string;
  availableTo?: string;
};

export type OrderSnapshot = {
  id: string;
  title: string;
  vendorName: string;
  eta: string;
  status: string;
  amount: string;
};

export type SessionUser = {
  id: string;
  campusId: string;
  email: string;
  fullName: string;
  role: string;
};

export type UserProfile = SessionUser & {
  phone?: string;
  zone?: {
    id: string;
    name: string;
  };
};

export type WalletSummary = {
  id: string;
  balance: string;
  currency: string;
};

export type QuickAction = {
  id: string;
  title: string;
  subtitle: string;
  color: string;
  icon: string;
  targetTab: TabKey;
};

export type AssistantMessage = {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  chips?: string[];
};

export type CampusHubData = {
  campuses: Campus[];
  selectedCampus: Campus;
  vendors: Vendor[];
  doctorSlots: DoctorSlot[];
  activeOrders: OrderSnapshot[];
  quickActions: QuickAction[];
  wallet: WalletSummary | null;
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};
