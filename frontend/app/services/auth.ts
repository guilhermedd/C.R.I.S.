import { supabase } from "../lib/supabase";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";

function normalizeUsername(username: string) {
  const normalized = username.trim().toLowerCase();

  if (!/^[a-z0-9_]{3,24}$/.test(normalized)) {
    throw new Error("Nome de usuário inválido");
  }

  return normalized;
}

function usernameToEmail(username: string) {
  return `${normalizeUsername(username)}@rpg.example.com`;
}

// Criar conta
export async function signUp(
  username: string,
  password: string
) {
  const { data, error } = await supabase.auth.signUp({
    email: usernameToEmail(username),
    password,
    options: {
      data: {
        username: normalizeUsername(username),
      },
    },
  });

  if (error) throw error;

  return data;
}

// Entrar na conta
export async function signIn(
  username: string,
  password: string
) {
  const { data, error } =
    await supabase.auth.signInWithPassword({
      email: usernameToEmail(username),
      password,
    });

  if (error) throw error;

  return data;
}

// Sair da conta
export async function signOut() {
  const { error } = await supabase.auth.signOut();

  if (error) throw error;
}

// Buscar usuário autenticado
export async function getUser() {
  const { data, error } = await supabase.auth.getUser();

  if (error) throw error;

  return data.user;
}

// Buscar perfil do usuário
export async function getProfile() {
  const user = await getUser();

  if (!user) {
    throw new Error("Usuário não autenticado");
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, created_at")
    .eq("id", user.id)
    .single();

  if (error) throw error;

  return data;
}

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
        setLoading(false);
      });

    return () => subscription.unsubscribe();
  }, []);

  return {
    session,
    user: session?.user ?? null,
    isLoggedIn: session !== null,
    loading,
  };
}

// Só controla o que aparece na tela; quem garante a permissão é o RLS do banco
export function useIsAdmin() {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id ?? null;
  const [result, setResult] = useState<{ userId: string; isAdmin: boolean } | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    async function check(id: string) {
      const { data, error } = await supabase.rpc("is_admin");
      if (error) console.error("Erro ao verificar administrador:", error);
      if (!cancelled) setResult({ userId: id, isAdmin: !error && data === true });
    }

    void check(userId);
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const checked = result !== null && result.userId === userId;

  return {
    isAdmin: checked && result.isAdmin,
    loading: authLoading || (userId !== null && !checked),
  };
}
