import * as fc from 'fast-check';
import {CalculatorService} from '../src/services/CalculatorService';
import {RecommenderService} from '../src/services/RecommenderService';

describe('Local Computation Tests', () => {
  const calculatorService = new CalculatorService();
  const recommenderService = new RecommenderService();

  // Helper to generate valid birthdays
  const validBirthdayArbitrary = fc
    .tuple(
      fc.integer({min: 0, max: 99}),
      fc.integer({min: 1, max: 12}),
      fc.integer({min: 1, max: 28}),
    )
    .map(([yy, mm, dd]) => {
      const yyStr = yy.toString().padStart(2, '0');
      const mmStr = mm.toString().padStart(2, '0');
      const ddStr = dd.toString().padStart(2, '0');
      return `${yyStr}${mmStr}${ddStr}`;
    });

  // Feature: android-mobile-app, Property 20: Local computation guarantee
  it('should perform all calculations locally without network requests', () => {
    // Mock fetch to detect any network calls
    const originalFetch = global.fetch;
    const mockFetch = jest.fn();
    global.fetch = mockFetch as any;

    fc.assert(
      fc.property(
        validBirthdayArbitrary,
        fc.integer({min: 8, max: 30}),
        (birthday, beadCount) => {
          // Reset mock before each test
          mockFetch.mockClear();

          // Perform all calculations
          const scores = calculatorService.calculateScores(birthday);
          const imbalanceRate = calculatorService.calculateImbalanceRate(scores);
          const singleCrystal = recommenderService.recommendSingleCrystal(scores);
          const balanceBracelet = recommenderService.recommendBalanceBracelet(
            scores,
            beadCount,
          );
          const formattedBirthday = calculatorService.formatBirthday(birthday);

          // Verify no network calls were made
          expect(mockFetch).not.toHaveBeenCalled();

          // Verify all results are valid
          expect(scores).toBeDefined();
          expect(scores.career).toBeGreaterThanOrEqual(15);
          expect(scores.career).toBeLessThanOrEqual(95);
          expect(imbalanceRate).toBeGreaterThanOrEqual(0);
          expect(imbalanceRate).toBeLessThanOrEqual(100);
          expect(singleCrystal).toBeDefined();
          expect(singleCrystal.crystal).toBeTruthy();
          expect(balanceBracelet).toBeDefined();
          expect(balanceBracelet.length).toBeGreaterThan(0);
          expect(formattedBirthday).toContain('年');
          expect(formattedBirthday).toContain('月');
          expect(formattedBirthday).toContain('日');
        },
      ),
      {numRuns: 100},
    );

    // Restore original fetch
    global.fetch = originalFetch;
  });

  // Unit test: Verify calculation flow produces consistent results
  it('should produce consistent results for the same input', () => {
    const birthday = '951026';
    const beadCount = 14;

    // Run calculation multiple times
    const results = [];
    for (let i = 0; i < 5; i++) {
      const scores = calculatorService.calculateScores(birthday);
      const imbalanceRate = calculatorService.calculateImbalanceRate(scores);
      const singleCrystal = recommenderService.recommendSingleCrystal(scores);
      const balanceBracelet = recommenderService.recommendBalanceBracelet(
        scores,
        beadCount,
      );

      results.push({
        scores,
        imbalanceRate,
        singleCrystal,
        balanceBracelet,
      });
    }

    // All results should be identical
    for (let i = 1; i < results.length; i++) {
      expect(results[i].scores).toEqual(results[0].scores);
      expect(results[i].imbalanceRate).toBe(results[0].imbalanceRate);
      expect(results[i].singleCrystal).toEqual(results[0].singleCrystal);
      expect(results[i].balanceBracelet).toEqual(results[0].balanceBracelet);
    }
  });

  // Unit test: Verify all calculation steps are synchronous
  it('should complete all calculations synchronously', () => {
    const birthday = '951026';
    const beadCount = 14;

    const startTime = Date.now();

    // Perform all calculations
    const scores = calculatorService.calculateScores(birthday);
    const imbalanceRate = calculatorService.calculateImbalanceRate(scores);
    const singleCrystal = recommenderService.recommendSingleCrystal(scores);
    const balanceBracelet = recommenderService.recommendBalanceBracelet(
      scores,
      beadCount,
    );
    const formattedBirthday = calculatorService.formatBirthday(birthday);

    const endTime = Date.now();

    // All calculations should complete very quickly (< 100ms)
    expect(endTime - startTime).toBeLessThan(100);

    // Verify results are valid
    expect(scores).toBeDefined();
    expect(imbalanceRate).toBeDefined();
    expect(singleCrystal).toBeDefined();
    expect(balanceBracelet).toBeDefined();
    expect(formattedBirthday).toBeDefined();
  });

  // Unit test: Verify no async operations in calculation flow
  it('should not use promises or async operations', () => {
    const birthday = '951026';
    const beadCount = 14;

    // All these should return values directly, not promises
    const scores = calculatorService.calculateScores(birthday);
    expect(scores).not.toBeInstanceOf(Promise);

    const imbalanceRate = calculatorService.calculateImbalanceRate(scores);
    expect(imbalanceRate).not.toBeInstanceOf(Promise);

    const singleCrystal = recommenderService.recommendSingleCrystal(scores);
    expect(singleCrystal).not.toBeInstanceOf(Promise);

    const balanceBracelet = recommenderService.recommendBalanceBracelet(
      scores,
      beadCount,
    );
    expect(balanceBracelet).not.toBeInstanceOf(Promise);

    const formattedBirthday = calculatorService.formatBirthday(birthday);
    expect(formattedBirthday).not.toBeInstanceOf(Promise);
  });
});
