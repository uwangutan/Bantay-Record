export function toPlainLanguageError(
  err: unknown,
  fallback = 'Something went wrong. Please try again.'
): string {
  const raw = err instanceof Error ? err.message : typeof err === 'string' ? err : '';
  const msg = raw.trim();
  if (!msg) return fallback;

  const lower = msg.toLowerCase();

  // Firebase Auth errors
  if (lower.includes('auth/popup-closed-by-user') || lower.includes('auth/cancelled-popup-request')) {
    return 'Sign-in was canceled before finishing. Please try again and select your approved Google account.';
  }
  if (lower.includes('auth/popup-blocked')) {
    return 'Your browser blocked the Google sign-in window. Please allow pop-ups for this site and try again.';
  }
  if (lower.includes('auth/unauthorized-domain')) {
    return 'This website address is not authorized for Google sign-in yet. Please ask the Super Admin to add it.';
  }
  if (lower.includes('auth/user-disabled')) {
    return 'This Google account has been disabled. Please contact the Super Admin.';
  }
  if (lower.includes('auth/network-request-failed') || lower === 'failed to fetch') {
    return 'Unable to connect to the server right now. Please check your internet connection and try again.';
  }
  if (lower.includes('auth/')) {
    return 'Google sign-in could not be completed. Please try again or contact the Super Admin.';
  }

  // Auth / RBAC errors
  if (
    lower.includes('public registration is disabled') ||
    lower.includes('not been provisioned') ||
    lower.includes('access denied')
  ) {
    return 'Access denied: Your Google account has not been invited or its access was revoked by the Super Admin.';
  }
  if (
    lower.includes('invalid or expired firebase') ||
    lower.includes('authentication required') ||
    lower.includes('(401)')
  ) {
    return 'Your sign-in session has expired. Please sign in again with your approved Google account.';
  }
  if (lower.includes('super admin privileges required')) {
    return 'Only a Super Admin can perform this action.';
  }

  // Document scraping / extraction / network errors
  if (lower.includes('15 mb') || lower.includes('(413)')) {
    return 'The linked document is larger than the 15 MB limit. Please paste a shorter text excerpt manually.';
  }
  if (lower.includes('scanned-image pdf')) {
    return 'This PDF appears to be a scanned image with no readable text. Please copy and paste the relevant excerpt manually.';
  }
  if (lower.includes('cloudflare') || lower.includes('bot challenge') || lower.includes('sparse client-rendered')) {
    return 'The source website blocked automated reading or requires a browser to load. Please copy and paste the text excerpt manually.';
  }
  if (lower.includes('no archived wayback machine fallback') || lower.includes('source url returned http')) {
    return 'The linked webpage could not be reached right now and no archived copy was found. Please check the link or paste the text excerpt manually.';
  }
  if (lower.includes('failed to fetch primary source url')) {
    return 'Could not download the webpage from that link. Please check that the web address is correct or paste the text excerpt manually.';
  }
  if (lower.includes('gemini_api_key')) {
    return 'The automated extraction tool is not configured on the server yet. Please contact the administrator.';
  }
  if (lower.includes('non-public ip') || lower.includes('public https://')) {
    return 'Please provide a valid public web address starting with https://.';
  }

  // Strip raw technical prefixes like "Request failed (500)" or "Error: "
  if (/^request failed \(\d+\)$/i.test(msg)) {
    return fallback;
  }

  return msg
    .replace(/^Firebase:\s*Error\s*\([^)]+\)\.?\s*/i, '')
    .replace(/\s*\(HTTP\s*\d+\)/gi, '')
    .trim() || fallback;
}
