/**
 * Unified ID generation strategy
 * IDs must be unique across frontend and backend
 */

/**
 * Generate a unique concept ID
 * Format: timestamp_randomString
 * Example: "1704067200000_a1b2c3d4e"
 * 
 * This format ensures:
 * - Uniqueness: timestamp + random string
 * - Sortability: chronological order
 * - Collision resistance: random component
 */
export function generateConceptId(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 11);
  return `${timestamp}_${random}`;
}

/**
 * Validate concept ID format
 */
export function isValidConceptId(id: string): boolean {
  // Format: timestamp_randomString
  const pattern = /^\d+_[a-z0-9]+$/;
  return pattern.test(id) && id.length > 10;
}

/**
 * Extract timestamp from concept ID
 */
export function getConceptIdTimestamp(id: string): number | null {
  const match = id.match(/^(\d+)_/);
  return match ? parseInt(match[1], 10) : null;
}

