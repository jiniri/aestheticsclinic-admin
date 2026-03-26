// ─── Generic Supabase data hooks ───────────────────────────
import { useState, useEffect, useCallback } from "react";
import { supabase, isSupabaseReady } from "./supabase";

export function useQuery(queryFn, deps = []) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const run = useCallback(async () => {
    if (!isSupabaseReady) { setLoading(false); return; }
    setLoading(true);
    try {
      const result = await queryFn();
      setData(result);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => { run(); }, [run]);
  return { data, loading, error, refetch: run };
}

export async function sbFetch(promise) {
  const { data, error } = await promise;
  if (error) throw new Error(error.message);
  return data;
}
