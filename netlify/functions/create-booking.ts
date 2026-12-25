// Netlify Function: Secure booking creation & PNR issuance
// Uses SUPABASE_SERVICE_ROLE_KEY exclusively on the server side. Never stores raw card numbers or CVV.

import { createClient } from '@supabase/supabase-js';
import crypto from 'node:crypto';

export async function handler(event: { httpMethod: string; body: string | null }) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  try {
    const body = JSON.parse(event.body || '{}');

    // Strip any accidental card PAN/CVV fields before processing
    delete body.cardNumber;
    delete body.cvv;
    delete body.card_number;

    const pnr = `MS${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceKey) {
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'demo',
          bookingReference: pnr,
          status: 'Confirmed',
          createdAt: new Date().toISOString(),
        }),
      };
    }

    const supabase = createClient(supabaseUrl, serviceKey);

    // Server-side tax verification
    const subtotal = Math.max(0, Number(body.eligibleSubtotalPkr) || 0);
    const isCard = body.paymentMethod === 'Credit Card' || body.paymentMethod === 'Debit Card';
    const { data: taxRule } = await supabase
      .from('tax_configuration')
      .select('rate_percent')
      .eq('rule_key', 'local_card_tax')
      .maybeSingle();

    const ratePercent = isCard ? Number(taxRule?.rate_percent ?? 10) : 0;
    const taxAmount = Math.round((subtotal * ratePercent) / 100);
    const finalTotal = subtotal + taxAmount;

    const { data: booking, error } = await supabase
      .from('bookings')
      .insert({
        booking_reference: pnr,
        trip_type: body.tripType === 'round-trip' ? 'round-trip' : 'one-way',
        outbound_flight_id: body.outboundFlightId,
        outbound_date: body.outboundDate,
        return_flight_id: body.returnFlightId || null,
        return_date: body.returnDate || null,
        cabin_class: body.cabinClass,
        refundability: body.refundability,
        booking_channel: 'Website',
        baggage_option_label: body.baggageOptionLabel,
        base_fare_total_pkr: Math.max(0, Number(body.baseFareTotalPkr) || 0),
        refundable_charge_pkr: Math.max(0, Number(body.refundableChargePkr) || 0),
        baggage_charge_pkr: Math.max(0, Number(body.baggageChargePkr) || 0),
        seat_charge_pkr: Math.max(0, Number(body.seatChargePkr) || 0),
        eligible_subtotal_pkr: subtotal,
        local_card_tax_pkr: taxAmount,
        total_amount_pkr: finalTotal,
        contact_email: String(body.contactEmail || ''),
        contact_phone: String(body.contactPhone || ''),
        status: 'Confirmed',
      })
      .select('id, booking_reference, total_amount_pkr, local_card_tax_pkr, status')
      .single();

    if (error) {
      throw error;
    }

    return {
      statusCode: 201,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'live', booking }),
    };
  } catch {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Booking creation failed. Please verify seat availability and try again.' }),
    };
  }
}
