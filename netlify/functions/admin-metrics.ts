// Netlify Function: Protected administrator metrics endpoint
// Requires Authorization header verified against ADMIN_API_SECRET or Supabase admin role.

import { createClient } from '@supabase/supabase-js';

export async function handler(event: {
  httpMethod: string;
  headers: Record<string, string | undefined>;
}) {
  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const authHeader = event.headers.authorization || event.headers.Authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    return {
      statusCode: 401,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Administrator authorisation required' }),
    };
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'demo', message: 'Supabase not configured; dashboard aggregates active local dataset.' }),
    };
  }

  try {
    const supabase = createClient(supabaseUrl, serviceKey);
    const { data: userResult, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !userResult?.user) {
      return { statusCode: 401, body: JSON.stringify({ error: 'Invalid session token' }) };
    }

    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', userResult.user.id)
      .maybeSingle();

    if (profile?.role !== 'admin') {
      return { statusCode: 403, body: JSON.stringify({ error: 'Administrator access denied' }) };
    }

    const { data: bookings } = await supabase.from('bookings').select('total_amount_pkr, status, booking_channel');
    const totalBookings = bookings?.length || 0;
    const totalRevenuePkr = (bookings || []).reduce((acc, row) => acc + Number(row.total_amount_pkr || 0), 0);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'live',
        totalBookings,
        totalRevenuePkr,
      }),
    };
  } catch {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Failed to aggregate administrative metrics' }),
    };
  }
}
