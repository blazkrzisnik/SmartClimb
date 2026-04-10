import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://tuiqhzoydphgfkvbnfme.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR1aXFoem95ZHBoZ2ZrdmJuZm1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUwNzMxOTAsImV4cCI6MjA5MDY0OTE5MH0.9radaFD4ihPZYBmrbuOGiAF8nPzsxJfSexvIqjVoNiM';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);