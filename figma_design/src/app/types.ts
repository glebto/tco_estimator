export interface Calculation {
  id: string;
  name: string;
  date: string;
  period: number;
  notes: string;
  items: CostItem[];
  threats: Threat[];
}

export interface CostItem {
  id: string;
  name: string;
  type: 'CAPEX' | 'OPEX';
  period: string;
  amount: number;
  totalAmount: number;
}

export interface Threat {
  id: string;
  name: string;
  probabilityBefore: number;
  probabilityAfter: number;
  damage: number;
  riskBefore: number;
  riskAfter: number;
}

export interface TCOMetrics {
  totalTCO: number;
  averageAnnual: number;
  totalCAPEX: number;
  totalOPEX: number;
  totalRiskBefore: number;
  totalRiskAfter: number;
  riskReduction: number;
  rosi: number;
}
