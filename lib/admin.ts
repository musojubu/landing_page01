import 'server-only';
import type { User } from '@supabase/supabase-js';
import { env } from '@/lib/env';

export const isAdmin = (user: User | null) => !!user?.email && env.adminEmails.includes(user.email.toLowerCase());
