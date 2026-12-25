import type {
  Airline,
  BaggageSelection,
  CabinClass,
  FareBreakdown,
  Flight,
  PaymentMethod,
  RefundabilityOption,
  SeatSelection,
  TaxConfig,
} from '../types';

export function formatPkr(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function formatDuration(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hrs}h ${mins.toString().padStart(2, '0')}m`;
}

export function generateSeatMap(cabinClass: CabinClass): {
  row: number;
  seats: { seatNumber: string; category: 'Standard' | 'Premium' | 'Extra Legroom'; chargePkr: number; position: 'window' | 'middle' | 'aisle' }[];
}[] {
  if (cabinClass === 'Business') {
    const letters = ['A', 'C', 'D', 'F'];
    return [1, 2, 3, 4].map((row) => ({
      row,
      seats: letters.map((letter) => ({
        seatNumber: `${row}${letter}`,
        category: row === 1 ? 'Extra Legroom' : 'Premium',
        chargePkr: row === 1 ? 8500 : 0,
        position: letter === 'A' || letter === 'F' ? 'window' : 'aisle',
      })),
    }));
  }

  if (cabinClass === 'Premium Economy') {
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    return [6, 7, 8, 9, 10].map((row) => ({
      row,
      seats: letters.map((letter) => ({
        seatNumber: `${row}${letter}`,
        category: row === 6 ? 'Extra Legroom' : row <= 8 ? 'Premium' : 'Standard',
        chargePkr: row === 6 ? 6000 : row <= 8 ? 3000 : 0,
        position: letter === 'A' || letter === 'F' ? 'window' : letter === 'C' || letter === 'D' ? 'aisle' : 'middle',
      })),
    }));
  }

  // Economy
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  return [11, 12, 14, 15, 16, 17, 18, 19, 20, 21].map((row) => ({
    row,
    seats: letters.map((letter) => {
      const isExit = row === 14;
      const isFront = row === 11 || row === 12;
      return {
        seatNumber: `${row}${letter}`,
        category: isExit ? 'Extra Legroom' : isFront ? 'Premium' : 'Standard',
        chargePkr: isExit ? 4500 : isFront ? 2500 : 0,
        position: letter === 'A' || letter === 'F' ? 'window' : letter === 'C' || letter === 'D' ? 'aisle' : 'middle',
      };
    }),
  }));
}

export function getBaggageOptionsForAirline(airline: Airline, cabinClass: CabinClass): BaggageSelection[] {
  const includedKg =
    cabinClass === 'Business'
      ? airline.checkedBaggageBusinessKg
      : cabinClass === 'Premium Economy'
        ? airline.checkedBaggagePremiumKg
        : airline.checkedBaggageEconomyKg;

  return [
    {
      type: 'none',
      label: `Cabin only (${airline.cabinBaggageKg} kg hand carry, no extra checked bag)`,
      extraWeightKg: 0,
      pricePerPassengerPkr: 0,
    },
    {
      type: 'included',
      label: `With included baggage (${airline.cabinBaggageKg} kg cabin + ${includedKg} kg checked)`,
      extraWeightKg: 0,
      pricePerPassengerPkr: 0,
    },
    {
      type: 'additional',
      label: `Additional +10 kg checked baggage (${includedKg + 10} kg total)`,
      extraWeightKg: 10,
      pricePerPassengerPkr: airline.extraBag10KgPkr,
    },
    {
      type: 'additional',
      label: `Additional +20 kg checked baggage (${includedKg + 20} kg total)`,
      extraWeightKg: 20,
      pricePerPassengerPkr: airline.extraBag20KgPkr,
    },
  ];
}

export function calculateFareBreakdown(params: {
  outboundFlight: Flight | null;
  returnFlight: Flight | null;
  outboundAirline?: Airline;
  returnAirline?: Airline;
  cabinClass: CabinClass;
  adults: number;
  children: number;
  refundability: RefundabilityOption;
  baggage: BaggageSelection;
  outboundSeats: SeatSelection[];
  returnSeats: SeatSelection[];
  paymentMethod: PaymentMethod;
  taxConfig: TaxConfig;
}): FareBreakdown {
  const {
    outboundFlight,
    returnFlight,
    outboundAirline,
    returnAirline,
    cabinClass,
    adults,
    children,
    refundability,
    baggage,
    outboundSeats,
    returnSeats,
    paymentMethod,
    taxConfig,
  } = params;

  const totalPassengers = adults + children;

  const outboundBaseAdultPkr = outboundFlight ? outboundFlight.baseFaresPkr[cabinClass] : 0;
  const outboundBaseChildPkr = outboundFlight
    ? Math.round(outboundBaseAdultPkr * outboundFlight.childFareFactor)
    : 0;

  const returnBaseAdultPkr = returnFlight ? returnFlight.baseFaresPkr[cabinClass] : 0;
  const returnBaseChildPkr = returnFlight
    ? Math.round(returnBaseAdultPkr * returnFlight.childFareFactor)
    : 0;

  const baseFareTotalPkr =
    outboundBaseAdultPkr * adults +
    outboundBaseChildPkr * children +
    returnBaseAdultPkr * adults +
    returnBaseChildPkr * children;

  const refundablePerPaxOutbound =
    refundability === 'refundable' && outboundAirline ? outboundAirline.refundableSurchargePkr : 0;
  const refundablePerPaxReturn =
    refundability === 'refundable' && returnFlight && returnAirline
      ? returnAirline.refundableSurchargePkr
      : 0;
  const refundableChargePkr = (refundablePerPaxOutbound + refundablePerPaxReturn) * totalPassengers;

  // Additional baggage charged per passenger (and per leg if round-trip)
  const legs = returnFlight ? 2 : 1;
  const baggageChargePkr = baggage.pricePerPassengerPkr * totalPassengers * legs;

  const seatChargePkr =
    outboundSeats.reduce((sum, s) => sum + s.chargePkr, 0) +
    returnSeats.reduce((sum, s) => sum + s.chargePkr, 0);

  const eligibleSubtotalPkr = baseFareTotalPkr + refundableChargePkr + baggageChargePkr + seatChargePkr;

  const taxApplies = taxConfig.isActive && taxConfig.applicableMethods.includes(paymentMethod);
  const taxRatePercent = taxApplies ? taxConfig.ratePercent : 0;
  const localCardTaxPkr = taxApplies ? Math.round((eligibleSubtotalPkr * taxConfig.ratePercent) / 100) : 0;
  const finalAmountPkr = eligibleSubtotalPkr + localCardTaxPkr;

  return {
    outboundBaseAdultPkr,
    outboundBaseChildPkr,
    returnBaseAdultPkr,
    returnBaseChildPkr,
    baseFareTotalPkr,
    refundableChargePkr,
    baggageChargePkr,
    seatChargePkr,
    eligibleSubtotalPkr,
    taxRatePercent,
    taxApplies,
    localCardTaxPkr,
    finalAmountPkr,
    totalPassengers,
  };
}
