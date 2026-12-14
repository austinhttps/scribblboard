import { describe, it, expect } from 'vitest';
import { computeElbowPoints, getArrowMidpoint } from '../../src/utils/connectorUtils';

describe('connector elbow routing & midpoint', () => {
  it('computeElbowPoints produces an orthogonal 4-point path', () => {
    expect(computeElbowPoints([0, 0, 100, 60])).toEqual([0, 0, 50, 0, 50, 60, 100, 60]);
  });

  it('computeElbowPoints returns input unchanged if fewer than 4 coordinates', () => {
    expect(computeElbowPoints([10, 20])).toEqual([10, 20]);
  });

  it('getArrowMidpoint returns center of start and end points', () => {
    expect(getArrowMidpoint([10, 20, 110, 80])).toEqual({ x: 60, y: 50 });
  });
});
