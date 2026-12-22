import { createClient } from "@supabase/supabase-js";

export const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_KEY!);
export const money = (n: number, c: string) =>
  new Intl.NumberFormat("en", { style: "currency", currency: c, maximumFractionDigits: 2 }).format(n);
