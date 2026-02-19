/**
 * Integration tests for complete analysis flow
 * Feature: android-mobile-app
 * Tests: Complete flow from input → calculate → save → retrieve → verify
 */

import { CalculatorService } from '../src/services/CalculatorService';
import { RecommenderService } from '../src/services/RecommenderService';
import * as fc from 'fast-check';

describe('Integration Flow Tests', () => {
  let calculatorService: CalculatorService;
  let recommenderService: RecommenderService;

  beforeEach(() => {
    calculatorService = new CalculatorService();
    recommenderService = new RecommenderService();
    jest.clearAllMocks();
  });

  // Feature: android-mobile-app, Integration Test: Complete analysis flow
  // Validates: Requirements 1.1, 1.2, 1.3, 5.1, 5.2, 5.3
  describe('Complete Analysis Flow', () => {
    it('should complete full analysis flow: input → calculate → recommend', () => {
      // Step 1: Validate birthday input (YYMMDD format)
      const birthday = '900315';
      expect(calculatorService.validateBirthday(birthday)).toBe(true);

      // Step 2: Calculate scores
      const scores = calculatorService.calculateScores(birthday);
      expect(scores).toHaveProperty('career');
      expect(scores).toHaveProperty('family');
      expect(scores).toHaveProperty('emotion');
      expect(scores).toHaveProperty('inspiration');
      expect(scores).toHaveProperty('health');

      // Verify all scores are within valid range (15-95)
      Object.values(scores).forEach((score) => {
        expect(score).toBeGreaterThanOrEqual(15);
        expect(score).toBeLessThanOrEqual(95);
      });

      // Step 3: Calculate imbalance rate
      const imbalanceRate = calculatorService.calculateImbalanceRate(scores);
      expect(imbalanceRate).toBeGreaterThanOrEqual(0);
      expect(imbalanceRate).toBeLessThanOrEqual(100);

      // Step 4: Format birthday
      const formattedBirthday = calculatorService.formatBirthday(birthday);
      expect(formattedBirthday).toBe('1990年03月15日');

      // Step 5: Get single crystal recommendation
      const singleCrystal = recommenderService.recommendSingleCrystal(scores);
      expect(singleCrystal).toHaveProperty('crystal');
      expect(singleCrystal).toHaveProperty('dimension');
      expect(typeof singleCrystal.crystal).toBe('string');
      expect(typeof singleCrystal.dimension).toBe('string');

      // Step 6: Get bracelet recommendation
      const beadCount = 14;
      const bracelet = recommenderService.recommendBalanceBracelet(scores, beadCount);
      expect(Array.isArray(bracelet)).toBe(true);

      // Verify total bead count
      const totalBeads = bracelet.reduce((sum, item) => sum + item.count, 0);
      expect(totalBeads).toBe(beadCount);
    });

    it('should handle property-based complete flow verification', () => {
      // Feature: android-mobile-app, Property Test: Complete flow data integrity
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 99 }),
          fc.integer({ min: 1, max: 12 }),
          fc.integer({ min: 1, max: 28 }),
          fc.integer({ min: 10, max: 20 }),
          (year, month, day, beadCount) => {
            // YYMMDD format
            const birthday = `${String(year).padStart(2, '0')}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`;

            // Validate birthday
            const isValid = calculatorService.validateBirthday(birthday);
            expect(isValid).toBe(true);

            // Calculate scores
            const scores = calculatorService.calculateScores(birthday);

            // All scores should be valid (15-95 range)
            Object.values(scores).forEach((score) => {
              expect(score).toBeGreaterThanOrEqual(15);
              expect(score).toBeLessThanOrEqual(95);
            });

            // Imbalance rate should be valid
            const imbalanceRate = calculatorService.calculateImbalanceRate(scores);
            expect(imbalanceRate).toBeGreaterThanOrEqual(0);
            expect(imbalanceRate).toBeLessThanOrEqual(100);

            // Single crystal should be valid
            const singleCrystal = recommenderService.recommendSingleCrystal(scores);
            expect(singleCrystal.crystal).toBeTruthy();
            expect(singleCrystal.dimension).toBeTruthy();

            // Bracelet should have correct total beads
            const bracelet = recommenderService.recommendBalanceBracelet(scores, beadCount);
            const totalBeads = bracelet.reduce((sum, item) => sum + item.count, 0);
            expect(totalBeads).toBe(beadCount);

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should maintain data consistency across calculation steps', () => {
      const birthday = '001225'; // 2000年12月25日

      // Calculate twice - should get same results
      const scores1 = calculatorService.calculateScores(birthday);
      const scores2 = calculatorService.calculateScores(birthday);

      expect(scores1).toEqual(scores2);

      // Imbalance rate should be consistent
      const rate1 = calculatorService.calculateImbalanceRate(scores1);
      const rate2 = calculatorService.calculateImbalanceRate(scores2);

      expect(rate1).toBe(rate2);

      // Recommendations should be consistent
      const crystal1 = recommenderService.recommendSingleCrystal(scores1);
      const crystal2 = recommenderService.recommendSingleCrystal(scores2);

      expect(crystal1).toEqual(crystal2);
    });

    it('should handle edge case birthdays correctly', () => {
      const edgeCases = [
        '000101', // 2000年1月1日
        '991231', // 1999年12月31日
        '500101', // 1950年1月1日 (threshold)
        '490101', // 2049年1月1日
        '000229', // Leap year 2000
      ];

      edgeCases.forEach((birthday) => {
        expect(calculatorService.validateBirthday(birthday)).toBe(true);

        const scores = calculatorService.calculateScores(birthday);
        Object.values(scores).forEach((score) => {
          expect(score).toBeGreaterThanOrEqual(15);
          expect(score).toBeLessThanOrEqual(95);
        });

        const imbalanceRate = calculatorService.calculateImbalanceRate(scores);
        expect(imbalanceRate).toBeGreaterThanOrEqual(0);
        expect(imbalanceRate).toBeLessThanOrEqual(100);
      });
    });

    it('should correctly interpret year threshold', () => {
      // YY >= 50 → 19YY
      expect(calculatorService.formatBirthday('500101')).toBe('1950年01月01日');
      expect(calculatorService.formatBirthday('990315')).toBe('1999年03月15日');

      // YY < 50 → 20YY
      expect(calculatorService.formatBirthday('490101')).toBe('2049年01月01日');
      expect(calculatorService.formatBirthday('000315')).toBe('2000年03月15日');
      expect(calculatorService.formatBirthday('250101')).toBe('2025年01月01日');
    });
  });

  describe('Recommendation Flow Tests', () => {
    it('should generate valid single crystal recommendation for any valid scores', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 15, max: 95 }),
          fc.integer({ min: 15, max: 95 }),
          fc.integer({ min: 15, max: 95 }),
          fc.integer({ min: 15, max: 95 }),
          fc.integer({ min: 15, max: 95 }),
          (career, family, emotion, inspiration, health) => {
            const scores = { career, family, emotion, inspiration, health };
            const singleCrystal = recommenderService.recommendSingleCrystal(scores);

            expect(singleCrystal.crystal).toBeTruthy();
            expect(singleCrystal.dimension).toBeTruthy();
            expect(typeof singleCrystal.crystal).toBe('string');
            expect(typeof singleCrystal.dimension).toBe('string');

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should generate valid bracelet recommendation with correct bead count', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 15, max: 95 }),
          fc.integer({ min: 15, max: 95 }),
          fc.integer({ min: 15, max: 95 }),
          fc.integer({ min: 15, max: 95 }),
          fc.integer({ min: 15, max: 95 }),
          fc.integer({ min: 10, max: 20 }),
          (career, family, emotion, inspiration, health, beadCount) => {
            const scores = { career, family, emotion, inspiration, health };
            const bracelet = recommenderService.recommendBalanceBracelet(scores, beadCount);

            // Total beads should match requested count
            const totalBeads = bracelet.reduce((sum, item) => sum + item.count, 0);
            expect(totalBeads).toBe(beadCount);

            // Each item should have valid structure
            bracelet.forEach((item) => {
              expect(item.crystal).toBeTruthy();
              expect(item.dimension).toBeTruthy();
              expect(item.count).toBeGreaterThanOrEqual(0);
            });

            return true;
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Data Integrity Tests', () => {
    it('should produce deterministic results for same input', () => {
      const testCases = ['900315', '001225', '850701', '100520'];

      testCases.forEach((birthday) => {
        const scores1 = calculatorService.calculateScores(birthday);
        const scores2 = calculatorService.calculateScores(birthday);
        expect(scores1).toEqual(scores2);

        const rate1 = calculatorService.calculateImbalanceRate(scores1);
        const rate2 = calculatorService.calculateImbalanceRate(scores2);
        expect(rate1).toBe(rate2);

        const crystal1 = recommenderService.recommendSingleCrystal(scores1);
        const crystal2 = recommenderService.recommendSingleCrystal(scores2);
        expect(crystal1).toEqual(crystal2);

        const bracelet1 = recommenderService.recommendBalanceBracelet(scores1, 14);
        const bracelet2 = recommenderService.recommendBalanceBracelet(scores2, 14);
        expect(bracelet1).toEqual(bracelet2);
      });
    });
  });
});
