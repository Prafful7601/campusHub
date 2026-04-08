import { Platform } from 'react-native';
import {
  Campus,
  DoctorSlot,
  OrderSnapshot,
  Product,
  SessionUser,
  UserProfile,
  Vendor,
  WalletSummary,
} from '../types';

function getApiBaseUrl(): string {
  if (process.env.EXPO_PUBLIC_API_BASE_URL) {
    return process.env.EXPO_PUBLIC_API_BASE_URL;
  }

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return window.location.hostname === 'localhost'
      ? 'http://localhost:4000/api/v1'
      : `${window.location.origin}/api/v1`;
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:4000/api/v1';
  }

  return 'http://localhost:4000/api/v1';
}

const API_BASE_URL = getApiBaseUrl();

async function request<T>(
  path: string,
  options?: {
    method?: 'GET' | 'POST' | 'PATCH';
    token?: string;
    body?: unknown;
  },
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options?.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options?.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options?.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const payload = (await response.json()) as { data: T };
  return payload.data;
}

export async function fetchCampuses(): Promise<Campus[]> {
  return request<Campus[]>('/v1/campuses');
}

export async function fetchVendors(campusId: string): Promise<Vendor[]> {
  return request<Vendor[]>(`/v1/vendors?campusId=${campusId}`);
}

export async function fetchDoctorSchedule(campusId: string): Promise<DoctorSlot[]> {
  return request<DoctorSlot[]>(`/v1/doctor/schedule?campusId=${campusId}`);
}

export async function fetchVendorProducts(vendorId: string): Promise<Product[]> {
  return request<Product[]>(`/v1/vendors/${vendorId}/products`);
}

export async function login(
  email: string,
  password: string,
): Promise<{
  accessToken: string;
  user: SessionUser;
}> {
  return request('/v1/auth/login', {
    method: 'POST',
    body: {
      email,
      password,
    },
  });
}

export async function fetchProfile(token: string): Promise<UserProfile> {
  return request<UserProfile>('/v1/users/me', {
    token,
  });
}

export async function fetchWallet(token: string): Promise<WalletSummary> {
  return request<WalletSummary>('/v1/wallet', {
    token,
  });
}

export async function fetchOrders(token: string): Promise<OrderSnapshot[]> {
  const orders = await request<any[]>('/v1/orders', {
    token,
  });

  return orders.map((order) => ({
    id: order.id,
    title:
      order.items?.map((item: any) => item.snapshot?.name).filter(Boolean).join(', ') ||
      order.type ||
      'Campus order',
    vendorName: order.vendor?.name ?? 'Campus vendor',
    eta:
      order.delivery?.status === 'delivered'
        ? 'Delivered'
        : order.delivery?.status
          ? `Delivery ${String(order.delivery.status).replace(/_/g, ' ')}`
          : String(order.status).replace(/_/g, ' '),
    status: String(order.status).replace(/_/g, ' '),
    amount: `Rs ${order.total}`,
  }));
}

export async function createOrder(params: {
  token: string;
  vendorId: string;
  zoneId: string;
  vendorType: string;
  items: { productId: string; quantity: number }[];
}) {
  return request('/v1/orders', {
    method: 'POST',
    token: params.token,
    body: {
      vendorId: params.vendorId,
      zoneId: params.zoneId,
      type: params.vendorType,
      fulfillmentType: 'delivery',
      paymentMethod: 'wallet',
      items: params.items,
    },
  });
}
