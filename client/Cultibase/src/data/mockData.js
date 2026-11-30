// ─── Mock data for dashboard component previews ───
// No backend calls — swap these for real API responses later.

export const ranchInfo = {
  ranch_id: 1,
  ranch_name: 'Golden Valley Almonds',
  location: 'Fresno, CA',
  total_acreage: 320.0,
};

export const fieldBlocks = [
  { id: 1, acreage: 85.5, manager: 'Maria Lopez', crewCount: 3 },
  { id: 2, acreage: 64.0, manager: 'Carlos Rivera', crewCount: 2 },
  { id: 3, acreage: 92.25, manager: 'Maria Lopez', crewCount: 4 },
  { id: 4, acreage: 78.25, manager: 'James Park', crewCount: 2 },
];

export const inventoryItems = [
  { id: 1, product_name: 'Roundup PowerMax',  category: 'herbicide',    current_stock: 12.0,  threshold: 15, unit: 'gal' },
  { id: 2, product_name: 'Bifenthrin 2EC',    category: 'insecticide',  current_stock: 30.5,  threshold: 10, unit: 'gal' },
  { id: 3, product_name: 'Urea 46-0-0',       category: 'fertilizer',   current_stock: 1.2,   threshold: 5,  unit: 'ton' },
  { id: 4, product_name: 'Copper Sulfate',     category: 'fungicide',    current_stock: 4.8,   threshold: 5,  unit: 'lb'  },
  { id: 5, product_name: 'Potassium Thiosulfate', category: 'fertilizer', current_stock: 18.0, threshold: 8,  unit: 'gal' },
  { id: 6, product_name: 'Chlorpyrifos 4E',   category: 'insecticide',  current_stock: 0.5,   threshold: 3,  unit: 'gal' },
];

export const workers = [
  { id: 1, full_name: 'Miguel Santos',    hourly_rate: 22.00, able_to_spray: true  },
  { id: 2, full_name: 'Rosa Hernandez',   hourly_rate: 19.50, able_to_spray: false },
  { id: 3, full_name: 'David Kim',        hourly_rate: 24.00, able_to_spray: true  },
  { id: 4, full_name: 'Ana Martinez',     hourly_rate: 18.00, able_to_spray: false },
  { id: 5, full_name: 'John McArthur',    hourly_rate: 23.00, able_to_spray: true  },
  { id: 6, full_name: 'Lisa Chang',       hourly_rate: 19.00, able_to_spray: false },
];

export const almondVarieties = [
  { id: 1, variety_name: 'Nonpareil',  est_yield_lbs_per_acre: 2800, est_profit_per_lb: 0.35 },
  { id: 2, variety_name: 'Monterey',   est_yield_lbs_per_acre: 2600, est_profit_per_lb: 0.28 },
  { id: 3, variety_name: 'Carmel',     est_yield_lbs_per_acre: 2200, est_profit_per_lb: 0.25 },
  { id: 4, variety_name: 'Butte',      est_yield_lbs_per_acre: 2400, est_profit_per_lb: 0.22 },
  { id: 5, variety_name: 'Yosemite',   est_yield_lbs_per_acre: 2450, est_profit_per_lb: 0.30 },
];

export const fieldProfitRanking = [
  { field_block_id: 3, projected_profit: 48620.50, profit_rank: 1 },
  { field_block_id: 1, projected_profit: 42318.75, profit_rank: 2 },
  { field_block_id: 4, projected_profit: 31250.00, profit_rank: 3 },
  { field_block_id: 2, projected_profit: 27840.00, profit_rank: 4 },
];

export const crews = [
  { id: 1, supervisor: 'Maria Lopez',   field_id: 1, work_date: '2026-11-28', members: ['Miguel Santos', 'Rosa Hernandez'] },
  { id: 2, supervisor: 'Carlos Rivera', field_id: 2, work_date: '2026-11-29', members: ['David Kim', 'Ana Martinez', 'John McArthur'] },
  { id: 3, supervisor: 'Maria Lopez',   field_id: 3, work_date: '2026-11-30', members: ['Lisa Chang', 'Miguel Santos'] },
];

export const recentApplications = [
  { id: 1, product: 'Roundup PowerMax',  applicant: 'Miguel Santos', field_id: 1, amount: 2.5,  date: '2026-11-28', reentry_hrs: 24 },
  { id: 2, product: 'Bifenthrin 2EC',    applicant: 'David Kim',     field_id: 3, amount: 1.0,  date: '2026-11-27', reentry_hrs: 12 },
  { id: 3, product: 'Copper Sulfate',    applicant: 'John McArthur', field_id: 2, amount: 3.2,  date: '2026-11-25', reentry_hrs: 48 },
];
