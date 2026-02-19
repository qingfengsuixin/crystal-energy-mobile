# Design Document

## Overview

本设计文档描述了将 crystal-energy Web 应用重构为安卓移动端应用的技术架构和实现方案。我们将采用 React Native 框架来实现跨平台开发，使用本地 SQLite 数据库存储数据，并集成图表库和图片生成功能。应用将完全离线运行，所有计算和数据存储都在本地完成。

### Technology Stack

- **Framework**: React Native (0.72+)
- **Language**: JavaScript/TypeScript
- **Database**: SQLite (react-native-sqlite-storage)
- **Charts**: react-native-echarts-wrapper 或 react-native-chart-kit
- **Image Generation**: react-native-view-shot
- **File System**: react-native-fs
- **Build Tool**: React Native CLI / Expo (managed workflow)

### Key Design Decisions

1. **React Native over Native Android**: 选择 React Native 是因为它能够快速开发，代码可复用性高，且未来可以轻松扩展到 iOS 平台。
2. **Local-First Architecture**: 所有功能都在本地执行，无需后端服务器，确保完全离线可用。
3. **SQLite for Persistence**: 使用 SQLite 作为本地数据库，与原 Web 应用保持一致，便于数据迁移。
4. **Component-Based UI**: 采用组件化设计，提高代码复用性和可维护性。

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Presentation Layer                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Input Screen │  │Result Screen │  │ Query Screen │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                     Business Logic                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  Calculator  │  │ Recommender  │  │Image Generator│ │
│  │   Service    │  │   Service    │  │   Service     │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                      Data Layer                          │
│  ┌──────────────┐  ┌──────────────┐                     │
│  │   Database   │  │  File System │                     │
│  │   Service    │  │   Service    │                     │
│  └──────────────┘  └──────────────┘                     │
└─────────────────────────────────────────────────────────┘
```

### Layer Responsibilities

**Presentation Layer**:
- 处理用户输入和交互
- 渲染 UI 组件
- 显示分析结果和图表
- 管理导航和页面状态

**Business Logic Layer**:
- 五维能量计算逻辑
- 失衡率计算
- 水晶推荐算法
- 图片生成和合成

**Data Layer**:
- SQLite 数据库操作（CRUD）
- 文件系统访问（图片保存）
- 数据持久化管理

## Components and Interfaces

### 1. Presentation Components

#### InputScreen Component
```typescript
interface InputScreenProps {
  onAnalyze: (birthday: string, beadCount: number) => void;
  onQuery: (recordId: number) => void;
}

// State
interface InputScreenState {
  birthday: string;
  beadCount: number;
  recordId: string;
  errors: {
    birthday?: string;
    beadCount?: string;
    recordId?: string;
  };
}
```

#### ResultScreen Component
```typescript
interface ResultScreenProps {
  data: AnalysisResult;
  onNewAnalysis: () => void;
  onGenerateImage: () => void;
}

interface AnalysisResult {
  id: number;
  birthday: string;
  scores: DimensionScores;
  imbalanceRate: number;
  singleCrystal: SingleCrystalRecommendation;
  balanceBracelet: BalanceBraceletRecommendation[];
  createdAt?: string;
}
```

#### RadarChart Component
```typescript
interface RadarChartProps {
  scores: DimensionScores;
  baseline: number;
  width: number;
  height: number;
}

interface DimensionScores {
  career: number;
  family: number;
  emotion: number;
  inspiration: number;
  health: number;
}
```

#### CrystalRecommendation Component
```typescript
interface CrystalRecommendationProps {
  singleCrystal: SingleCrystalRecommendation;
  balanceBracelet: BalanceBraceletRecommendation[];
}

interface SingleCrystalRecommendation {
  dimension: string;
  color: string;
  crystal: string;
}

interface BalanceBraceletRecommendation {
  dimension: string;
  crystal: string;
  count: number;
}
```

### 2. Business Logic Services

#### CalculatorService
```typescript
class CalculatorService {
  /**
   * Calculate five dimension scores based on birthday
   */
  calculateScores(birthday: string): DimensionScores;
  
  /**
   * Calculate imbalance rate
   */
  calculateImbalanceRate(scores: DimensionScores): number;
  
  /**
   * Validate birthday format (YYMMDD)
   */
  validateBirthday(birthday: string): boolean;
  
  /**
   * Format birthday for display (YYYY年MM月DD日)
   */
  formatBirthday(birthday: string): string;
}
```

#### RecommenderService
```typescript
class RecommenderService {
  /**
   * Recommend single crystal for weakest dimension
   */
  recommendSingleCrystal(scores: DimensionScores): SingleCrystalRecommendation;
  
  /**
   * Generate balance bracelet recommendation
   */
  recommendBalanceBracelet(
    scores: DimensionScores,
    totalBeads: number
  ): BalanceBraceletRecommendation[];
  
  /**
   * Get crystal mapping for a dimension
   */
  getCrystalMapping(dimension: string): CrystalMapping;
}

interface CrystalMapping {
  color: string;
  crystals: string[];
}
```

#### ImageGeneratorService
```typescript
class ImageGeneratorService {
  /**
   * Generate shareable image from analysis result
   */
  generateShareImage(data: AnalysisResult): Promise<string>;
  
  /**
   * Save image to device gallery
   */
  saveToGallery(imageUri: string, filename: string): Promise<void>;
  
  /**
   * Share image via system share dialog
   */
  shareImage(imageUri: string): Promise<void>;
}
```

### 3. Data Layer Services

#### DatabaseService
```typescript
class DatabaseService {
  /**
   * Initialize database and create tables
   */
  initialize(): Promise<void>;
  
  /**
   * Save analysis record
   */
  saveRecord(data: AnalysisResult): Promise<number>;
  
  /**
   * Query record by ID
   */
  getRecordById(id: number): Promise<AnalysisResult | null>;
  
  /**
   * Get all records (for future features)
   */
  getAllRecords(): Promise<AnalysisResult[]>;
  
  /**
   * Delete record by ID (for future features)
   */
  deleteRecord(id: number): Promise<void>;
}
```

## Data Models

### Database Schema

```sql
CREATE TABLE IF NOT EXISTS records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  birthday TEXT NOT NULL,
  career INTEGER NOT NULL,
  family INTEGER NOT NULL,
  emotion INTEGER NOT NULL,
  inspiration INTEGER NOT NULL,
  health INTEGER NOT NULL,
  imbalance_rate REAL NOT NULL,
  single_crystal TEXT NOT NULL,
  balance_bracelet TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Data Transfer Objects

```typescript
// Analysis Request
interface AnalysisRequest {
  birthday: string;      // YYMMDD format
  totalBeads: number;    // 8-30
}

// Database Record
interface DatabaseRecord {
  id: number;
  birthday: string;
  career: number;
  family: number;
  emotion: number;
  inspiration: number;
  health: number;
  imbalance_rate: number;
  single_crystal: string;  // JSON string
  balance_bracelet: string; // JSON string
  created_at: string;
}

// Constants
const CRYSTAL_MAP = {
  career: { color: '黄色', crystals: ['黄水晶', '虎眼石'] },
  family: { color: '粉色', crystals: ['粉水晶', '草莓晶'] },
  emotion: { color: '蓝色', crystals: ['海蓝宝', '蓝纹玛瑙'] },
  inspiration: { color: '紫色', crystals: ['紫水晶', '舒俱来'] },
  health: { color: '绿色', crystals: ['绿幽灵', '东陵玉'] }
};

const DIMENSION_NAMES = {
  career: '事业',
  family: '家庭',
  emotion: '情感',
  inspiration: '灵感才能',
  health: '健康'
};
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After reviewing all testable acceptance criteria, I identified several areas where properties can be consolidated:

- Properties 10.1 and 10.2 (year interpretation) can be combined into a single property about birthday parsing
- Property 11.4 is redundant with Property 4.4 (both test bead count distribution)
- Properties 1.2 and 3.4 both test range constraints and can be verified together

The following properties represent the unique, non-redundant correctness guarantees:

### Property 1: Birthday format validation
*For any* string input, the validation function should accept only strings that match the YYMMDD format (6 digits with valid month 01-12 and day 01-31) and reject all others
**Validates: Requirements 1.1, 1.4, 10.4**

### Property 2: Dimension score bounds
*For any* valid birthday input, all calculated dimension scores (career, family, emotion, inspiration, health) should be within the range [25, 95]
**Validates: Requirements 1.2**

### Property 3: Algorithm consistency
*For any* valid birthday, the calculated dimension scores should match the scores produced by the original web application's algorithm
**Validates: Requirements 1.3**

### Property 4: Result completeness
*For any* analysis result, the result object should contain all five dimension scores (career, family, emotion, inspiration, health)
**Validates: Requirements 1.5**

### Property 5: Chart data structure
*For any* analysis result, the radar chart data should contain exactly two series: user scores and baseline reference at 60 points
**Validates: Requirements 2.2**

### Property 6: Chart axis labels
*For any* radar chart configuration, all five axes should be labeled with the correct Chinese dimension names (事业, 家庭, 情感, 灵感才能, 健康)
**Validates: Requirements 2.5**

### Property 7: Imbalance rate formula
*For any* set of dimension scores, the calculated imbalance rate should equal Σ|score - 60| / (60 × 5) × 100%
**Validates: Requirements 3.1**

### Property 8: Imbalance rate formatting
*For any* calculated imbalance rate, the displayed value should be formatted with exactly one decimal place
**Validates: Requirements 3.2**

### Property 9: Imbalance rate bounds
*For any* set of dimension scores, the calculated imbalance rate should be within the range [0, 100]
**Validates: Requirements 3.4**

### Property 10: Weakest dimension targeting
*For any* set of dimension scores, the recommended single crystal should correspond to the dimension with the lowest score
**Validates: Requirements 4.1**

### Property 11: Single crystal recommendation structure
*For any* single crystal recommendation, the object should contain non-empty values for crystal name, target dimension, and representative color
**Validates: Requirements 4.2**

### Property 12: Proportional bead allocation
*For any* set of dimension scores below the baseline, the balance bracelet should allocate beads proportionally to the deficit amounts (baseline - score)
**Validates: Requirements 4.3**

### Property 13: Total bead count invariant
*For any* balance bracelet recommendation with specified total bead count N, the sum of all allocated beads should equal N
**Validates: Requirements 4.4, 11.4**

### Property 14: Bracelet item structure
*For any* balance bracelet recommendation, each item should contain non-empty values for crystal type, dimension name, and bead count
**Validates: Requirements 4.6**

### Property 15: Auto-incrementing record IDs
*For any* sequence of saved records, each new record should receive an ID that is greater than all previous IDs
**Validates: Requirements 5.1**

### Property 16: Record data completeness
*For any* saved record, the database entry should contain all required fields: birthday, five dimension scores, imbalance rate, single crystal recommendation, and balance bracelet recommendation
**Validates: Requirements 5.2**

### Property 17: Database round-trip consistency
*For any* analysis result, saving it to the database and then retrieving it by ID should produce an equivalent result
**Validates: Requirements 5.3**

### Property 18: Retrieved record completeness
*For any* retrieved record, the result should contain all saved fields including scores, recommendations, and creation timestamp
**Validates: Requirements 5.4**

### Property 19: Share image content completeness
*For any* generated share image, the image data should include record ID, formatted birthday, radar chart, imbalance rate, and crystal recommendations
**Validates: Requirements 6.1**

### Property 20: Local computation guarantee
*For any* calculation operation (score calculation, imbalance rate, recommendations), the function should execute without making any network requests
**Validates: Requirements 8.1**

### Property 21: Birthday year interpretation
*For any* valid birthday with YY >= 50, the formatted year should be 19YY, and for YY < 50, the formatted year should be 20YY
**Validates: Requirements 10.1, 10.2**

### Property 22: Birthday display format
*For any* valid birthday, the formatted display should match the pattern YYYY年MM月DD日 with a four-digit year
**Validates: Requirements 10.3**

### Property 23: Bead count range validation
*For any* bead count input, the validation should accept values in the range [8, 30] and reject all others
**Validates: Requirements 11.2, 11.3**

## Error Handling

### Input Validation Errors

1. **Invalid Birthday Format**
   - Error: "请输入正确的生日格式（YYMMDD），例如：951026"
   - Trigger: Non-numeric input, wrong length, invalid month/day
   - Handling: Display error message, prevent submission, keep input field focused

2. **Invalid Bead Count**
   - Error: "珠子数量必须在 8 到 30 之间"
   - Trigger: Bead count < 8 or > 30
   - Handling: Display error message, prevent submission, reset to default value

3. **Empty Input Fields**
   - Error: "请填写所有必填项"
   - Trigger: Attempting to submit with empty birthday
   - Handling: Display error message, highlight empty fields

### Database Errors

1. **Record Not Found**
   - Error: "记录不存在，请检查编号是否正确"
   - Trigger: Querying non-existent record ID
   - Handling: Display error message, clear query input

2. **Database Initialization Failure**
   - Error: "数据库初始化失败，请重启应用"
   - Trigger: SQLite initialization error
   - Handling: Display error dialog, log error details

3. **Save Record Failure**
   - Error: "保存记录失败，请重试"
   - Trigger: Database write error
   - Handling: Display error message, allow retry, preserve analysis result in memory

### File System Errors

1. **Permission Denied**
   - Error: "需要存储权限才能保存图片"
   - Trigger: User denies storage permission
   - Handling: Display permission rationale, request permission again

2. **Save Image Failure**
   - Error: "保存图片失败，请检查存储空间"
   - Trigger: File system write error, insufficient storage
   - Handling: Display error message, suggest freeing up space

3. **Image Generation Failure**
   - Error: "生成图片失败，请重试"
   - Trigger: View capture error, rendering error
   - Handling: Display error message, allow retry

### General Error Handling Strategy

- All errors should be user-friendly with clear Chinese messages
- Critical errors should be logged for debugging
- Non-critical errors should allow users to continue using the app
- Network-related errors should not occur (offline-first design)

## Testing Strategy

### Unit Testing

**Framework**: Jest with React Native Testing Library

**Coverage Areas**:
1. **Calculator Service**
   - Test specific examples: birthday "951026" produces expected scores
   - Test edge cases: boundary dates like "500101", "491231"
   - Test invalid inputs: empty string, non-numeric, wrong length

2. **Recommender Service**
   - Test specific examples: known score combinations produce expected recommendations
   - Test edge case: all dimensions above baseline (even distribution)
   - Test edge case: single dimension below baseline

3. **Database Service**
   - Test CRUD operations with specific records
   - Test error handling: query non-existent ID
   - Test database initialization

4. **Validation Functions**
   - Test specific valid birthdays: "951026", "230315"
   - Test specific invalid birthdays: "991301", "950032", "12345"
   - Test bead count boundaries: 8, 30, 7, 31

### Property-Based Testing

**Framework**: fast-check (JavaScript property-based testing library)

**Configuration**: Each property test should run a minimum of 100 iterations

**Test Tagging**: Each property-based test must include a comment with the format:
```javascript
// Feature: android-mobile-app, Property {number}: {property_text}
```

**Property Tests**:

1. **Property 1: Birthday format validation**
   - Generate: Random 6-digit strings, random invalid strings
   - Verify: Validation accepts only valid YYMMDD formats

2. **Property 2: Dimension score bounds**
   - Generate: Random valid birthdays
   - Verify: All scores in [25, 95]

3. **Property 3: Algorithm consistency**
   - Generate: Random valid birthdays
   - Verify: Scores match original algorithm output

4. **Property 7: Imbalance rate formula**
   - Generate: Random dimension scores
   - Verify: Calculated rate matches formula

5. **Property 9: Imbalance rate bounds**
   - Generate: Random dimension scores
   - Verify: Rate in [0, 100]

6. **Property 10: Weakest dimension targeting**
   - Generate: Random dimension scores
   - Verify: Recommended crystal targets lowest score

7. **Property 12: Proportional bead allocation**
   - Generate: Random scores with deficits
   - Verify: Beads allocated proportionally to deficits

8. **Property 13: Total bead count invariant**
   - Generate: Random scores and bead counts
   - Verify: Sum of allocated beads equals specified total

9. **Property 15: Auto-incrementing record IDs**
   - Generate: Sequence of random records
   - Verify: Each new ID > previous IDs

10. **Property 17: Database round-trip consistency**
    - Generate: Random analysis results
    - Verify: Save then retrieve produces equivalent result

11. **Property 20: Local computation guarantee**
    - Generate: Random valid inputs
    - Verify: No network calls during computation

12. **Property 21: Birthday year interpretation**
    - Generate: Random birthdays with YY in [0, 99]
    - Verify: Correct century interpretation

13. **Property 23: Bead count range validation**
    - Generate: Random integers
    - Verify: Accept [8, 30], reject others

### Integration Testing

**Framework**: Detox (React Native E2E testing)

**Test Scenarios**:
1. Complete analysis flow: input birthday → view results → generate image
2. Query existing record flow: input record ID → view results
3. Error handling flow: invalid input → error message → correction → success
4. Offline functionality: disable network → perform analysis → verify success

### Test Execution Strategy

1. **Development Phase**: Run unit tests and property tests on every code change
2. **Pre-Commit**: All unit tests and property tests must pass
3. **Pre-Release**: Run full integration test suite
4. **Continuous Integration**: Automated test execution on every push

## UI/UX Design Considerations

### Screen Layout

**Input Screen**:
- Large, touch-friendly input fields (minimum 44x44 dp touch targets)
- Numeric keyboard for birthday and bead count inputs
- Clear labels and placeholder text
- Prominent "开始分析" button
- Separate section for record query

**Result Screen**:
- Scrollable container for all content
- Record info at top (ID and birthday)
- Large radar chart (full width, 300dp height)
- Imbalance rate with visual progress bar
- Crystal recommendations in card layout
- Action buttons at bottom (generate image, new analysis)

**Share Image Preview**:
- Modal overlay with generated image
- Download and share buttons
- Close button

### Color Scheme

- Primary: #667eea (purple-blue)
- Secondary: #4CAF50 (green)
- Background: #f5f5f5 (light gray)
- Text: #333333 (dark gray)
- Error: #f44336 (red)
- Dimension colors: Yellow, Pink, Blue, Purple, Green

### Typography

- Headers: 20-24sp, bold
- Body text: 16sp, regular
- Small text: 14sp, regular
- Input text: 18sp, regular

### Accessibility

- Minimum font size: 14sp
- Minimum touch target: 44x44 dp
- Sufficient color contrast (WCAG AA)
- Screen reader support for all interactive elements

## Build and Deployment

### Development Environment Setup

1. Install Node.js (v16+)
2. Install React Native CLI: `npm install -g react-native-cli`
3. Install Android Studio with Android SDK
4. Configure Android SDK path in environment variables
5. Install project dependencies: `npm install`

### Build Configuration

**android/app/build.gradle**:
```gradle
android {
    compileSdkVersion 33
    
    defaultConfig {
        applicationId "com.crystalenergy"
        minSdkVersion 21
        targetSdkVersion 33
        versionCode 1
        versionName "1.0.0"
    }
    
    signingConfigs {
        release {
            storeFile file('release.keystore')
            storePassword System.getenv("KEYSTORE_PASSWORD")
            keyAlias System.getenv("KEY_ALIAS")
            keyPassword System.getenv("KEY_PASSWORD")
        }
    }
    
    buildTypes {
        release {
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
            signingConfig signingConfigs.release
        }
    }
}
```

### Build Commands

**Debug Build**:
```bash
npx react-native run-android
```

**Release Build**:
```bash
cd android
./gradlew assembleRelease
```

**Output**: `android/app/build/outputs/apk/release/app-release.apk`

### APK Signing

1. Generate keystore:
```bash
keytool -genkeypair -v -storetype PKCS12 -keystore release.keystore -alias crystal-energy -keyalg RSA -keysize 2048 -validity 10000
```

2. Configure signing in build.gradle (see above)
3. Set environment variables for passwords
4. Build signed APK

### Distribution

- **Direct Distribution**: Share APK file directly
- **Google Play Store**: Upload signed APK to Play Console
- **Internal Testing**: Use Google Play Internal Testing track

## Performance Considerations

### Optimization Strategies

1. **Lazy Loading**: Load chart library only when needed
2. **Memoization**: Cache calculation results for same inputs
3. **Database Indexing**: Index record ID for fast queries
4. **Image Optimization**: Compress generated images before saving
5. **Bundle Size**: Use Hermes engine to reduce bundle size

### Performance Targets

- App launch time: < 2 seconds
- Analysis calculation: < 100ms
- Chart rendering: < 500ms
- Image generation: < 2 seconds
- Database query: < 50ms

## Future Enhancements

1. **Data Export**: Export all records to CSV or JSON
2. **Batch Analysis**: Analyze multiple birthdays at once
3. **Comparison View**: Compare two or more analysis results
4. **Custom Crystal Database**: Allow users to add custom crystals
5. **Cloud Sync**: Optional cloud backup and sync across devices
6. **iOS Version**: Port to iOS using same React Native codebase
7. **Dark Mode**: Add dark theme support
8. **Localization**: Add English language support
9. **Widget**: Home screen widget showing latest analysis
10. **Notifications**: Reminder to check energy balance periodically
