/** Records a check-in (QR at the stall) with the amount spent. */
export async function createCheckin(
  businessId: string,
  amount: number,
): Promise<{ ok: true; distinctCount: number; required: number } | { ok: false; error: 'duplicate' | 'auth' | 'unknown' }> {
  // TODO(sprint 4): insert into checkins (Postgres 23505 -> 'duplicate', no session -> 'auth')
  // and recount distinct stalls this month.
  void businessId
  void amount
  return { ok: true, distinctCount: 2, required: 3 }
}
