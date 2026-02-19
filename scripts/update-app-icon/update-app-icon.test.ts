/**
 * Unit tests for the main update-app-icon script
 */

import { parseArguments } from './update-app-icon';
import { DEFAULT_CONFIG } from './constants';

describe('update-app-icon', () => {
  describe('parseArguments', () => {
    // Save original argv
    const originalArgv = process.argv;

    afterEach(() => {
      // Restore original argv
      process.argv = originalArgv;
    });

    it('should use default source path when no arguments provided', () => {
      process.argv = ['node', 'script.js'];
      const options = parseArguments();
      
      expect(options.source).toBe(DEFAULT_CONFIG.sourcePath);
      expect(options.verbose).toBe(false);
      expect(options.skipVerification).toBe(false);
    });

    it('should parse --source argument', () => {
      process.argv = ['node', 'script.js', '--source', './custom-icon.png'];
      const options = parseArguments();
      
      expect(options.source).toBe('./custom-icon.png');
    });

    it('should parse -s short form for source', () => {
      process.argv = ['node', 'script.js', '-s', './my-icon.png'];
      const options = parseArguments();
      
      expect(options.source).toBe('./my-icon.png');
    });

    it('should parse --verbose flag', () => {
      process.argv = ['node', 'script.js', '--verbose'];
      const options = parseArguments();
      
      expect(options.verbose).toBe(true);
    });

    it('should parse -v short form for verbose', () => {
      process.argv = ['node', 'script.js', '-v'];
      const options = parseArguments();
      
      expect(options.verbose).toBe(true);
    });

    it('should parse --skip-verification flag', () => {
      process.argv = ['node', 'script.js', '--skip-verification'];
      const options = parseArguments();
      
      expect(options.skipVerification).toBe(true);
    });

    it('should parse multiple arguments', () => {
      process.argv = ['node', 'script.js', '--source', './icon.png', '--verbose', '--skip-verification'];
      const options = parseArguments();
      
      expect(options.source).toBe('./icon.png');
      expect(options.verbose).toBe(true);
      expect(options.skipVerification).toBe(true);
    });

    it('should handle arguments in different order', () => {
      process.argv = ['node', 'script.js', '--verbose', '-s', './test.png'];
      const options = parseArguments();
      
      expect(options.source).toBe('./test.png');
      expect(options.verbose).toBe(true);
    });
  });
});
