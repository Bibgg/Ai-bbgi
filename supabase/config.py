# Supabase Database Configuration for Ai-bbgi
# Usage: supabase init

# Create Supabase project
supabase init Ai-bbgi

# Create database schema
supabase db create ringtones

# Create table ringtones
supabase db create ringtones

# Create table devices
supabase db create devices

# Create table users
supabase db create users

# Connect to Supabase CLI
supabase connect Ai-bbgi

# Set up environment variables
supabase env set SUPABASE_URL

# Run migrations
supabase db migrate --up