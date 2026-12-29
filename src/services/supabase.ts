import { createClient } from '@supabase/supabase-js'

// The publishable key is meant to be public; row level security protects the data.
export const db = createClient('https://osffwbsularroemdgjgh.supabase.co', 'sb_publishable_QqLIdHrDNj2d5UkQc0gQIQ_UgwxpJXV')
