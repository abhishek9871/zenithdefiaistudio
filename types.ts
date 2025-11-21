
export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  VAULTS = 'VAULTS',
  VAULT_DETAIL = 'VAULT_DETAIL',
  ANALYTICS = 'ANALYTICS',
  SETTINGS = 'SETTINGS',
}

export interface Vault {
  id: string;
  name: string;
  apy: number;
  tvl: number;
  risk: 'Low' | 'Medium' | 'High';
  assetIcon: string;
  description: string;
  chartData: { name: string; value: number }[];
  perf30d: number;
  trend: 'up' | 'down';
}

export interface PortfolioData {
  totalValue: number;
  change24h: number;
  data: { time: string; value: number }[];
}

export type ModalType = 
  | 'NONE' 
  | 'WALLET_CONNECT' 
  | 'WALLET_PROFILE'
  | 'DEPOSIT_STEP_1' | 'DEPOSIT_STEP_2' | 'DEPOSIT_SUCCESS'
  | 'WITHDRAW_STEP_1' | 'WITHDRAW_STEP_2' | 'WITHDRAW_SUCCESS';

export type TransactionMode = 'deposit' | 'withdraw';
