import { useEffect, useState, useCallback } from "react";

/**
 * useAuth — 현재 로그인 사용자 상태를 관리하는 훅.
 * 앱 초기화 시 /api/auth/me를 호출해 로그인 여부를 확인한다.
 */
export default function useAuth() {
  const [user, setUser] = useState(undefined); // undefined = 로딩 중
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { credentials: "include" });
      const data = await res.json();
      setUser(data.user ?? null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    setUser(null);
  }, []);

  return { user, loading, refetch, logout };
}
