import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://avczxklclzmpoymbplkd.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF2Y3p4a2xjbHptcG95bWJwbGtkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg2MzcyNjYsImV4cCI6MjA5NDIxMzI2Nn0.AtDnM4FcWpE4MAwTAj5lZG8GMUn9tX9Q0WIzx5hJ_fk';

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
)