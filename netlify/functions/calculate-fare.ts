// Netlify Function: Server-side fare & 10% local card tax calculator
// Accessible at /.netlify/functions/calculate-fare or /api/calculate-fare

interface FareRequest {
  baseFareTotalPkr: number;
  refundableChargePkr: number;
  baggageChargePkr: number;
  seatChargePkr: number;
  paymentMethod: 'Credit Card' | 'Debit Card' | 'Bank Transfer' | 'Mobile Wallet' | 'Cash';
  localCardTaxRatePercent?: number;
}

const DEFAULT_TAX_RATE = 10;
const CARD_METHODS = new Set(['Credit Card', 'Debit Card']);

export async function handler(event: { httpMethod: string; body: string | null }) {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: corsHeaders(), body: '' };
  }
  if (event.httpMethod !== 'POST') {
    return json(405, { error: 'Method not allowed' });
  }

  try {
    const payload = JSON.parse(event.body || '{}') as Partial<FareRequest>;
    const baseFare = Math.max(0, Number(payload.baseFareTotalPkr) || 0);
    const refundableCharge = Math.max(0, Number(payload.refundableChargePkr) || 0);
    const baggageCharge = Math.max(0, Number(payload.baggageChargePkr) || 0);
    const seatCharge = Math.max(0, Number(payload.seatChargePkr) || 0);
    const taxRate = Number.isFinite(Number(payload.localCardTaxRatePercent))
      ? Math.max(0, Math.min(100, Number(payload.localCardTaxRatePercent)))
      : DEFAULT_TAX_RATE;

    const paymentMethod = payload.paymentMethod || 'Bank Transfer';
    const eligibleSubtotal = Math.round(baseFare + refundableCharge + baggageCharge + seatCharge);
    const taxApplies = CARD_METHODS.has(paymentMethod);
    const localCardTax = taxApplies ? Math.round((eligibleSubtotal * taxRate) / 100) : 0;
    const finalTotal = eligibleSubtotal + localCardTax;

    return json(200, {
      eligibleSubtotalPkr: eligibleSubtotal,
      taxRatePercent: taxApplies ? taxRate : 0,
      taxApplies,
      localCardTaxPkr: localCardTax,
      finalAmountPkr: finalTotal,
      currency: 'PKR',
    });
  } catch {
    return json(400, { error: 'Invalid fare calculation payload' });
  }
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': process.env.ALLOWED_ORIGIN || 'same-origin',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };
}

function json(statusCode: number, data: unknown) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json', ...corsHeaders() },
    body: JSON.stringify(data),
  };
}
