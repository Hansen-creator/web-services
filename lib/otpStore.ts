// src/lib/otpStore.ts

const globalForOtp = globalThis as unknown as {
  otpStorage: Map<string, string>;
};

if (!globalForOtp.otpStorage) {
  globalForOtp.otpStorage = new Map<string, string>();
}

export const otpStorage = globalForOtp.otpStorage;