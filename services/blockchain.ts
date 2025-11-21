import { ethers } from "ethers";

// --- CONFIGURATION ---
// Using public Polygon RPCs with high reliability and failover support
const RPC_URLS = [
  "https://polygon-rpc.com",
  "https://rpc.ankr.com/polygon",
  "https://1rpc.io/matic",
  "https://polygon.drpc.org",
];

const AAVE_POOL_V3_ADDRESS = "0x794a61358D6845594F94dc1DB02A252b5b4814aD";
// Corrected: Using USDC.e (Bridged) which is the primary USDC market on Aave V3 Polygon
const USDC_POLYGON_ADDRESS = "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174"; 

// ABIs
// Defined as a struct (tuple) to ensure Ethers parses the single return value correctly
const POOL_ABI = [
  "function getReserveData(address asset) view returns ((uint256 configuration, uint128 liquidityIndex, uint128 currentLiquidityRate, uint128 variableBorrowIndex, uint128 currentVariableBorrowRate, uint128 currentStableBorrowRate, uint40 lastUpdateTimestamp, address aTokenAddress, address stableDebtTokenAddress, address variableDebtTokenAddress, address interestRateStrategyAddress, uint8 id))"
];

const ERC20_ABI = [
  "function totalSupply() view returns (uint256)",
  "function decimals() view returns (uint8)"
];

// --- CACHE ---
// In-memory cache to prevent rate-limiting and improve performance
interface CacheData {
  apy: number;
  tvl: number;
}

let poolCache: { data: CacheData; timestamp: number } | null = null;
const CACHE_TTL = 60000; // 60 seconds

/**
 * Helper function to execute a blockchain operation with RPC failover.
 */
async function executeWithFailover<T>(
  operation: (provider: ethers.JsonRpcProvider) => Promise<T>
): Promise<T> {
  let lastError: any;

  for (const url of RPC_URLS) {
    try {
      // Create a fresh provider for each attempt
      const provider = new ethers.JsonRpcProvider(url);
      
      // Simple check to ensure provider is responsive (optional but safer)
      // await provider.getNetwork(); 
      
      return await operation(provider);
    } catch (error) {
      console.warn(`RPC connection failed: ${url}`, error);
      lastError = error;
      // Try the next URL
    }
  }

  throw new Error(
    `All RPCs failed. Last error: ${lastError?.message || "Unknown error"}`
  );
}

/**
 * Fetch current block number to verify network status
 */
export async function getLatestBlockNumber(): Promise<number> {
  return executeWithFailover(async (provider) => {
    return await provider.getBlockNumber();
  });
}

/**
 * Fetch Real APY and TVL from Aave Protocol on Polygon
 */
export async function getAavePoolData(): Promise<{ apy: number; tvl: number }> {
  // Check Cache First
  if (poolCache && Date.now() - poolCache.timestamp < CACHE_TTL) {
    return poolCache.data;
  }

  try {
    const data = await executeWithFailover(async (provider) => {
      // Connect to the Pool Contract
      const poolContract = new ethers.Contract(
        AAVE_POOL_V3_ADDRESS,
        POOL_ABI,
        provider
      );

      // Get Reserve Data
      // Returns a Result object representing the struct
      const result = await poolContract.getReserveData(
        USDC_POLYGON_ADDRESS
      );
      
      // Access the inner struct if wrapped, or use properties directly
      // Ethers v6 usually returns the struct properties on the result object itself for this ABI
      const reserveData = result;

      // 1. Calculate APY
      // Aave rates are in Ray units (1e27)
      const RAY = 10n ** 27n;
      const currentLiquidityRate = reserveData.currentLiquidityRate;
      // Convert to percentage
      const apy = (Number(currentLiquidityRate) / Number(RAY)) * 100;

      // 2. Calculate TVL (Total Supply of aToken)
      const aTokenAddress = reserveData.aTokenAddress;
      
      if (!aTokenAddress || aTokenAddress === ethers.ZeroAddress) {
        console.warn("Invalid aToken address returned");
        return { apy, tvl: 0 };
      }

      const aTokenContract = new ethers.Contract(aTokenAddress, ERC20_ABI, provider);
      const totalSupply = await aTokenContract.totalSupply();
      
      // USDC has 6 decimals
      const tvl = Number(ethers.formatUnits(totalSupply, 6));

      return { apy, tvl };
    });

    // Cache the result
    poolCache = { data, timestamp: Date.now() };
    return data;
  } catch (error) {
    console.error("Failed to fetch Aave data:", error);
    // Return default/fallback values if live fetch fails to keep UI stable
    return { apy: 0, tvl: 0 }; 
  }
}