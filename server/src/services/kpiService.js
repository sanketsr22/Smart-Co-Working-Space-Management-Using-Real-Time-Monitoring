const { query } = require('../db/pool');

async function getPlatformKpis() {
  const [usersRes, searchesRes, bookingsRes, matchRes, reviewsRes] = await Promise.all([
    query('SELECT COUNT(*)::int AS registered_users FROM users WHERE is_active = TRUE'),
    query('SELECT COUNT(*)::int AS total_searches FROM search_events'),
    query(`
      SELECT
        COUNT(*)::int AS total_bookings,
        COUNT(*) FILTER (WHERE status != 'cancelled')::int AS active_bookings,
        COUNT(*) FILTER (WHERE status = 'completed')::int AS completed_bookings,
        COALESCE(SUM(total_due) FILTER (WHERE status != 'cancelled'), 0)::int AS booked_volume
      FROM bookings
    `),
    query(`
      SELECT
        COUNT(*)::int AS match_runs,
        COALESCE(ROUND(AVG(top_score)::numeric, 1), 0)::float AS avg_match_score
      FROM smart_match_logs
      WHERE top_score IS NOT NULL
    `),
    query(`
      SELECT
        COUNT(*)::int AS review_count,
        COALESCE(ROUND(AVG(score)::numeric, 2), 4.8)::float AS avg_score
      FROM reviews
    `)
  ]);

  const registeredUsers = usersRes.rows[0]?.registered_users ?? 0;
  const totalSearches = searchesRes.rows[0]?.total_searches ?? 0;
  const totalBookings = bookingsRes.rows[0]?.total_bookings ?? 0;
  const activeBookings = bookingsRes.rows[0]?.active_bookings ?? 0;
  const completedBookings = bookingsRes.rows[0]?.completed_bookings ?? 0;
  const bookedVolume = bookingsRes.rows[0]?.booked_volume ?? 0;
  const matchRuns = matchRes.rows[0]?.match_runs ?? 0;
  const avgMatchScore = Number(matchRes.rows[0]?.avg_match_score ?? 0);
  const reviewCount = reviewsRes.rows[0]?.review_count ?? 0;
  const satisfactionOutOf5 = Number(reviewsRes.rows[0]?.avg_score ?? 4.8);

  const conversionRate =
    totalSearches > 0
      ? Number(Math.min(100, (activeBookings / totalSearches) * 100).toFixed(1))
      : 0;
  const completionRate =
    totalBookings > 0
      ? Number(((completedBookings / totalBookings) * 100).toFixed(1))
      : 0;
  const satisfactionPct = Number(((satisfactionOutOf5 / 5) * 100).toFixed(1));

  return {
    registeredUsers,
    searchToBookingConversionRate: conversionRate,
    totalSearches,
    activeBookings,
    avgMatchAccuracyScore: avgMatchScore,
    matchRuns,
    bookingCompletionRate: completionRate,
    completedBookings,
    totalBookings,
    bookedVolume,
    userSatisfactionScore: satisfactionOutOf5,
    userSatisfactionPct: satisfactionPct,
    reviewCount
  };
}

module.exports = { getPlatformKpis };
