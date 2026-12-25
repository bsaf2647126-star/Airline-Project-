// Netlify Function: Seat availability validation
// Prevents duplicate seat reservations by checking Supabase seat_reservations when configured.

import { createClient } from '@supabase/supabase-js';

export async function handler(event: {
  httpMethod: string;
  queryStringParameters?: Record<string, string | undefined>;
}) {
  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const flightId = event.queryStringParameters?.flightId?.trim();
  const travelDate = event.queryStringParameters?.travelDate?.trim();

  if (!flightId || !travelDate) {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'flightId and travelDate query parameters are required' }),
    };
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'demo',
        flightId,
        travelDate,
        reservedSeats: [],
        message: 'Supabase service credentials not set; client-side inventory validation active.',
      }),
    };
  }

  try {
    const supabase = createClient(supabaseUrl, serviceKey);
    const { data, error } = await supabase
      .from('seat_reservations')
      .select('seat_number')
      .eq('flight_id', flightId)
      .eq('travel_date', travelDate);

    if (error) {
      throw error;
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'live',
        flightId,
        travelDate,
        reservedSeats: (data || []).map((row: { seat_number: string }) => row.seat_number),
      }),
    };
  } catch {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Unable to validate seat availability' }),
    };
  }
}
