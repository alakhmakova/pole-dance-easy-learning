// Connection to the Supabase project. The URL and the publishable key come from .env.local (Vercel: Environment Variables).
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
);