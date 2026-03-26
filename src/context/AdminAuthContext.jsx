import { createContext, useContext, useState, useEffect } from "react";
import { supabase, isSupabaseReady } from "../lib/supabase";

const AdminAuthContext = createContext(null);
export const useAdminAuth = () => useContext(AdminAuthContext);

const MOCK_ADMINS = [
  { email: "admin@lumiere.com", password: "admin123", name: "Clinic Admin", role: "admin" },
];

export function AdminAuthProvider({ children }) {
  const [admin,   setAdmin]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [err,     setErr]     = useState("");

  useEffect(() => {
    if (!isSupabaseReady) {
      try {
        const stored = JSON.parse(sessionStorage.getItem("lumiere_admin") || "null");
        setAdmin(stored);
      } catch {}
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) resolveProfile(session.user);
      else setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) resolveProfile(session.user);
      else { setAdmin(null); setLoading(false); }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  async function resolveProfile(user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("id, name, email, role, avatar_url")
      .eq("id", user.id)
      .single();

    if (profile && (profile.role === "admin" || profile.role === "staff")) {
      setAdmin(profile);
    } else {
      setAdmin(null);
      await supabase.auth.signOut();
      setErr("You do not have admin access.");
    }
    setLoading(false);
  }

  const login = async (email, password) => {
    setErr("");
    if (!isSupabaseReady) {
      const found = MOCK_ADMINS.find(a => a.email === email && a.password === password);
      if (!found) { setErr("Invalid email or password."); return false; }
      setAdmin(found);
      sessionStorage.setItem("lumiere_admin", JSON.stringify(found));
      return true;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setErr(error.message); return false; }
    return true;
  };

  const logout = async () => {
    if (isSupabaseReady) await supabase.auth.signOut();
    sessionStorage.removeItem("lumiere_admin");
    setAdmin(null);
  };

  return (
    <AdminAuthContext.Provider value={{ admin, login, logout, err, loading }}>
      {children}
    </AdminAuthContext.Provider>
  );
}
