
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Layers, 
  Settings, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownRight, 
  ChevronRight, 
  Check, 
  X, 
  TrendingUp,
  AlertTriangle,
  Info,
  ExternalLink,
  Copy,
  Activity,
  Zap,
  ShieldCheck,
  Menu,
  LogOut,
  PieChart,
  BarChart3,
  Bell,
  Lock,
  Eye,
  RefreshCw,
  Wifi
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart as RePieChart,
  Pie
} from 'recharts';

import { ViewState, Vault, ModalType, TransactionMode } from './types';
import { MOCK_PORTFOLIO_DATA, MOCK_VAULTS, MOCK_ANALYTICS_TVL, MOCK_ASSET_DISTRIBUTION } from './constants';
import { getStrategyInsight } from './services/geminiService';
import { getAavePoolData, getLatestBlockNumber } from './services/blockchain';

// --- Shared Components ---

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  className?: string;
  onClick?: () => void;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  className = '', 
  onClick 
}) => {
  const baseStyle = "px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 active:scale-95";
  const variants = {
    primary: "bg-gradient-to-r from-primary to-purple-600 text-white hover:shadow-[0_0_20px_rgba(124,58,237,0.4)] hover:brightness-110 border border-white/10",
    secondary: "bg-surfaceHighlight text-white hover:bg-surfaceHighlight/80 border border-white/5",
    outline: "border border-white/20 text-white hover:bg-white/5 hover:border-white/40",
    ghost: "text-gray-400 hover:text-white hover:bg-white/5",
    danger: "bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20"
  };
  
  return (
    <button onClick={onClick} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

const Card: React.FC<CardProps> = ({ children, className = '', onClick }) => (
  <div onClick={onClick} className={`glass-panel rounded-2xl p-6 ${className}`}>
    {children}
  </div>
);

interface BadgeProps {
  children: React.ReactNode;
  type?: 'success' | 'warning' | 'danger' | 'neutral';
}

const Badge: React.FC<BadgeProps> = ({ children, type = 'neutral' }) => {
  const styles = {
    success: 'bg-green-500/10 text-green-400 border-green-500/20',
    warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    danger: 'bg-red-500/10 text-red-400 border-red-500/20',
    neutral: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[type]} flex items-center gap-1`}>
      {children}
    </span>
  );
};

interface AssetIconProps {
  url: string;
  alt: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const AssetIcon: React.FC<AssetIconProps> = ({ url, alt, size = 'md' }) => {
  const sizes = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };
  
  return (
    <div className={`${sizes[size]} rounded-full bg-white/10 flex items-center justify-center overflow-hidden p-1.5 border border-white/10 shrink-0 bg-gradient-to-br from-white/10 to-transparent`}>
      <img src={url} alt={alt} className="w-full h-full object-contain" />
    </div>
  );
};

// --- Modals ---

const WalletModal = ({ onClose, onConnect }: { onClose: () => void, onConnect: () => void }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-[fadeIn_0.2s_ease-out]">
    <div className="bg-[#131625] border border-white/10 rounded-3xl w-full max-w-md p-6 relative shadow-2xl overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-secondary"></div>
      <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors">
        <X size={20} />
      </button>
      
      <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
        <Wallet className="text-primary" size={24} /> Connect Wallet
      </h2>
      <p className="text-gray-400 mb-8 text-sm">Select your wallet provider to continue securely.</p>
      
      <div className="grid grid-cols-2 gap-4">
        {[
          { name: 'MetaMask', icon: 'https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg' },
          { name: 'WalletConnect', icon: 'https://raw.githubusercontent.com/WalletConnect/walletconnect-assets/master/Logo/Blue%20(Default)/Logo.svg' },
          { name: 'Ledger', icon: 'https://cryptologos.cc/logos/ledger-ledger-logo.png' },
          { name: 'Coinbase', icon: 'https://cryptologos.cc/logos/coinbase-coin-logo.png' }
        ].map((wallet) => (
          <button 
            key={wallet.name}
            onClick={onConnect}
            className={`
              group flex flex-col items-center justify-center p-6 rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 transition-all hover:scale-[1.02] hover:border-primary/30 hover:shadow-[0_0_20px_rgba(124,58,237,0.15)]
            `}
          >
            <div className="w-12 h-12 mb-3 flex items-center justify-center">
              <img src={wallet.icon} alt={wallet.name} className="w-full h-full object-contain" />
            </div>
            <span className="font-semibold text-sm text-gray-300 group-hover:text-white">{wallet.name}</span>
          </button>
        ))}
      </div>
      
      <p className="text-center text-xs text-gray-500 mt-6">
        By connecting, you agree to our <a href="#" className="text-primary hover:underline">Terms of Service</a>
      </p>
    </div>
  </div>
);

const WalletProfileModal = ({ onClose, onDisconnect }: { onClose: () => void, onDisconnect: () => void }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-[fadeIn_0.2s_ease-out]">
     <div className="bg-[#131625] border border-white/10 rounded-3xl w-full max-w-sm p-6 relative shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors">
          <X size={20} />
        </button>
        <div className="flex flex-col items-center mb-6">
             <div className="w-16 h-16 rounded-full bg-gradient-to-r from-primary to-purple-600 flex items-center justify-center mb-3 shadow-lg shadow-primary/20">
                 <Wallet size={30} />
             </div>
             <h2 className="text-lg font-bold">0x1234...abcd</h2>
             <p className="text-green-400 text-xs flex items-center gap-1 mt-1"><span className="w-1.5 h-1.5 rounded-full bg-green-400"></span> Connected to Ethereum</p>
        </div>
        
        <div className="space-y-3">
             <Button variant="secondary" className="w-full justify-between group">
                 <span className="flex items-center gap-2"><Copy size={16} className="text-gray-400"/> Copy Address</span>
                 <span className="text-xs bg-white/10 px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">Copy</span>
             </Button>
             <Button variant="secondary" className="w-full justify-between">
                 <span className="flex items-center gap-2"><ExternalLink size={16} className="text-gray-400"/> View on Explorer</span>
             </Button>
             <div className="h-px bg-white/10 my-2"></div>
             <Button variant="danger" onClick={onDisconnect} className="w-full">
                 <LogOut size={16} /> Disconnect Wallet
             </Button>
        </div>
     </div>
  </div>
);

const TransactionModal = ({ 
  step, 
  vault, 
  mode,
  onClose, 
  setStep,
  amount,
  setAmount
}: { 
  step: ModalType, 
  vault: Vault, 
  mode: TransactionMode,
  onClose: () => void, 
  setStep: (s: ModalType) => void,
  amount: string,
  setAmount: (s: string) => void
}) => {
  const isDeposit = mode === 'deposit';
  const maxBalance = isDeposit ? '1,234.56 USDC' : '$250,482.00';
  const maxRaw = isDeposit ? '1234.56' : '250482.00';

  const getStepString = (s: number) => {
      if (isDeposit) {
        return s === 1 ? 'DEPOSIT_STEP_1' : s === 2 ? 'DEPOSIT_STEP_2' : 'DEPOSIT_SUCCESS';
      }
      return s === 1 ? 'WITHDRAW_STEP_1' : s === 2 ? 'WITHDRAW_STEP_2' : 'WITHDRAW_SUCCESS';
  };

  if (step.endsWith('SUCCESS')) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-[fadeIn_0.2s_ease-out]">
        <div className="bg-[#131625] border border-white/10 rounded-3xl w-full max-w-md p-8 relative flex flex-col items-center text-center shadow-2xl neon-glow">
          <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mb-6 border border-green-500/20 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
            <Check size={40} className="text-green-500" />
          </div>
          <h2 className="text-2xl font-bold mb-2">{isDeposit ? 'Deposit' : 'Withdrawal'} Successful</h2>
          <p className="text-gray-400 mb-8">
            <span className="text-white font-bold">{parseFloat(amount).toLocaleString()} USDC</span> has been successfully {isDeposit ? 'deposited into' : 'withdrawn from'} <span className="text-primary">{vault.name}</span>.
          </p>
          <a href="#" className="text-primary hover:text-primary/80 text-sm mb-8 flex items-center gap-1 transition-colors bg-primary/10 px-4 py-2 rounded-lg border border-primary/20">
            View on Etherscan <ExternalLink size={14} />
          </a>
          <Button onClick={onClose} className="w-full" variant="secondary">Done</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-[fadeIn_0.2s_ease-out]">
      <div className="bg-[#131625] border border-white/10 rounded-3xl w-full max-w-md p-6 relative shadow-2xl">
         <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors">
          <X size={20} />
        </button>

        <h2 className="text-xl font-bold mb-1">{isDeposit ? 'Deposit' : 'Withdraw'} USDC</h2>
        <div className="flex gap-2 mb-8 mt-4">
          <div className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${step.includes('STEP_1') || step.includes('STEP_2') ? 'bg-gradient-to-r from-primary to-blue-500' : 'bg-white/10'}`} />
          <div className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${step.includes('STEP_2') ? 'bg-gradient-to-r from-blue-500 to-secondary' : 'bg-white/10'}`} />
          <div className="h-1.5 flex-1 rounded-full bg-white/10" />
        </div>

        {step.includes('STEP_1') ? (
          <div className="animate-[fadeIn_0.3s]">
            <p className="text-sm text-gray-400 mb-4">Step 1 of 3: Select Amount</p>
            <div className="bg-surfaceHighlight/50 rounded-xl p-5 mb-3 border border-primary/30 shadow-[0_0_20px_rgba(124,58,237,0.1)] transition-all focus-within:border-primary/60 focus-within:shadow-[0_0_25px_rgba(124,58,237,0.2)]">
              <div className="flex justify-between mb-3 items-end">
                <input 
                  type="number" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="bg-transparent text-3xl font-bold outline-none w-full placeholder-gray-600 text-white"
                  autoFocus
                />
                <span className="text-lg font-medium text-gray-400 ml-2 mb-1">USDC</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="text-xs text-gray-400">
                    {isDeposit ? 'Balance' : 'Available'}: {maxBalance}
                </div>
                <Button 
                    onClick={() => setAmount(maxRaw)}
                    variant="secondary" 
                    className="px-2 py-0.5 text-[10px] h-6 min-h-0 bg-primary/20 text-primary border-primary/20 hover:bg-primary/30"
                >
                    MAX
                </Button>
              </div>
            </div>
            <Button onClick={() => setStep(getStepString(2) as ModalType)} className="w-full mt-8 py-3 text-lg shadow-lg shadow-primary/20">Continue</Button>
          </div>
        ) : (
          <div className="animate-[fadeIn_0.3s]">
            <p className="text-sm text-gray-400 mb-4">Step 2 of 3: Review {isDeposit ? 'Deposit' : 'Withdrawal'}</p>
            <div className="bg-surfaceHighlight/30 rounded-xl p-4 border border-white/5 space-y-4 mb-8">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">You are {isDeposit ? 'depositing' : 'withdrawing'}</span>
                <span className="font-medium flex items-center gap-2">
                    <img src="https://cryptologos.cc/logos/usd-coin-usdc-logo.png" className="w-4 h-4" alt="USDC" />
                    {parseFloat(amount || '0').toLocaleString()} USDC
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Protocol</span>
                <span className="font-medium flex items-center gap-2">
                    <AssetIcon url={vault.assetIcon} alt={vault.name} size="sm" />
                    {vault.name}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Est. Network Fee</span>
                <span className="font-medium text-yellow-400">0.01 MATIC ($0.01)</span>
              </div>
              <div className="h-px bg-white/10 my-2" />
              <div className="flex justify-between text-base">
                <span className="text-gray-300">Total {isDeposit ? 'Cost' : 'Received'}</span>
                <span className="font-bold">{parseFloat(amount || '0').toLocaleString()} USDC {isDeposit ? '+ Gas' : '- Gas'}</span>
              </div>
            </div>
            <Button onClick={() => setStep(getStepString(3) as ModalType)} className="w-full py-3 text-lg shadow-lg shadow-primary/20">
                Confirm {isDeposit ? 'Deposit' : 'Withdraw'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Page Components ---

const DashboardView = ({ onNavigateVaults, vaults }: { onNavigateVaults: () => void, vaults: Vault[] }) => {
  return (
    <div className="space-y-8 animate-[fadeIn_0.5s_ease-out]">
      {/* Portfolio Header */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 relative overflow-hidden group !p-0 border-0">
          <div className="absolute inset-0 bg-gradient-to-br from-surfaceHighlight/50 to-surface/50 z-0"></div>
          
          <div className="relative z-10 p-6 md:p-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 md:mb-2 gap-4">
              <h3 className="text-gray-400 text-sm font-medium flex items-center gap-2"><Wallet size={14}/> Portfolio Value</h3>
              <div className="flex gap-2 bg-white/5 p-1 rounded-lg md:bg-transparent md:p-0 self-start md:self-auto">
                {['1D', '7D', '1M', 'All'].map((period, i) => (
                  <button key={period} className={`px-3 py-1 text-xs font-medium rounded-lg transition-all ${i === 0 ? 'bg-primary text-white shadow-lg shadow-primary/25' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}>
                    {period}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-4xl md:text-5xl font-bold text-white mb-3 tracking-tight">$1,254,832.77</div>
            <div className="flex items-center text-green-400 text-sm font-medium mb-8 bg-green-500/10 w-fit px-3 py-1 rounded-full border border-green-500/20">
              <TrendingUp size={16} className="mr-1.5" />
              +5.2% <span className="text-gray-500 ml-2 font-normal">Past 24 Hours</span>
            </div>
            
            <div className="h-[220px] w-full -ml-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MOCK_PORTFOLIO_DATA}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#7c3aed" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1d2138', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', padding: '12px' }}
                    itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                    cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#7c3aed" 
                    strokeWidth={3} 
                    fillOpacity={1} 
                    fill="url(#colorValue)" 
                    activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>

        {/* Quick Stats & Explore */}
        <div className="space-y-6">
          <Card className="bg-surface/50 backdrop-blur-md">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2"><Activity size={18} className="text-primary"/> Quick Stats</h3>
            <div className="space-y-5">
              <div className="flex justify-between items-center p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-default border border-white/5">
                <span className="text-gray-400 text-sm flex items-center gap-2">Total Deposits</span>
                <span className="font-bold font-mono">$868,548.63</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-default border border-white/5">
                <span className="text-gray-400 text-sm flex items-center gap-2">Claimable</span>
                <span className="font-bold text-primary font-mono">$1,284.19</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-default border border-white/5">
                <span className="text-gray-400 text-sm flex items-center gap-2">24h P&L</span>
                <span className="font-bold text-green-400 font-mono">+$12,345.67</span>
              </div>
            </div>
          </Card>

          <Card className="relative overflow-hidden !bg-gradient-to-br from-[#131625] to-[#2e1065] border-primary/30 group">
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-primary/30 blur-3xl rounded-full"></div>
            <h3 className="text-lg font-bold mb-2 relative z-10">Explore Strategies</h3>
            <p className="text-gray-400 text-sm mb-6 relative z-10">Discover high-yield vaults and optimize your portfolio.</p>
            <Button onClick={onNavigateVaults} className="w-full relative z-10 bg-white/10 hover:bg-white/20 border border-white/10 shadow-none backdrop-blur-md">
                Find Vaults <ArrowUpRight size={16}/>
            </Button>
          </Card>
        </div>
      </div>

      {/* Active Vaults */}
      <div>
        <div className="flex justify-between items-end mb-6">
            <h3 className="text-xl font-bold">Active Vaults</h3>
            <button onClick={onNavigateVaults} className="text-sm text-primary hover:text-primary/80 flex items-center gap-1">View All <ChevronRight size={16}/></button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {vaults.slice(0, 4).map((vault, i) => (
            <div key={vault.id} className={`glass-panel p-6 rounded-2xl cursor-pointer transition-all hover:-translate-y-1 duration-300 group ${i === 0 ? 'border-primary/50 shadow-[0_0_25px_rgba(124,58,237,0.15)]' : 'hover:border-white/20'}`}>
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3">
                  <AssetIcon url={vault.assetIcon} alt={vault.name} size="md" />
                  <div>
                    <span className="font-bold text-sm block">{vault.name.split(' ').slice(0, 2).join(' ')}</span>
                    <span className="text-xs text-gray-500">{vault.name.split(' ').slice(2).join(' ')}</span>
                  </div>
                </div>
                <div className={`bg-green-500/10 border border-green-500/20 text-green-400 px-2 py-1 rounded text-xs font-bold ${vault.apy === 0 ? 'animate-pulse' : ''}`}>
                    {vault.apy > 0 ? `${vault.apy}%` : '...'}
                </div>
              </div>
              <div className="flex justify-between text-xs text-gray-400 mb-2">
                <span>Current Value</span>
                <span>{i === 0 ? '142,054.20 USDC' : '4.87 WBTC'}</span>
              </div>
              <div className="text-xl font-bold font-mono group-hover:text-primary transition-colors">
                {i === 0 ? '$142,054.20' : '$312,884.10'}
              </div>
            </div>
          ))}
        </div>
      </div>
      
       {/* Recent Activity Table */}
      <div>
        <h3 className="text-xl font-bold mb-6">Recent Activity</h3>
        <Card className="!p-0 overflow-hidden border border-white/5">
          <div className="w-full text-left">
            <div className="hidden md:grid grid-cols-4 p-5 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-white/5 border-b border-white/5">
              <div>Transaction</div>
              <div>Amount</div>
              <div>Timestamp</div>
              <div>Status</div>
            </div>
            <div className="divide-y divide-white/5">
              {[
                { type: 'Deposit', asset: 'USDC', amount: '50,000 USDC', val: '$50,000.00', time: '2 min ago', icon: 'https://cryptologos.cc/logos/usd-coin-usdc-logo.png' },
                { type: 'Withdraw', asset: 'USDC', amount: '5,000 USDC', val: '$5,000.00', time: '1 hour ago', dir: 'out', icon: 'https://cryptologos.cc/logos/usd-coin-usdc-logo.png' },
                { type: 'Claim', asset: 'Rewards', amount: '0.25 ETH', val: '$510.30', time: '3 hours ago', icon: 'https://cryptologos.cc/logos/ethereum-eth-logo.png' }
              ].map((tx, idx) => (
                <div key={idx} className="p-4 md:p-5 hover:bg-white/5 transition-colors group cursor-default flex flex-col md:grid md:grid-cols-4 gap-2 md:gap-0 items-center md:items-center">
                  
                  <div className="w-full flex items-center justify-between md:justify-start gap-4 col-span-1">
                     <div className="flex items-center gap-4">
                        <div className={`p-2 rounded-full border border-white/5 ${tx.dir === 'out' ? 'bg-red-500/10 text-red-500' : tx.type === 'Claim' ? 'bg-amber-500/10 text-amber-500' : 'bg-green-500/10 text-green-500'}`}>
                          {tx.dir === 'out' ? <ArrowUpRight size={16} /> : tx.type === 'Claim' ? <Zap size={16} /> : <ArrowDownRight size={16} />}
                        </div>
                        <div>
                            <span className="font-semibold text-sm block text-gray-200">{tx.type}</span>
                            <span className="text-xs text-gray-500">{tx.asset}</span>
                        </div>
                     </div>
                     {/* Mobile Amount Display */}
                     <div className="md:hidden text-right">
                        <div className="font-medium text-sm flex items-center justify-end gap-2">
                            <img src={tx.icon} className="w-3 h-3" alt={tx.asset} />
                            {tx.amount}
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">{tx.val}</div>
                     </div>
                  </div>

                  {/* Desktop Amount Display */}
                  <div className="hidden md:block">
                    <div className="font-medium text-sm flex items-center gap-2">
                        <img src={tx.icon} className="w-4 h-4" alt={tx.asset} />
                        {tx.amount}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">{tx.val}</div>
                  </div>

                  <div className="w-full md:w-auto flex justify-between md:block pl-[48px] md:pl-0 mt-1 md:mt-0">
                     <div className="text-sm text-gray-400 font-mono">{tx.time}</div>
                     <div className="md:hidden">
                         <Badge type="success">Completed</Badge>
                     </div>
                  </div>
                  
                  <div className="hidden md:block">
                      <Badge type="success">Completed</Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

const VaultsView = ({ onSelectVault, vaults }: { onSelectVault: (v: Vault) => void, vaults: Vault[] }) => {
  return (
    <div className="space-y-10 animate-[fadeIn_0.5s_ease-out]">
      <div>
        <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold">Explore Vaults</h2>
            <div className="flex gap-2">
                <Button variant="outline" className="text-xs h-9 px-3">All Strategies</Button>
            </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {vaults.map((vault) => (
            <Card key={vault.id} onClick={() => onSelectVault(vault)} className="relative overflow-hidden group hover:border-primary/40 transition-all duration-300 hover:-translate-y-1 bg-surface/40 hover:bg-surface/60 hover:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)] cursor-pointer">
              <div className="flex items-center gap-4 mb-6">
                <AssetIcon url={vault.assetIcon} alt={vault.name} size="lg" />
                <div>
                    <div className="font-bold text-base leading-tight mb-1">{vault.name}</div>
                    <div className="text-xs text-gray-400 line-clamp-1">{vault.description}</div>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-2 mb-6 text-center">
                <div className="bg-white/5 rounded-xl p-2.5 border border-white/5">
                  <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">APY</div>
                  <div className={`text-sm font-bold text-green-400 ${vault.apy === 0 ? 'animate-pulse' : ''}`}>{vault.apy > 0 ? `${vault.apy}%` : '...'}</div>
                </div>
                <div className="bg-white/5 rounded-xl p-2.5 border border-white/5">
                  <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">TVL</div>
                  <div className="text-sm font-bold">${(vault.tvl / 1000000).toFixed(1)}M</div>
                </div>
                <div className="bg-white/5 rounded-xl p-2.5 border border-white/5">
                  <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">Risk</div>
                  <div className={`text-sm font-bold ${vault.risk === 'High' ? 'text-red-400' : vault.risk === 'Medium' ? 'text-amber-400' : 'text-green-400'}`}>{vault.risk}</div>
                </div>
              </div>
              
              <div className="h-20 mb-6 -mx-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={vault.chartData}>
                     <defs>
                      <linearGradient id={`grad${vault.id}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={vault.risk === 'High' ? '#ef4444' : '#7c3aed'} stopOpacity={0.2}/>
                        <stop offset="100%" stopColor={vault.risk === 'High' ? '#ef4444' : '#7c3aed'} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <Area 
                      type="monotone" 
                      dataKey="value" 
                      stroke={vault.risk === 'High' ? '#ef4444' : '#7c3aed'} 
                      strokeWidth={2} 
                      fill={`url(#grad${vault.id})`} 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              
              <Button onClick={(e) => { e.stopPropagation(); onSelectVault(vault); }} className="w-full shadow-none bg-primary/10 hover:bg-primary text-primary hover:text-white border border-primary/20">
                Invest Now
              </Button>
            </Card>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-6">Vault Comparison</h2>
        <div className="overflow-x-auto pb-4 -mx-6 px-6 md:mx-0 md:px-0">
          <div className="min-w-[900px] glass-panel rounded-2xl overflow-hidden border border-white/5">
            <div className="grid grid-cols-6 p-4 bg-white/5 text-xs font-semibold text-gray-400 uppercase tracking-wider border-b border-white/5">
              <div className="col-span-2 pl-4">Vault Strategy</div>
              <div className="text-right">APY</div>
              <div className="text-right">30D Trend</div>
              <div className="text-center">Risk Score</div>
              <div className="text-right pr-4">Action</div>
            </div>
            <div className="divide-y divide-white/5">
              {vaults.map((vault) => (
                <div key={vault.id} className="grid grid-cols-6 p-4 items-center hover:bg-white/5 transition-colors group">
                  <div className="col-span-2 flex items-center gap-4 pl-4">
                    <AssetIcon url={vault.assetIcon} alt={vault.name} size="md" />
                    <div>
                        <span className="font-bold text-sm block text-gray-200">{vault.name}</span>
                        <span className="text-xs text-gray-500 hidden group-hover:block animate-[fadeIn_0.2s]">{vault.description.substring(0, 30)}...</span>
                    </div>
                  </div>
                  <div className={`text-right font-mono text-green-400 font-medium ${vault.apy === 0 ? 'animate-pulse' : ''}`}>
                    {vault.apy > 0 ? `${vault.apy.toFixed(2)}%` : '...'}
                  </div>
                  <div className={`text-right font-mono text-sm flex justify-end items-center gap-1 ${vault.perf30d >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {vault.trend === 'up' ? <TrendingUp size={14}/> : <TrendingUp size={14} className="rotate-180"/>}
                    {vault.perf30d > 0 ? '+' : ''}{vault.perf30d}%
                  </div>
                  <div className="text-center flex justify-center">
                    <Badge type={vault.risk === 'Low' ? 'success' : vault.risk === 'Medium' ? 'warning' : 'danger'}>{vault.risk}</Badge>
                  </div>
                  <div className="text-right flex justify-end gap-2 pr-4">
                    <button onClick={() => onSelectVault(vault)} className="text-xs bg-primary/10 hover:bg-primary text-primary hover:text-white border border-primary/20 px-4 py-2 rounded-lg transition-all font-medium">
                        Invest
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const VaultDetailView = ({ vault, onBack, onOpenDeposit, onOpenWithdraw }: { vault: Vault, onBack: () => void, onOpenDeposit: () => void, onOpenWithdraw: () => void }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);

  const fetchInsight = async () => {
    setLoadingInsight(true);
    const result = await getStrategyInsight(vault);
    setInsight(result);
    setLoadingInsight(false);
  };

  return (
    <div className="animate-[fadeIn_0.3s_ease-out]">
      <button onClick={onBack} className="flex items-center text-gray-400 hover:text-white mb-8 text-sm group">
        <div className="p-1 rounded-full bg-white/5 group-hover:bg-white/10 mr-2 transition-colors">
             <ArrowUpRight className="rotate-[-135deg]" size={16} /> 
        </div>
        Back to Vaults
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Header Card */}
          <Card className="relative overflow-hidden !p-6 md:!p-8 border-primary/20">
            <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-8 md:mb-10">
                <div className="flex items-center gap-4 md:gap-6">
                  <AssetIcon url={vault.assetIcon} alt={vault.name} size="xl" />
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold mb-2">{vault.name}</h1>
                    <div className="flex gap-2">
                      <Badge type="neutral">Liquidity Provision</Badge>
                      <Badge type="success">High Yield</Badge>
                    </div>
                  </div>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                  <Button variant="outline" onClick={onOpenWithdraw} className="flex-1 md:flex-none text-sm h-10 px-6">Withdraw</Button>
                  <Button onClick={onOpenDeposit} className="flex-1 md:flex-none text-sm h-10 px-6 shadow-lg shadow-primary/20">Deposit</Button>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-green-500/5 border border-green-500/10 rounded-2xl p-4 md:p-5 hover:bg-green-500/10 transition-colors">
                <div className="text-xs text-gray-400 mb-1 flex justify-between uppercase tracking-wider">APY <ArrowUpRight size={14} className="text-green-500"/></div>
                <div className={`text-xl md:text-2xl font-bold text-green-400 ${vault.apy === 0 ? 'animate-pulse' : ''}`}>{vault.apy > 0 ? `${vault.apy}%` : 'Checking...'}</div>
                <div className="text-xs text-green-500/50 font-mono mt-1">+1.2% (7d)</div>
              </div>
              <div className="bg-surfaceHighlight/50 border border-white/5 rounded-2xl p-4 md:p-5">
                <div className="text-xs text-gray-400 mb-1 flex justify-between uppercase tracking-wider">TVL</div>
                <div className="text-xl md:text-2xl font-bold text-white">${(vault.tvl / 1000000).toFixed(1)}M</div>
                <div className="text-xs text-red-400/50 font-mono mt-1">-0.5% (24h)</div>
              </div>
              <div className="bg-amber-500/5 border border-amber-500/10 rounded-2xl p-4 md:p-5">
                <div className="text-xs text-gray-400 mb-1 flex justify-between uppercase tracking-wider">Risk <Info size={14} className="text-amber-500"/></div>
                <div className="text-lg md:text-xl font-bold text-amber-500">{vault.risk}</div>
                <div className="text-xs text-amber-500/50 mt-1">Audit Passed</div>
              </div>
              <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-4 md:p-5">
                 <div className="text-xs text-gray-400 mb-1 flex justify-between uppercase tracking-wider">My Position</div>
                <div className="text-xl md:text-2xl font-bold text-blue-400">$142,054</div>
                <div className="text-xs text-blue-500/50 font-mono mt-1">+3.1% (All)</div>
              </div>
            </div>
          </Card>

          {/* Chart Section */}
          <div>
             <div className="flex gap-8 border-b border-white/10 mb-6 pb-px overflow-x-auto no-scrollbar">
                {['Overview', 'Performance', 'Transactions', 'Contract'].map((tab, i) => (
                    <button key={tab} className={`pb-4 text-sm font-medium transition-all relative whitespace-nowrap ${i === 0 ? 'text-primary' : 'text-gray-400 hover:text-white'}`}>
                        {tab}
                        {i === 0 && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-t-full"></div>}
                    </button>
                ))}
             </div>

             <div className="relative h-[300px] md:h-[400px] bg-surface/30 rounded-2xl border border-white/5 p-4 md:p-6">
                 <div className="absolute top-4 right-4 md:top-6 md:right-6 z-10 flex gap-2 bg-black/20 p-1 rounded-lg border border-white/5">
                    {['1D', '7D', '1M', '3M', 'YTD'].map((t, i) => (
                        <button key={t} className={`text-[10px] md:text-xs px-2 md:px-3 py-1 md:py-1.5 rounded-md transition-colors ${i === 2 ? 'bg-surfaceHighlight text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}>
                            {t}
                        </button>
                    ))}
                 </div>
                 
                 <h3 className="text-sm font-medium text-gray-400 mb-6 flex items-center gap-2"><Activity size={16}/> Performance Chart</h3>
                 
                 <ResponsiveContainer width="100%" height="85%">
                    <AreaChart data={Array.from({length: 30}, (_, i) => ({
                      name: i, 
                      value: 100 + Math.pow(i, 1.3) + Math.random() * 15,
                    }))}>
                       <defs>
                        <linearGradient id="chartColor" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis hide />
                      <YAxis hide domain={['auto', 'auto']} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#131625', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                        itemStyle={{ color: '#06b6d4', fontWeight: 'bold' }}
                        cursor={{ stroke: '#06b6d4', strokeWidth: 1, strokeDasharray: '4 4' }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="value" 
                        stroke="#06b6d4" 
                        strokeWidth={3} 
                        fill="url(#chartColor)" 
                        activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }}
                      />
                    </AreaChart>
                 </ResponsiveContainer>
             </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <Card className="border-l-4 border-l-primary bg-gradient-to-b from-surface to-surface/50">
            <div className="flex justify-between items-start mb-4">
              <h3 className="font-bold text-lg">AI Strategy Insight</h3>
              <div className="p-1.5 bg-primary/10 rounded-lg">
                <Zap size={16} className="text-primary" />
              </div>
            </div>
            
            {!insight ? (
                <div className="space-y-4">
                    <p className="text-sm text-gray-400 leading-relaxed">
                    Get a real-time, AI-powered risk analysis of this strategy before you invest.
                    </p>
                  <Button 
                    onClick={fetchInsight} 
                    variant="secondary" 
                    className="w-full text-sm border-primary/30 hover:border-primary/60"
                  >
                    {loadingInsight ? "Analyzing Market Data..." : "Generate Insight ✨"}
                  </Button>
                </div>
            ) : (
              <div className="animate-[fadeIn_0.5s]">
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 text-sm text-gray-200 leading-relaxed shadow-inner">
                    {insight}
                </div>
                <div className="mt-2 flex justify-end">
                    <span className="text-[10px] text-primary/60 flex items-center gap-1">Powered by Gemini <Zap size={10}/></span>
                </div>
              </div>
            )}
          </Card>
          
           <Card>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-gray-200">About Strategy</h3>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-6">
              {vault.description}
            </p>
            
            <div className="h-px bg-white/5 my-4"></div>
            
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-gray-200">Fee Structure</h3>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center p-2 rounded hover:bg-white/5 transition-colors">
                <span className="text-gray-400">Performance Fee</span>
                <span className="font-mono text-gray-200">15.0%</span>
              </div>
              <div className="flex justify-between items-center p-2 rounded hover:bg-white/5 transition-colors">
                <span className="text-gray-400">Management Fee</span>
                <span className="font-mono text-gray-200">1.5%</span>
              </div>
            </div>
          </Card>

           <Card className="border border-red-500/20 bg-red-500/5">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-red-400 flex items-center gap-2"><ShieldCheck size={16}/> Risk Analysis</h3>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed opacity-80">
              Primary risks include smart contract risk on Aave V3 and stablecoin depegging events. The strategy monitors health factors autonomously.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};

const AnalyticsView = () => {
  return (
    <div className="space-y-8 animate-[fadeIn_0.5s_ease-out]">
      <h2 className="text-3xl font-bold mb-8">Protocol Analytics</h2>
      
      {/* Top Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-surfaceHighlight/40 to-surface/40">
           <div className="text-gray-400 text-sm mb-2 font-medium uppercase tracking-wider">Total Value Locked</div>
           <div className="text-3xl font-bold text-white mb-1">$45.2M</div>
           <div className="text-green-400 text-sm flex items-center gap-1"><TrendingUp size={14}/> +12.5% (30d)</div>
        </Card>
        <Card className="bg-gradient-to-br from-surfaceHighlight/40 to-surface/40">
           <div className="text-gray-400 text-sm mb-2 font-medium uppercase tracking-wider">24h Volume</div>
           <div className="text-3xl font-bold text-white mb-1">$2.8M</div>
           <div className="text-green-400 text-sm flex items-center gap-1"><TrendingUp size={14}/> +5.3% (24h)</div>
        </Card>
        <Card className="bg-gradient-to-br from-surfaceHighlight/40 to-surface/40">
           <div className="text-gray-400 text-sm mb-2 font-medium uppercase tracking-wider">Protocol Revenue</div>
           <div className="text-3xl font-bold text-white mb-1">$145.2K</div>
           <div className="text-green-400 text-sm flex items-center gap-1"><TrendingUp size={14}/> +8.1% (30d)</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* Main Chart */}
         <Card className="lg:col-span-2 h-[400px]">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2"><BarChart3 size={18} className="text-primary"/> TVL & Volume History</h3>
            <ResponsiveContainer width="100%" height="85%">
                <BarChart data={MOCK_ANALYTICS_TVL}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="name" stroke="#6b7280" tick={{fontSize: 12}} />
                    <YAxis stroke="#6b7280" tick={{fontSize: 12}} />
                    <Tooltip 
                        contentStyle={{ backgroundColor: '#131625', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                        cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    />
                    <Bar dataKey="tvl" name="TVL (M)" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="volume" name="Volume (M)" fill="#2dd4bf" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
         </Card>

         {/* Distribution Chart */}
         <Card className="h-[400px]">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2"><PieChart size={18} className="text-secondary"/> Asset Allocation</h3>
            <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                    <RePieChart>
                        <Pie
                            data={MOCK_ASSET_DISTRIBUTION}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {MOCK_ASSET_DISTRIBUTION.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(0,0,0,0)" />
                            ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#131625', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                    </RePieChart>
                </ResponsiveContainer>
            </div>
            <div className="space-y-3 mt-4">
                {MOCK_ASSET_DISTRIBUTION.map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{backgroundColor: item.color}}></div>
                            <span className="text-gray-300">{item.name}</span>
                        </div>
                        <span className="font-bold">{item.value}%</span>
                    </div>
                ))}
            </div>
         </Card>
      </div>
    </div>
  );
};

const SettingsView = () => {
    const [settings, setSettings] = useState({
        hideSmallBalances: true,
        notifications: true,
        currency: 'USD',
        theme: 'Dark'
    });

    const Toggle = ({ active, onClick }: { active: boolean, onClick: () => void }) => (
        <div 
            onClick={onClick}
            className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors duration-300 ${active ? 'bg-primary' : 'bg-gray-700'}`}
        >
            <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${active ? 'translate-x-6' : 'translate-x-0'}`}></div>
        </div>
    );

    return (
        <div className="max-w-2xl mx-auto animate-[fadeIn_0.5s_ease-out]">
            <h2 className="text-3xl font-bold mb-8">Settings</h2>
            
            <div className="space-y-6">
                <Card>
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2"><Eye size={18} className="text-primary"/> General Preference</h3>
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="font-medium text-gray-200">Hide Small Balances</div>
                                <div className="text-sm text-gray-500">Hide assets worth less than $1.00</div>
                            </div>
                            <Toggle 
                                active={settings.hideSmallBalances} 
                                onClick={() => setSettings({...settings, hideSmallBalances: !settings.hideSmallBalances})}
                            />
                        </div>
                        <div className="h-px bg-white/5"></div>
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="font-medium text-gray-200">Display Currency</div>
                                <div className="text-sm text-gray-500">Preferred currency for portfolio values</div>
                            </div>
                            <div className="flex bg-black/20 rounded-lg p-1 border border-white/10">
                                {['USD', 'EUR', 'ETH'].map(curr => (
                                    <button 
                                        key={curr}
                                        onClick={() => setSettings({...settings, currency: curr})}
                                        className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${settings.currency === curr ? 'bg-surfaceHighlight text-white shadow' : 'text-gray-500 hover:text-gray-300'}`}
                                    >
                                        {curr}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </Card>

                <Card>
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2"><Bell size={18} className="text-amber-500"/> Notifications</h3>
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="font-medium text-gray-200">Push Notifications</div>
                                <div className="text-sm text-gray-500">Receive alerts for liquidation risk and rewards</div>
                            </div>
                            <Toggle 
                                active={settings.notifications} 
                                onClick={() => setSettings({...settings, notifications: !settings.notifications})}
                            />
                        </div>
                    </div>
                </Card>

                <Card>
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2"><Lock size={18} className="text-green-500"/> Security</h3>
                    <div className="space-y-6">
                         <div className="flex items-center justify-between">
                            <div>
                                <div className="font-medium text-gray-200">Connected Wallet</div>
                                <div className="text-sm text-gray-500">Manage your connected wallet permissions</div>
                            </div>
                            <Button variant="outline" className="text-xs h-8">Manage</Button>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

// --- Main App Layout ---

export default function App() {
  const [view, setView] = useState<ViewState>(ViewState.DASHBOARD);
  const [vaults, setVaults] = useState<Vault[]>(MOCK_VAULTS);
  const [selectedVault, setSelectedVault] = useState<Vault | null>(null);
  const [modalType, setModalType] = useState<ModalType>('NONE');
  const [transactionAmount, setTransactionAmount] = useState('');
  const [walletConnected, setWalletConnected] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [blockNumber, setBlockNumber] = useState<number>(0);

  // Fetch real blockchain data on mount
  useEffect(() => {
    const fetchLiveData = async () => {
      try {
          // Fetch both Pool Data and Block Number
          const [poolData, block] = await Promise.all([
             getAavePoolData(),
             getLatestBlockNumber()
          ]);
          
          if (block > 0) setBlockNumber(block);

          // Update the state with real data
          setVaults(prevVaults => prevVaults.map(v => {
            if (v.id === 'aave-polygon-usdc') {
              return {
                ...v,
                apy: parseFloat(poolData.apy.toFixed(2)),
                tvl: poolData.tvl
              };
            }
            return v;
          }));
      } catch (err) {
          console.error("Failed to sync blockchain data:", err);
      }
    };

    fetchLiveData();
    // Poll every 15 seconds (approx 1 block time for Polygon + buffer)
    const interval = setInterval(fetchLiveData, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleWalletConnect = () => {
    setTimeout(() => {
      setWalletConnected(true);
      setModalType('NONE');
    }, 800);
  };
  
  const handleDisconnect = () => {
      setWalletConnected(false);
      setModalType('NONE');
  };

  const handleNavigate = (v: ViewState) => {
    setView(v);
    setMobileMenuOpen(false);
    if (v !== ViewState.VAULT_DETAIL) setSelectedVault(null);
  };

  const handleVaultSelect = (v: Vault) => {
    setSelectedVault(v);
    setView(ViewState.VAULT_DETAIL);
  };

  const openDepositModal = () => {
    if (!walletConnected) {
      setModalType('WALLET_CONNECT');
    } else {
      setModalType('DEPOSIT_STEP_1');
      setTransactionAmount('');
    }
  };

  const openWithdrawModal = () => {
    if (!walletConnected) {
      setModalType('WALLET_CONNECT');
    } else {
      setModalType('WITHDRAW_STEP_1');
      setTransactionAmount('');
    }
  };

  return (
    <div className="min-h-screen text-white font-sans bg-background selection:bg-primary/30 overflow-x-hidden flex flex-col">
      <div className="fixed inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none z-0"></div>
      <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/10 blur-[120px] pointer-events-none z-0"></div>
      <div className="fixed bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-secondary/10 blur-[120px] pointer-events-none z-0"></div>
      
      {/* Navigation */}
      <nav className="border-b border-white/5 bg-[#0a0b14]/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-10">
            <div className="flex items-center gap-3 font-bold text-2xl tracking-tight cursor-pointer" onClick={() => handleNavigate(ViewState.DASHBOARD)}>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-purple-500 flex items-center justify-center shadow-[0_0_15px_rgba(124,58,237,0.4)]">
                <Zap size={22} fill="white" className="text-white" />
              </div>
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">Zenith DeFi</span>
            </div>
            <div className="hidden md:flex items-center gap-1 bg-white/5 rounded-full p-1 border border-white/5">
              <button 
                onClick={() => handleNavigate(ViewState.DASHBOARD)} 
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 ${view === ViewState.DASHBOARD ? 'bg-primary/20 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
              >
                Dashboard
              </button>
              <button 
                onClick={() => handleNavigate(ViewState.VAULTS)} 
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 ${view === ViewState.VAULTS || view === ViewState.VAULT_DETAIL ? 'bg-primary/20 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
              >
                Vaults
              </button>
              <button 
                onClick={() => handleNavigate(ViewState.ANALYTICS)} 
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 ${view === ViewState.ANALYTICS ? 'bg-primary/20 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
              >
                Analytics
              </button>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {!walletConnected ? (
               <Button onClick={() => setModalType('WALLET_CONNECT')} className="hidden md:flex shadow-lg shadow-primary/20">Connect Wallet</Button>
            ) : (
              <div 
                onClick={() => setModalType('WALLET_PROFILE')}
                className="hidden md:flex items-center gap-3 bg-surfaceHighlight/50 backdrop-blur-md rounded-full pl-1.5 pr-4 py-1.5 border border-white/10 transition-all hover:border-primary/30 cursor-pointer group"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-purple-600 flex items-center justify-center shadow-inner">
                    <Wallet size={14} />
                </div>
                <div className="flex flex-col leading-none">
                    <span className="text-xs font-bold text-gray-200">0x12...abcd</span>
                    <span className="text-xs text-green-400 flex items-center gap-1"><div className="w-1 h-1 rounded-full bg-green-400 animate-pulse"></div> Connected</span>
                </div>
              </div>
            )}
             <button 
                onClick={() => handleNavigate(ViewState.SETTINGS)}
                className={`hidden md:flex p-2 rounded-full transition-colors ${view === ViewState.SETTINGS ? 'text-white bg-white/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
             >
                <Settings size={20}/>
            </button>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 text-gray-400 hover:text-white">
                {mobileMenuOpen ? <X size={24}/> : <Menu size={24}/>}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
            <div className="absolute top-20 left-0 w-full bg-[#0a0b14] border-b border-white/5 p-4 flex flex-col gap-4 md:hidden animate-[fadeIn_0.2s]">
                <button 
                    onClick={() => handleNavigate(ViewState.DASHBOARD)} 
                    className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-colors ${view === ViewState.DASHBOARD ? 'bg-primary/10 text-primary' : 'text-gray-400 hover:bg-white/5'}`}
                >
                    Dashboard
                </button>
                <button 
                    onClick={() => handleNavigate(ViewState.VAULTS)} 
                    className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-colors ${view === ViewState.VAULTS ? 'bg-primary/10 text-primary' : 'text-gray-400 hover:bg-white/5'}`}
                >
                    Vaults
                </button>
                <button 
                    onClick={() => handleNavigate(ViewState.ANALYTICS)} 
                    className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-colors ${view === ViewState.ANALYTICS ? 'bg-primary/10 text-primary' : 'text-gray-400 hover:bg-white/5'}`}
                >
                    Analytics
                </button>
                 <button 
                    onClick={() => handleNavigate(ViewState.SETTINGS)} 
                    className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-colors ${view === ViewState.SETTINGS ? 'bg-primary/10 text-primary' : 'text-gray-400 hover:bg-white/5'}`}
                >
                    Settings
                </button>
                <div className="h-px bg-white/5 my-1"></div>
                {!walletConnected ? (
                    <Button onClick={() => { setModalType('WALLET_CONNECT'); setMobileMenuOpen(false); }} className="w-full py-3">Connect Wallet</Button>
                ) : (
                     <div onClick={() => { setModalType('WALLET_PROFILE'); setMobileMenuOpen(false); }} className="flex items-center gap-3 px-4 py-2 cursor-pointer">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-purple-600 flex items-center justify-center">
                            <Wallet size={14} />
                        </div>
                        <div className="flex flex-col leading-none">
                            <span className="text-sm font-bold text-gray-200">0x12...abcd</span>
                            <span className="text-xs text-green-400">Connected</span>
                        </div>
                     </div>
                )}
            </div>
        )}
      </nav>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8 relative z-10 flex-grow w-full">
        {view === ViewState.DASHBOARD && (
          <DashboardView onNavigateVaults={() => handleNavigate(ViewState.VAULTS)} vaults={vaults} />
        )}
        
        {view === ViewState.VAULTS && (
          <VaultsView onSelectVault={handleVaultSelect} vaults={vaults} />
        )}
        
        {view === ViewState.VAULT_DETAIL && selectedVault && (
          <VaultDetailView 
            vault={selectedVault} 
            onBack={() => handleNavigate(ViewState.VAULTS)} 
            onOpenDeposit={openDepositModal}
            onOpenWithdraw={openWithdrawModal}
          />
        )}

        {view === ViewState.ANALYTICS && (
            <AnalyticsView />
        )}

        {view === ViewState.SETTINGS && (
            <SettingsView />
        )}
      </main>

      {/* Network Status Footer */}
      <footer className="border-t border-white/5 bg-surface/30 backdrop-blur-sm py-4 z-20">
         <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-500">
            <div>© 2025 Zenith DeFi Protocol. All rights reserved.</div>
            <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 bg-white/5 px-3 py-1 rounded-full border border-white/5">
                    <div className={`w-2 h-2 rounded-full ${blockNumber > 0 ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                    <span className="font-mono">
                        {blockNumber > 0 ? `Polygon Block #${blockNumber.toLocaleString()}` : 'Connecting to Network...'}
                    </span>
                </div>
                <div className="flex items-center gap-1 hover:text-white cursor-pointer transition-colors">
                    <Wifi size={12}/> <span>12ms</span>
                </div>
            </div>
         </div>
      </footer>

      {/* Modals */}
      {modalType === 'WALLET_CONNECT' && (
        <WalletModal 
          onClose={() => setModalType('NONE')} 
          onConnect={handleWalletConnect} 
        />
      )}
      
      {modalType === 'WALLET_PROFILE' && (
          <WalletProfileModal 
            onClose={() => setModalType('NONE')}
            onDisconnect={handleDisconnect}
          />
      )}

      {(modalType.startsWith('DEPOSIT') || modalType.startsWith('WITHDRAW')) && selectedVault && (
        <TransactionModal 
          step={modalType} 
          vault={selectedVault}
          mode={modalType.startsWith('DEPOSIT') ? 'deposit' : 'withdraw'}
          onClose={() => setModalType('NONE')}
          setStep={(s) => setModalType(s)}
          amount={transactionAmount}
          setAmount={setTransactionAmount}
        />
      )}
    </div>
  );
}