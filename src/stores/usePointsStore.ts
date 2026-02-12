/**
 * 点数余额 Zustand Store —— 全局共享（顶栏、市场详情页均需读取）
 */

import { create } from 'zustand';
import { pointsService } from '@/services/pointsService';
import type { PointsAccount } from '@/types/points';

interface PointsState {
  account: PointsAccount | null;
  loading: boolean;
  fetchBalance: () => Promise<void>;
}

export const usePointsStore = create<PointsState>((set) => ({
  account: null,
  loading: false,

  fetchBalance: async () => {
    set({ loading: true });
    try {
      const account = await pointsService.getBalance();
      set({ account });
    } finally {
      set({ loading: false });
    }
  },
}));
