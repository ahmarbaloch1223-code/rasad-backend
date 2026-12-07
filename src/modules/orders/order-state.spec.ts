import { describe, expect, it } from 'vitest';
import { canTransition } from './order-state.js';

describe('order state machine', () => {
  it('allows the normal fulfillment sequence', () => {
    expect(canTransition('NEW', 'CONFIRMED')).toBe(true);
    expect(canTransition('CONFIRMED', 'PACKING')).toBe(true);
    expect(canTransition('PACKING', 'OUT_FOR_DELIVERY')).toBe(true);
    expect(canTransition('OUT_FOR_DELIVERY', 'DELIVERED')).toBe(true);
  });

  it('rejects invalid and terminal transitions', () => {
    expect(canTransition('NEW', 'DELIVERED')).toBe(false);
    expect(canTransition('DELIVERED', 'NEW')).toBe(false);
    expect(canTransition('CANCELLED', 'CONFIRMED')).toBe(false);
  });
});
