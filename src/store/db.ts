import { createClient, SupabaseClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { env } from '../config/env';
import { OtpRecord } from '../types/auth';
import {
  Driver,
  PlatformSettings,
  PromoCode,
  RiderUser,
  SupportTicket,
  Transaction,
  Vehicle,
} from '../types/entities';
import { Ride } from '../types/ride';

export interface DatabaseSchema {
  users: RiderUser[];
  drivers: Driver[];
  vehicles: Vehicle[];
  rides: Ride[];
  transactions: Transaction[];
  promos: PromoCode[];
  tickets: SupportTicket[];
  otps: OtpRecord[];
  settings: PlatformSettings;
}

const DEFAULT_SETTINGS: PlatformSettings = {
  platformName: 'AeroCab',
  supportEmail: 'support@aerocab.app',
  defaultCity: 'Bengaluru',
  commissionPercent: 15,
  maxSurge: 1.8,
  fares: {
    Bike: { baseFare: 20, perKm: 6, perMin: 1, cancelFee: 15 },
    Auto: { baseFare: 30, perKm: 11, perMin: 1.5, cancelFee: 25 },
    Cab: { baseFare: 60, perKm: 15, perMin: 2, cancelFee: 40 },
  },
};

const COLLECTION_KEYS: (keyof DatabaseSchema)[] = [
  'users',
  'drivers',
  'vehicles',
  'rides',
  'transactions',
  'promos',
  'tickets',
  'otps',
  'settings',
];

function createEmptyDb(): DatabaseSchema {
  return {
    users: [],
    drivers: [],
    vehicles: [],
    rides: [],
    transactions: [],
    promos: [],
    tickets: [],
    otps: [],
    settings: DEFAULT_SETTINGS,
  };
}

class HybridStore {
  private filePath: string;
  private supabase: SupabaseClient | null = null;
  public mode: 'supabase' | 'json' = 'json';
  public data: DatabaseSchema;

  constructor(filePath: string) {
    this.filePath = path.resolve(filePath);
    if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
      this.supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      this.mode = 'supabase';
    }
    this.data = this.loadLocal();
  }

  private loadLocal(): DatabaseSchema {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
        return {
          ...createEmptyDb(),
          ...parsed,
          settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
        };
      }
    } catch (err) {
      console.warn('[db] Local load failed, starting fresh:', err);
    }
    return createEmptyDb();
  }

  public async init(): Promise<void> {
    if (!this.supabase) {
      console.log('[db] Running with local JSON store');
      return;
    }

    const { data: rows, error } = await this.supabase
      .from('aerocab_store')
      .select('key, data');

    if (error) {
      console.error('[db] Supabase init error:', error.message);
      throw error;
    }

    if (rows && rows.length > 0) {
      const next = createEmptyDb();
      for (const row of rows) {
        const key = row.key as keyof DatabaseSchema;
        if (COLLECTION_KEYS.includes(key)) {
          if (key === 'settings') {
            next.settings = { ...DEFAULT_SETTINGS, ...(row.data as Partial<PlatformSettings>) };
          } else {
            (next as unknown as Record<string, unknown>)[key] = row.data;
          }
        }
      }
      this.data = next;
      console.log(`[db] Hydrated ${rows.length} collections from Supabase PostgreSQL`);
    } else {
      await this.syncToSupabase();
      console.log('[db] Seeded empty collections into Supabase PostgreSQL');
    }
  }

  private async syncToSupabase(): Promise<void> {
    if (!this.supabase) return;
    const now = new Date().toISOString();
    const payload = COLLECTION_KEYS.map((key) => ({
      key,
      data: this.data[key],
      updated_at: now,
    }));
    const { error } = await this.supabase
      .from('aerocab_store')
      .upsert(payload, { onConflict: 'key' });
    if (error) {
      console.error('[db] Supabase sync error:', error.message);
    }
  }

  public getSupabaseClient(): SupabaseClient | null {
    return this.supabase;
  }

  public save(): void {
    if (this.supabase) {
      void this.syncToSupabase();
      return;
    }
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const tmp = `${this.filePath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.data, null, 2), 'utf8');
    fs.renameSync(tmp, this.filePath);
  }
}

export const db = new HybridStore(env.DATA_FILE);
