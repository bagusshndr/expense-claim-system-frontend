const TOKEN_KEY = "ec_token";
const PROFILE_KEY = "ec_profile";

export const auth = {
  save(token: string, profile: any) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  },
  token(): string | null { return localStorage.getItem(TOKEN_KEY); },
  profile(): any | null {
    const s = localStorage.getItem(PROFILE_KEY);
    return s ? JSON.parse(s) : null;
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(PROFILE_KEY);
  },
  isAuthenticated(): boolean { return !!auth.token(); },
  hasRole(role: string): boolean {
    const p = auth.profile(); if (!p?.roles) return false;
    return p.roles.includes(role);
  }
};
