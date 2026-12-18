// middleware.ts reads adminToken / tenantToken cookies to guard /admin and /tenant.
const COOKIE_NAMES = ["adminToken", "tenantToken"] as const;
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export function setRoleCookie(role: string, token: string) {
  if (typeof document === "undefined") return;
  clearRoleCookies();
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${role}Token=${token}; Path=/; Max-Age=${MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
}

export function clearRoleCookies() {
  if (typeof document === "undefined") return;
  for (const name of COOKIE_NAMES) {
    document.cookie = `${name}=; Path=/; Max-Age=0`;
  }
}
