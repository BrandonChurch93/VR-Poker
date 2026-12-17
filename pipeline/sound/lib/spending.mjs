// A former planning ceiling and an unfinished order do not authorize another purchase.
// No CLI option can open the real queue. Dry runs never reach the POST boundary.
export function requirePaidCalls(policy) {
  const { paidCallsOpen, authorizedCredits, cap } = policy ?? {};
  if (paidCallsOpen !== true || !Number.isSafeInteger(authorizedCredits) || authorizedCredits <= 0 ||
      !Number.isSafeInteger(cap) || cap <= 0 || cap > authorizedCredits) {
    console.error("Paid generation is disabled for VR Poker. Nothing was bought.");
    process.exit(7);
  }
}
