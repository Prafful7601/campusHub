import { useEffect, useState } from 'react';
import { mockCampuses, mockDoctorSlots, mockOrders, mockVendors, quickActions } from '../data/mockData';
import { fetchCampuses, fetchDoctorSchedule, fetchOrders, fetchVendors, fetchWallet } from '../lib/api';
import { CampusHubData } from '../types';

export function useCampusHubData(accessToken?: string): CampusHubData {
  const [state, setState] = useState<Omit<CampusHubData, 'refresh'>>({
    campuses: mockCampuses,
    selectedCampus: mockCampuses[0],
    vendors: mockVendors,
    doctorSlots: mockDoctorSlots,
    activeOrders: mockOrders,
    quickActions,
    wallet: null,
    isLoading: true,
    error: null,
  });

  async function refresh() {
    setState((current) => ({ ...current, isLoading: true, error: null }));

    try {
      const campuses = await fetchCampuses();
      const selectedCampus = campuses[0] ?? mockCampuses[0];
      const [vendors, doctorSlots, activeOrders, wallet] = await Promise.all([
        fetchVendors(selectedCampus.id).catch(() => mockVendors),
        fetchDoctorSchedule(selectedCampus.id).catch(() => mockDoctorSlots),
        accessToken ? fetchOrders(accessToken).catch(() => mockOrders) : Promise.resolve(mockOrders),
        accessToken ? fetchWallet(accessToken).catch(() => null) : Promise.resolve(null),
      ]);

      setState({
        campuses: campuses.length > 0 ? campuses : mockCampuses,
        selectedCampus,
        vendors: vendors.length > 0 ? vendors : mockVendors,
        doctorSlots: doctorSlots.length > 0 ? doctorSlots : mockDoctorSlots,
        activeOrders,
        quickActions,
        wallet,
        isLoading: false,
        error: null,
      });
    } catch {
      setState({
        campuses: mockCampuses,
        selectedCampus: mockCampuses[0],
        vendors: mockVendors,
        doctorSlots: mockDoctorSlots,
        activeOrders: mockOrders,
        quickActions,
        wallet: null,
        isLoading: false,
        error: 'Running in demo mode while the backend is unavailable.',
      });
    }
  }

  useEffect(() => {
    void refresh();
  }, [accessToken]);

  return {
    ...state,
    refresh,
  };
}
