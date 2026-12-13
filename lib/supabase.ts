import { createClient } from '@supabase/supabase-js';

export const createSupabaseClient = (
  getToken: () => Promise<string | null>
) => {
  return createClient(
    process.env.EXPO_PUBLIC_SUPABASE_URL!,
    process.env.EXPO_PUBLIC_SUPABASE_KEY!,
    {
      accessToken: getToken,
    }
  );
};