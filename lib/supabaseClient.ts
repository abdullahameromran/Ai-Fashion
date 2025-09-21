import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://qegrqzqfgunpneicjmui.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFlZ3JxenFmZ3VucG5laWNqbXVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg0ODE3MDAsImV4cCI6MjA3NDA1NzcwMH0.lQCedUVHilI3X8mouZVA9QHcI2RN1M7jlFnM7q4o8cY';

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase URL and Anon Key are required.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
