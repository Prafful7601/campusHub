import { AssistantMessage, Campus, DoctorSlot, OrderSnapshot, QuickAction, Vendor } from '../types';
import { palette } from '../theme';

export const mockCampuses: Campus[] = [
  {
    id: 'main-campus',
    name: 'CampusHub Demo University',
    city: 'Pune',
    state: 'Maharashtra',
  },
];

export const mockVendors: Vendor[] = [
  {
    id: 'vendor-1',
    name: 'Night Owl Canteen',
    type: 'canteen',
    isOpen: true,
    deliveryFee: '18.00',
    averagePrepMinutes: 14,
    zone: { name: 'Academic Block' },
    heroTag: 'Late-night bowls',
  },
  {
    id: 'vendor-2',
    name: 'Hostel Essentials',
    type: 'hostel_store',
    isOpen: true,
    deliveryFee: '10.00',
    averagePrepMinutes: 8,
    zone: { name: 'Hostel B' },
    heroTag: 'Groceries in 12 min',
  },
  {
    id: 'vendor-3',
    name: 'PrintSprint Studio',
    type: 'print_shop',
    isOpen: true,
    deliveryFee: '0.00',
    averagePrepMinutes: 20,
    zone: { name: 'Library' },
    heroTag: 'Assignments, posters, notes',
  },
  {
    id: 'vendor-4',
    name: 'Campus Medico',
    type: 'pharmacy',
    isOpen: false,
    deliveryFee: '12.00',
    averagePrepMinutes: 10,
    zone: { name: 'Faculty Housing' },
    heroTag: 'OTC meds and basics',
  },
];

export const mockDoctorSlots: DoctorSlot[] = [
  {
    id: 'doc-1',
    doctorName: 'Dr. Riya Shah',
    specialization: 'General Physician',
    queueLength: 4,
    status: 'available',
    zone: { name: 'Academic Block' },
    availableFrom: '5:00 PM',
    availableTo: '8:00 PM',
  },
  {
    id: 'doc-2',
    doctorName: 'Dr. Aman Verma',
    specialization: 'Sports Medicine',
    queueLength: 2,
    status: 'busy',
    zone: { name: 'Faculty Housing' },
    availableFrom: '6:00 PM',
    availableTo: '9:00 PM',
  },
];

export const mockOrders: OrderSnapshot[] = [
  {
    id: 'order-1',
    title: 'Peri peri wrap combo',
    vendorName: 'Night Owl Canteen',
    eta: '11 min',
    status: 'Preparing',
    amount: '₹162',
  },
  {
    id: 'order-2',
    title: 'Microeconomics print job',
    vendorName: 'PrintSprint Studio',
    eta: 'Ready by 7:40 PM',
    status: 'Queued',
    amount: '₹48',
  },
];

export const quickActions: QuickAction[] = [
  {
    id: 'qa-1',
    title: 'Late-night food',
    subtitle: 'Best open kitchens near you',
    color: palette.coral,
    icon: 'fast-food-outline',
    targetTab: 'services',
  },
  {
    id: 'qa-2',
    title: 'Print assignment',
    subtitle: 'Upload and collect fast',
    color: palette.aqua,
    icon: 'print-outline',
    targetTab: 'services',
  },
  {
    id: 'qa-3',
    title: 'Ask Copilot',
    subtitle: 'Get campus suggestions',
    color: palette.violet,
    icon: 'sparkles-outline',
    targetTab: 'assistant',
  },
];

export const assistantStarters: AssistantMessage[] = [
  {
    id: 'starter-1',
    role: 'assistant',
    text: 'I can help you decide what to order, where to print, or whether the doctor is available right now.',
    chips: ['What is open near Hostel B?', 'Cheapest dinner under 150', 'Can I print 20 pages tonight?'],
  },
];
