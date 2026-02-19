# Implementation Plan

- [x] 1. Initialize React Native project and configure development environment



  - Create new React Native project with TypeScript template
  - Configure Android SDK and build tools
  - Set up project structure with src folders (components, services, screens, utils)
  - Install and configure ESLint and Prettier
  - _Requirements: 9.1, 9.3_

- [x] 2. Implement core calculation logic



  - Create CalculatorService class with score calculation algorithm
  - Implement birthday validation function
  - Implement imbalance rate calculation
  - Implement birthday formatting function (YYMMDD → YYYY年MM月DD日)
  - _Requirements: 1.1, 1.2, 1.3, 3.1, 10.1, 10.2, 10.3, 10.4_

- [x] 2.1 Write property test for birthday format validation


  - **Property 1: Birthday format validation**
  - **Validates: Requirements 1.1, 1.4, 10.4**

- [x] 2.2 Write property test for dimension score bounds

  - **Property 2: Dimension score bounds**
  - **Validates: Requirements 1.2**

- [x] 2.3 Write property test for algorithm consistency

  - **Property 3: Algorithm consistency**
  - **Validates: Requirements 1.3**

- [x] 2.4 Write property test for imbalance rate formula

  - **Property 7: Imbalance rate formula**
  - **Validates: Requirements 3.1**

- [x] 2.5 Write property test for imbalance rate bounds

  - **Property 9: Imbalance rate bounds**
  - **Validates: Requirements 3.4**

- [x] 2.6 Write property test for birthday year interpretation

  - **Property 21: Birthday year interpretation**
  - **Validates: Requirements 10.1, 10.2**

- [x] 2.7 Write property test for birthday display format

  - **Property 22: Birthday display format**
  - **Validates: Requirements 10.3**

- [x] 3. Implement crystal recommendation logic



  - Create RecommenderService class
  - Define crystal mapping constants (CRYSTAL_MAP, DIMENSION_NAMES)
  - Implement single crystal recommendation algorithm
  - Implement balance bracelet recommendation algorithm with proportional allocation
  - Handle edge case: all dimensions above baseline (even distribution)
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

- [x] 3.1 Write property test for weakest dimension targeting


  - **Property 10: Weakest dimension targeting**
  - **Validates: Requirements 4.1**

- [x] 3.2 Write property test for single crystal recommendation structure

  - **Property 11: Single crystal recommendation structure**
  - **Validates: Requirements 4.2**

- [x] 3.3 Write property test for proportional bead allocation

  - **Property 12: Proportional bead allocation**
  - **Validates: Requirements 4.3**

- [x] 3.4 Write property test for total bead count invariant

  - **Property 13: Total bead count invariant**
  - **Validates: Requirements 4.4, 11.4**

- [x] 3.5 Write property test for bracelet item structure

  - **Property 14: Bracelet item structure**
  - **Validates: Requirements 4.6**

- [x] 3.6 Write unit test for even distribution edge case

  - Test case: all dimensions above 60 should result in even bead distribution
  - _Requirements: 4.5_

- [x] 4. Set up SQLite database



  - Install react-native-sqlite-storage dependency
  - Create DatabaseService class
  - Implement database initialization with table creation
  - Implement saveRecord method with auto-incrementing ID
  - Implement getRecordById method
  - Implement getAllRecords method (for future use)
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 8.2_

- [x] 4.1 Write property test for auto-incrementing record IDs

  - **Property 15: Auto-incrementing record IDs**
  - **Validates: Requirements 5.1**

- [x] 4.2 Write property test for record data completeness

  - **Property 16: Record data completeness**
  - **Validates: Requirements 5.2**

- [x] 4.3 Write property test for database round-trip consistency

  - **Property 17: Database round-trip consistency**
  - **Validates: Requirements 5.3**

- [x] 4.4 Write property test for retrieved record completeness

  - **Property 18: Retrieved record completeness**
  - **Validates: Requirements 5.4**

- [x] 4.5 Write unit test for non-existent record query

  - Test case: querying non-existent ID should return null or throw error
  - _Requirements: 5.5_

- [x] 5. Create input screen UI



  - Create InputScreen component with form layout
  - Add birthday input field with numeric keyboard type
  - Add bead count input field with numeric keyboard type and default value 14
  - Add record ID query input field
  - Implement input validation with error messages
  - Add "开始分析" button with onPress handler
  - Add "查询记录" button with onPress handler
  - Style components for mobile (touch-friendly, appropriate font sizes)
  - _Requirements: 1.1, 1.4, 7.1, 7.2, 11.1, 11.2, 11.3_

- [x] 5.1 Write property test for bead count range validation

  - **Property 23: Bead count range validation**
  - **Validates: Requirements 11.2, 11.3**

- [x] 5.2 Write unit test for input keyboard types

  - Test case: birthday and bead count inputs should have numeric keyboard type
  - _Requirements: 7.2_

- [x] 6. Create radar chart component
  - Install react-native-echarts-wrapper or react-native-svg + custom implementation
  - Create RadarChart component accepting scores and baseline props
  - Configure chart with 5 axes for dimensions
  - Add two data series: user scores and baseline (60 points)
  - Set Chinese labels for all axes (事业, 家庭, 情感, 灵感才能, 健康)
  - Style chart with distinct colors for user data vs baseline
  - Make chart responsive to screen size
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

- [x] 6.1 Write property test for chart data structure
  - **Property 5: Chart data structure**
  - **Validates: Requirements 2.2**

- [x] 6.2 Write property test for chart axis labels
  - **Property 6: Chart axis labels**
  - **Validates: Requirements 2.5**

- [x] 7. Create result screen UI


  - Create ResultScreen component with ScrollView container
  - Display record ID and formatted birthday at top
  - Integrate RadarChart component
  - Display imbalance rate with percentage and progress bar
  - Create CrystalRecommendation component for single crystal
  - Create bracelet recommendation list with crystal, dimension, and bead count
  - Add "生成分享图片" button
  - Add "新建分析" button
  - Style all components for mobile readability
  - _Requirements: 1.5, 3.2, 3.3, 4.2, 4.6, 7.1, 7.3_

- [x] 7.1 Write property test for result completeness

  - **Property 4: Result completeness**
  - **Validates: Requirements 1.5**

- [x] 7.2 Write property test for imbalance rate formatting

  - **Property 8: Imbalance rate formatting**
  - **Validates: Requirements 3.2**


- [x] 7.3 Write unit test for scrollable view

  - Test case: result screen should use ScrollView component
  - _Requirements: 7.3_

- [x] 8. Implement analysis flow logic




  - Create main App component with navigation state
  - Implement handleAnalyze function: validate input → calculate scores → calculate imbalance → generate recommendations → save to database → display results
  - Implement handleQuery function: validate record ID → query database → display results
  - Implement handleNewAnalysis function: reset state → navigate to input screen
  - Add error handling for all operations with user-friendly messages
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 3.1, 4.1, 4.2, 4.3, 4.4, 5.3, 5.4, 5.5_

- [x] 8.1 Write property test for local computation guarantee

  - **Property 20: Local computation guarantee**
  - **Validates: Requirements 8.1**


- [x] 8.2 Write integration test for complete analysis flow
  - Test case: input birthday → calculate → save → retrieve → verify all data
  - _Requirements: 1.1, 1.2, 1.3, 5.1, 5.2, 5.3_

- [x] 9. Checkpoint - Ensure all tests pass


  - Ensure all tests pass, ask the user if questions arise.

- [x] 10. Implement image generation functionality


  - Install react-native-view-shot for capturing views
  - Install react-native-fs for file system operations
  - Create ImageGeneratorService class
  - Implement generateShareImage method: capture result view → add decorations → return image URI
  - Implement saveToGallery method: request permissions → save image to device
  - Implement shareImage method: use system share dialog
  - Handle permission requests and denials gracefully
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [x] 10.1 Write property test for share image content completeness

  - **Property 19: Share image content completeness**
  - **Validates: Requirements 6.1**

- [x] 10.2 Write unit test for image generation functions

  - Test case: verify generateShareImage, saveToGallery, and shareImage functions exist and are callable
  - _Requirements: 6.3_


- [x] 11. Add image generation UI

  - Add "生成分享图片" button to ResultScreen
  - Create modal or new screen for image preview
  - Add "下载图片" button with saveToGallery handler
  - Add "分享" button with shareImage handler
  - Display loading indicator during image generation
  - Show success/error messages after save/share operations
  - _Requirements: 6.1, 6.3_

- [x] 12. Configure Android build settings


  - Update android/app/build.gradle with correct minSdkVersion (21), targetSdkVersion (33)
  - Set applicationId to "com.crystalenergy"
  - Configure app name and version
  - Add storage permissions to AndroidManifest.xml
  - Configure app icon and splash screen
  - _Requirements: 9.1, 9.3, 9.4_

- [x] 12.1 Verify build configuration

  - Test case: check minSdkVersion is 21, permissions are correct
  - _Requirements: 9.3, 9.4_

- [x] 13. Set up release build configuration


  - Generate release keystore for signing
  - Configure signingConfigs in build.gradle
  - Set up environment variables for keystore passwords
  - Configure ProGuard rules for code obfuscation
  - Test release build process
  - _Requirements: 9.1, 9.2, 9.5_

- [x] 13.1 Verify APK generation

  - Test case: run release build and verify APK file is created
  - _Requirements: 9.2, 9.5_

- [x] 14. Implement error handling and validation

  - Add error boundaries for React components
  - Implement comprehensive input validation with clear error messages
  - Add try-catch blocks for all database operations
  - Add error handling for file system operations
  - Display user-friendly error messages in Chinese
  - Log errors for debugging purposes
  - _Requirements: 1.4, 5.5, 11.3_

- [x] 14.1 Write unit tests for error handling

  - Test invalid birthday formats trigger correct error messages
  - Test invalid bead counts trigger correct error messages
  - Test non-existent record query shows correct error
  - _Requirements: 1.4, 5.5, 11.3_


- [x] 15. Optimize performance
  - Implement memoization for calculation results
  - Add lazy loading for chart library
  - Optimize database queries with proper indexing
  - Compress generated images before saving
  - Test app launch time and operation speeds
  - _Requirements: 8.1, 8.2, 8.3, 8.4_

- [x] 15.1 Write unit test for offline functionality

  - Test case: verify app initializes and functions without network
  - _Requirements: 8.4_


- [x] 16. Final testing and polish
  - Run full test suite (unit, property, integration)
  - Test on multiple Android devices and screen sizes
  - Verify all UI elements are touch-friendly and readable
  - Test complete user flows: new analysis, query record, generate image
  - Fix any remaining bugs or UI issues
  - _Requirements: All_


- [x] 17. Create build documentation
  - Document development environment setup steps
  - Document build commands for debug and release
  - Document APK signing process
  - Create user guide for the application
  - Document known issues and troubleshooting
  - _Requirements: 9.1, 9.2, 9.5_

- [x] 18. Final checkpoint - Ensure all tests pass


  - Ensure all tests pass, ask the user if questions arise.
