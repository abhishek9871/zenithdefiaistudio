
import { Vault } from './types';

export const MOCK_PORTFOLIO_DATA = Array.from({ length: 30 }, (_, i) => ({
  time: `Day ${i + 1}`,
  value: 1200000 + Math.random() * 100000 + (i * 5000),
}));

export const MOCK_ANALYTICS_TVL = Array.from({ length: 12 }, (_, i) => ({
  name: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
  tvl: 15 + i * 2 + Math.random() * 5,
  volume: 5 + i + Math.random() * 2
}));

export const MOCK_ASSET_DISTRIBUTION = [
  { name: 'ETH', value: 45, color: '#627EEA' },
  { name: 'BTC', value: 25, color: '#F7931A' },
  { name: 'USDC', value: 20, color: '#2775CA' },
  { name: 'SOL', value: 10, color: '#14F195' },
];

export const MOCK_VAULTS: Vault[] = [
  {
    id: 'aave-polygon-usdc',
    name: 'Aave V3 Polygon',
    apy: 0, // Initial state, will be hydrated with live blockchain data
    tvl: 45200000, 
    risk: 'Low',
    assetIcon: 'https://cryptologos.cc/logos/usd-coin-usdc-logo.png',
    description: 'Supply USDC to the Aave V3 protocol on Polygon. Real-time yield from lending interest.',
    chartData: Array.from({ length: 15 }, (_, i) => ({ name: `${i}`, value: 4 + Math.random() * 0.5 + (i * 0.1) })),
    perf30d: 3.2,
    trend: 'up'
  },
  {
    id: 'btc-leveraged',
    name: 'Leveraged BTC Yield',
    apy: 38.00,
    tvl: 8400000,
    risk: 'Medium',
    assetIcon: 'https://cryptologos.cc/logos/bitcoin-btc-logo.png',
    description: 'Delta-neutral strategy earning yield on BTC through lending and farming.',
    chartData: Array.from({ length: 15 }, (_, i) => ({ name: `${i}`, value: 20 + Math.random() * 8 + i })),
    perf30d: -4.57,
    trend: 'down'
  },
  {
    id: 'auto-arb',
    name: 'Automated Arbitrage',
    apy: 53.90,
    tvl: 5200000,
    risk: 'High',
    assetIcon: 'https://cryptologos.cc/logos/uniswap-uni-logo.png',
    description: 'High-frequency arbitrage between decentralized exchanges on L2 networks.',
    chartData: Array.from({ length: 15 }, (_, i) => ({ name: `${i}`, value: 15 + Math.random() * 10 + (i * 2) })),
    perf30d: 18.89,
    trend: 'up'
  },
  {
    id: 'sol-stake',
    name: 'SOL Single-Asset Stake',
    apy: 50.00,
    tvl: 18900000,
    risk: 'High',
    assetIcon: 'https://cryptologos.cc/logos/solana-sol-logo.png',
    description: 'Liquid staking with automated compounding and reward optimization.',
    chartData: Array.from({ length: 15 }, (_, i) => ({ name: `${i}`, value: 30 + Math.random() * 3 })),
    perf30d: 6.70,
    trend: 'up'
  }
];