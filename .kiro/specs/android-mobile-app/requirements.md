# Requirements Document

## Introduction

本项目旨在将现有的 crystal-energy Web 应用（五维能量水晶分析系统）重构为一个功能完整的安卓手机端应用。该应用将保留原有的所有核心功能，包括五维能量分析、水晶推荐、历史记录管理和分享图片生成，并针对移动端进行优化，最终能够打包成可安装的 APK 文件。

## Glossary

- **System**: 五维能量水晶分析安卓应用
- **User**: 使用该应用的安卓手机用户
- **Five Dimensions**: 五维能量，包括事业、家庭、情感、灵感才能、健康五个维度
- **Birthday Format**: 出生日期格式，YYMMDD（6位数字）
- **Imbalance Rate**: 失衡率，表示用户五维能量与基准线（60分）的偏离程度
- **Single Crystal**: 单一水晶推荐，针对最薄弱维度的水晶推荐
- **Balance Bracelet**: 平衡手串，根据各维度缺失量智能分配珠子数量的手串推荐
- **Record**: 分析记录，包含用户的生日、五维得分、失衡率和水晶推荐信息
- **SQLite Database**: 本地 SQLite 数据库，用于存储分析记录
- **Radar Chart**: 雷达图，用于可视化展示五维能量得分
- **APK**: Android Package，安卓应用安装包

## Requirements

### Requirement 1

**User Story:** 作为用户，我希望能够输入出生日期并获得五维能量分析结果，以便了解自己的能量分布情况。

#### Acceptance Criteria

1. WHEN a User inputs a six-digit birthday in YYMMDD format THEN the System SHALL validate the format and accept valid inputs
2. WHEN a User submits a valid birthday THEN the System SHALL calculate five dimension scores (career, family, emotion, inspiration, health) ranging from 25 to 95
3. WHEN the System calculates dimension scores THEN the System SHALL use the birthday digit decomposition algorithm consistent with the original web application
4. WHEN a User inputs an invalid birthday format THEN the System SHALL display an error message and prevent submission
5. WHEN the System completes analysis THEN the System SHALL display all five dimension scores to the User

### Requirement 2

**User Story:** 作为用户，我希望能够通过雷达图直观地看到我的五维能量分布，以便快速理解我的能量状态。

#### Acceptance Criteria

1. WHEN the System displays analysis results THEN the System SHALL render a radar chart with five axes representing the five dimensions
2. WHEN the System renders the radar chart THEN the System SHALL display both the User's scores and a baseline reference line at 60 points
3. WHEN the System renders the radar chart THEN the System SHALL use distinct colors and styles to differentiate the User's data from the baseline
4. WHEN the User views the radar chart THEN the System SHALL ensure the chart is responsive and properly sized for mobile screens
5. WHEN the System renders the radar chart THEN the System SHALL label each axis with the corresponding dimension name in Chinese

### Requirement 3

**User Story:** 作为用户，我希望系统能够计算并显示我的失衡率，以便了解我的能量平衡程度。

#### Acceptance Criteria

1. WHEN the System calculates dimension scores THEN the System SHALL compute the imbalance rate using the formula: Σ|score - 60| / (60 × 5) × 100%
2. WHEN the System displays the imbalance rate THEN the System SHALL show the percentage value with one decimal place
3. WHEN the System displays the imbalance rate THEN the System SHALL include a visual progress bar indicating the imbalance level
4. WHEN the imbalance rate is calculated THEN the System SHALL ensure the value is between 0% and 100%

### Requirement 4

**User Story:** 作为用户，我希望获得针对性的水晶推荐，以便选择合适的水晶来平衡我的能量。

#### Acceptance Criteria

1. WHEN the System completes dimension analysis THEN the System SHALL recommend a single crystal targeting the weakest dimension
2. WHEN the System recommends a single crystal THEN the System SHALL display the crystal name, target dimension, and representative color
3. WHEN the System generates balance bracelet recommendations THEN the System SHALL allocate bead counts proportionally based on dimension deficits below the 60-point baseline
4. WHEN a User specifies total bead count THEN the System SHALL distribute beads according to the specified total (default 14 beads)
5. WHEN all dimensions are above the baseline THEN the System SHALL distribute beads evenly across all five dimensions
6. WHEN the System displays balance bracelet recommendations THEN the System SHALL show each crystal type, corresponding dimension, and bead count

### Requirement 5

**User Story:** 作为用户，我希望能够保存和查询历史分析记录，以便追踪不同时期的能量状态或查看他人的分析结果。

#### Acceptance Criteria

1. WHEN the System completes a new analysis THEN the System SHALL save the record to the local SQLite database with an auto-incrementing ID
2. WHEN the System saves a record THEN the System SHALL store birthday, all five dimension scores, imbalance rate, single crystal recommendation, and balance bracelet recommendation
3. WHEN a User inputs a record ID THEN the System SHALL query the database and retrieve the corresponding record
4. WHEN a record is found THEN the System SHALL display all saved information including scores, recommendations, and creation timestamp
5. WHEN a User queries a non-existent record ID THEN the System SHALL display an error message indicating the record does not exist

### Requirement 6

**User Story:** 作为用户，我希望能够生成并分享包含分析结果的图片，以便将结果分享给朋友或保存到相册。

#### Acceptance Criteria

1. WHEN a User requests to generate a share image THEN the System SHALL create a composite image containing the record ID, birthday, radar chart, imbalance rate, and crystal recommendations
2. WHEN the System generates the share image THEN the System SHALL render the image at high resolution suitable for mobile sharing
3. WHEN the share image is generated THEN the System SHALL provide options to save the image to the device gallery or share via other apps
4. WHEN a User saves the image THEN the System SHALL request necessary storage permissions and save the image to the device
5. WHEN the System generates the share image THEN the System SHALL format all text and graphics to be clearly readable on mobile devices

### Requirement 7

**User Story:** 作为用户，我希望应用界面简洁美观且易于操作，以便在手机上获得良好的使用体验。

#### Acceptance Criteria

1. WHEN the System displays the user interface THEN the System SHALL use a mobile-optimized layout with touch-friendly controls
2. WHEN a User interacts with input fields THEN the System SHALL display appropriate mobile keyboards (numeric for birthday and bead count)
3. WHEN the System displays results THEN the System SHALL use scrollable views to accommodate all content on various screen sizes
4. WHEN a User navigates between sections THEN the System SHALL provide smooth transitions and clear visual feedback
5. WHEN the System displays text and graphics THEN the System SHALL ensure readability with appropriate font sizes and contrast ratios for mobile screens

### Requirement 8

**User Story:** 作为用户，我希望应用能够离线工作，以便在没有网络连接的情况下也能使用所有功能。

#### Acceptance Criteria

1. WHEN the System performs calculations THEN the System SHALL execute all computation logic locally without requiring network connectivity
2. WHEN the System accesses the database THEN the System SHALL use a local SQLite database stored on the device
3. WHEN the System renders charts and graphics THEN the System SHALL use local rendering libraries without external dependencies
4. WHEN a User launches the application THEN the System SHALL function fully without checking for network availability

### Requirement 9

**User Story:** 作为开发者，我希望能够将应用打包成 APK 文件，以便分发和安装到安卓设备上。

#### Acceptance Criteria

1. WHEN the development is complete THEN the System SHALL provide a build configuration for generating a signed APK file
2. WHEN the build process executes THEN the System SHALL bundle all necessary assets, code, and dependencies into the APK
3. WHEN the APK is generated THEN the System SHALL ensure the package is installable on Android devices running API level 21 (Android 5.0) or higher
4. WHEN the APK is installed THEN the System SHALL request only necessary permissions (storage for saving images)
5. WHEN the build process completes THEN the System SHALL produce an APK file ready for distribution

### Requirement 10

**User Story:** 作为用户，我希望应用能够正确解析不同年代的出生日期，以便准确分析各个年龄段用户的能量。

#### Acceptance Criteria

1. WHEN a User inputs a birthday with YY >= 50 THEN the System SHALL interpret the year as 19YY (e.g., 95 → 1995)
2. WHEN a User inputs a birthday with YY < 50 THEN the System SHALL interpret the year as 20YY (e.g., 23 → 2023)
3. WHEN the System displays the birthday THEN the System SHALL show the full four-digit year in the format YYYY年MM月DD日
4. WHEN the System validates birthday input THEN the System SHALL ensure the month is between 01 and 12 and the day is between 01 and 31

### Requirement 11

**User Story:** 作为用户，我希望能够自定义手串珠子数量，以便根据实际需求获得不同的配珠方案。

#### Acceptance Criteria

1. WHEN a User views the input form THEN the System SHALL provide an input field for specifying total bead count with a default value of 14
2. WHEN a User modifies the bead count THEN the System SHALL accept values between 8 and 30 beads
3. WHEN a User inputs a bead count outside the valid range THEN the System SHALL display a validation error and prevent submission
4. WHEN the System calculates balance bracelet recommendations THEN the System SHALL use the User-specified bead count for distribution
