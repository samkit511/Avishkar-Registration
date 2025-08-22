import { readFileSync, existsSync } from 'fs';
import { createClient } from '@supabase/supabase-js';

function loadDotEnv(dotenvPath = '.env') {
  if (!existsSync(dotenvPath)) return;
  const content = readFileSync(dotenvPath, 'utf-8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let value = trimmed.slice(eqIdx + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith('\'') && value.endsWith('\''))) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

async function main() {
  loadDotEnv('.env');
  const url = process.env.VITE_SUPABASE_URL;
  const anon = process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !anon) {
    console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env');
    process.exit(1);
  }

  const supabase = createClient(url, anon);
  try {
    // Make a lightweight request to verify connectivity and auth.
    const { data, error } = await supabase.from('campuses').select('*').limit(1);
    if (error) {
      console.error('Supabase connection failed:', error.message);
      process.exit(2);
    }
    console.log('Supabase connection OK. Sample data length:', Array.isArray(data) ? data.length : 0);
    process.exit(0);
  } catch (e) {
    console.error('Supabase request threw:', e?.message || e);
    process.exit(3);
  }
}

main();
