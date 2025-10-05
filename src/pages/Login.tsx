import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { auth } from "../lib/auth";
import type { AuthTokenDto, LoginDto } from "../types/dto";

export default function Login() {
  const [email, setEmail] = useState("admin@demo.com");
  const [password, setPassword] = useState("P@ssw0rd!");
  const [error, setError] = useState<string | null>(null);
  const nav = useNavigate();
  const loc = useLocation() as any;
  const from = loc.state?.from?.pathname || "/";

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    try {
      const payload: LoginDto = { email, password };
      const { data } = await api.post<AuthTokenDto>("/api/auth/login", payload);
      auth.save(data.accessToken, data);
      nav(from, { replace: true });
    } catch (err: any) {
      setError(err?.response?.status === 401 ? "Invalid credentials" : "Login failed");
    }
  }

  return (
    <form onSubmit={submit} style={{ maxWidth: 360, margin: "64px auto" }}>
      <h2>Login</h2>
      <label>Email</label>
      <input value={email} onChange={(e)=>setEmail(e.target.value)} required />
      <label>Password</label>
      <input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} required />
      {error && <p style={{ color: "red" }}>{error}</p>}
      <button type="submit">Sign in</button>
    </form>
  );
}
