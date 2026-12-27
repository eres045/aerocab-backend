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

class JsonStore {
  private filePath: string;
  public data: DatabaseSchema;

  constructor(filePath: string) {
    this.filePath = path.resolve(filePath);
    this.data = this.load();
  }

  private load(): DatabaseSchema {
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
      console.warn('[db] Could not read store file, starting fresh:', err);
    }
    return createEmptyDb();
  }

  public save(): void {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const tmp = `${this.filePath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.data, null, 2), 'utf8');
    fs.renameSync(tmp, this.filePath);
  }
}

export const db = new JsonStore(env.DATA_FILE);
