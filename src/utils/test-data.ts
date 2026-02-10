import * as crypto from 'crypto';

/**
 * Utility helpers for generating dynamic test data.
 */
export class TestData {
  /** Generate a unique string with an optional prefix. */
  static uniqueId(prefix = 'test'): string {
    return `${prefix}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  }

  /** Generate a random email address. */
  static randomEmail(domain = 'testmail.com'): string {
    return `user_${crypto.randomBytes(4).toString('hex')}@${domain}`;
  }

  /** Generate a random string of given length. */
  static randomString(length = 10): string {
    const chars = 'abcdefghijklmnopqrstuvwxyz';
    return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  }

  /** Generate a random integer in range [min, max). */
  static randomInt(min = 0, max = 100): number {
    return Math.floor(Math.random() * (max - min)) + min;
  }

  /** Generate a random phone number. */
  static randomPhone(): string {
    const area = TestData.randomInt(200, 999);
    const prefix = TestData.randomInt(200, 999);
    const line = TestData.randomInt(1000, 9999);
    return `${area}-${prefix}-${line}`;
  }

  /** Create a deep clone of a JSON-serializable object. */
  static clone<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj));
  }
}
