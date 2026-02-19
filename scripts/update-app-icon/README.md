# App Icon Update Script

Automated tool to convert and apply `fengmian.png` as the application icon for both iOS and Android platforms in the React Native project (五维能量水晶 - CrystalEnergyMobile).

## Overview

This script automates the complete process of:
1. Validating the source image
2. Generating all required icon sizes for iOS and Android
3. Replacing icon files in the correct directories
4. Updating iOS Contents.json configuration
5. Verifying the installation
6. Generating an operation report

## Requirements

- Node.js >= 18
- TypeScript 5.0.4
- Sharp image processing library (already installed)
- Source image: `fengmian.png` (1024x1024 or larger, PNG format)

## Installation

Dependencies are already installed. If you need to reinstall:

```bash
npm install --save-dev sharp @types/sharp
```

## Directory Structure

```
scripts/update-app-icon/
├── generators/          # Icon generation modules
├── managers/            # File and config management
├── utils/               # Utility functions and logger
├── validators/          # Image validation
├── verifiers/           # Verification system
├── constants.ts         # Icon specifications
├── types.ts             # TypeScript type definitions
├── tsconfig.json        # TypeScript configuration
└── README.md            # This file
```

## Icon Specifications

### iOS Icons
- 20x20 (@2x, @3x) - iPhone Notification
- 29x29 (@2x, @3x) - iPhone Settings
- 40x40 (@2x, @3x) - iPhone Spotlight
- 60x60 (@2x, @3x) - iPhone App Icon
- 1024x1024 (@1x) - App Store Icon

### Android Icons
- 48x48 (mdpi)
- 72x72 (hdpi)
- 96x96 (xhdpi)
- 144x144 (xxhdpi)
- 192x192 (xxxhdpi)

## Usage

Once the main script is implemented, you can run:

```bash
# Use default source image (./fengmian.png)
npm run update-icon

# Specify a custom source image
npm run update-icon -- --source ./path/to/icon.png

# Enable verbose logging
npm run update-icon -- --verbose

# Skip verification (not recommended)
npm run update-icon -- --skip-verification
```

## Target Directories

### iOS
```
ios/CrystalEnergyMobile/Images.xcassets/AppIcon.appiconset/
```

### Android
```
android/app/src/main/res/
├── mipmap-mdpi/
├── mipmap-hdpi/
├── mipmap-xhdpi/
├── mipmap-xxhdpi/
└── mipmap-xxxhdpi/
```

## Development

### Running Tests

```bash
# Run all tests
npm test

# Run property-based tests
npm test -- --testNamePattern="Property"

# Run unit tests
npm test -- --testNamePattern="Unit"

# Check test coverage
npm test -- --coverage
```

### Building

```bash
# Compile TypeScript
npx tsc -p scripts/update-app-icon/tsconfig.json
```

## Implementation Status

- [x] Task 1: Project setup and dependencies installation
- [ ] Task 2: Image Validator
- [ ] Task 3: Icon Generator
- [ ] Task 4: File Manager
- [ ] Task 5: Config Manager
- [ ] Task 6: Verification System
- [ ] Task 7: Main Script and Integration
- [ ] Task 8: npm Scripts and Documentation
- [ ] Task 9: End-to-End Integration Tests

## Architecture

The system follows a modular design with clear separation of concerns:

1. **Image Validator**: Validates source image format and dimensions
2. **Icon Generator**: Generates all required icon sizes using Sharp
3. **File Manager**: Handles file copying and directory management
4. **Config Manager**: Updates iOS Contents.json configuration
5. **Verification System**: Verifies icon installation completeness
6. **Main Script**: Orchestrates the entire workflow

## Error Handling

The script includes comprehensive error handling for:
- Invalid source images
- File system errors
- Icon generation failures
- Configuration file errors
- Verification failures

All errors are reported with clear messages and recovery suggestions.

## License

This is an internal development tool for the CrystalEnergyMobile project.
