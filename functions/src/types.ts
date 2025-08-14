export interface Tenant {
  id: string;
  name: string;
  timezone: string;
  address: string;
  geofence: {
    center: {
      lat: number;
      lon: number;
    };
    radiusM: number;
  };
}

export interface Policy {
  id: string;
  geofenceRadiusM: number;
  gpsAccuracyMaxM: number;
  allowOffsite: boolean;
  requireJustification: boolean;
  rounding: {
    enabled: boolean;
    toMinutes: number;
  };
  minBreakPerShiftM: number;
  maxShiftHours: number;
  lateToleranceM: number;
}

export interface User {
  id: string;
  role: 'admin' | 'employee' | 'manager';
  personal: {
    name: string;
    email: string;
    phone: string;
  };
  employment: {
    active: boolean;
    policyId: string;
  };
  consents: {
    location: boolean;
    date: Date;
  };
  deviceBinding?: {
    deviceId: string;
    boundAt: Date;
  };
}

export type EventType = 'CHECK_IN' | 'BREAK_START' | 'BREAK_END' | 'CHECK_OUT';

export interface Event {
  id?: string;
  userId: string;
  type: EventType;
  serverTime: Date;
  client: {
    lat: number;
    lon: number;
    accuracyM: number;
    capturedAt: string;
    deviceId: string;
  };
  locationStatus: 'ONSITE' | 'OFFSITE' | 'UNKNOWN';
  status: 'OK' | 'PENDING' | 'REJECTED';
  reason?: string;
  anomalies?: {
    longShift: boolean;
    lowAccuracy: boolean;
  };
  shiftId?: string;
}

export interface Shift {
  id?: string;
  userId: string;
  startEventId: string;
  endEventId?: string;
  totalMinutes?: number;
  breaksMinutes?: number;
  status: 'OPEN' | 'CLOSED';
}

export interface Report {
  id?: string;
  period: {
    from: Date;
    to: Date;
  };
  aggregates: Array<{
    userId: string;
    totalMinutes: number;
    breaksMinutes: number;
    overtimeMinutes: number;
    offsiteCount: number;
  }>;
}

export interface Audit {
  id?: string;
  actorUserId: string;
  action: string;
  target: {
    collection: string;
    id: string;
  };
  before?: any;
  after?: any;
  ts: Date;
}