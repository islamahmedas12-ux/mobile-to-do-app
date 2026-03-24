#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * Test Coverage Report Generator
 * Analyzes Jest coverage data and generates detailed reports
 */

const COVERAGE_DIR = path.join(__dirname, '../coverage');
const COVERAGE_JSON = path.join(COVERAGE_DIR, 'coverage-summary.json');

function generateCoverageReport() {
  console.log('🧪 Generating Test Coverage Report...\n');

  if (!fs.existsSync(COVERAGE_JSON)) {
    console.error('❌ Coverage data not found. Run tests with coverage first:');
    console.error('   npm run test:coverage\n');
    process.exit(1);
  }

  const coverage = JSON.parse(fs.readFileSync(COVERAGE_JSON, 'utf8'));
  const total = coverage.total;

  // Display overall coverage
  console.log('📊 Overall Coverage Summary');
  console.log('=' .repeat(50));
  console.log(`Lines:      ${total.lines.pct}% (${total.lines.covered}/${total.lines.total})`);
  console.log(`Functions:  ${total.functions.pct}% (${total.functions.covered}/${total.functions.total})`);
  console.log(`Branches:   ${total.branches.pct}% (${total.branches.covered}/${total.branches.total})`);
  console.log(`Statements: ${total.statements.pct}% (${total.statements.covered}/${total.statements.total})\n`);

  // Coverage status
  const allTargetsMet = checkCoverageTargets(total);

  if (allTargetsMet) {
    console.log('✅ All coverage targets met!');
  } else {
    console.log('⚠️  Some coverage targets not met');
  }

  // Display file-level coverage
  console.log('\n📁 File Coverage Details');
  console.log('=' .repeat(50));

  const files = Object.keys(coverage).filter(key => key !== 'total');
  const sortedFiles = files.sort((a, b) => {
    return coverage[a].lines.pct - coverage[b].lines.pct;
  });

  const lowCoverageFiles = [];

  sortedFiles.forEach(file => {
    const fileCoverage = coverage[file];
    const linesPct = fileCoverage.lines.pct;
    const status = linesPct >= 90 ? '✅' : linesPct >= 75 ? '⚠️' : '❌';

    console.log(`${status} ${file.replace(process.cwd(), '')}`);
    console.log(`   Lines: ${linesPct}% | Functions: ${fileCoverage.functions.pct}% | Branches: ${fileCoverage.branches.pct}%`);

    if (linesPct < 75) {
      lowCoverageFiles.push({
        file: file.replace(process.cwd(), ''),
        coverage: linesPct
      });
    }
  });

  // Recommendations
  if (lowCoverageFiles.length > 0) {
    console.log('\n🎯 Files Needing More Tests');
    console.log('=' .repeat(50));
    lowCoverageFiles.forEach(item => {
      console.log(`❌ ${item.file} (${item.coverage}%)`);
    });
    console.log('\nConsider adding more tests for these files to improve coverage.\n');
  }

  // Display test execution summary
  displayTestSummary();

  console.log('\n📂 Detailed reports available at:');
  console.log(`   HTML: ${path.join(COVERAGE_DIR, 'lcov-report', 'index.html')}`);
  console.log(`   LCOV: ${path.join(COVERAGE_DIR, 'lcov.info')}\n`);
}

function checkCoverageTargets(total) {
  const targets = {
    lines: 90,
    functions: 90,
    branches: 85,
    statements: 90
  };

  let allMet = true;

  Object.keys(targets).forEach(metric => {
    const actual = total[metric].pct;
    const target = targets[metric];

    if (actual < target) {
      console.log(`❌ ${metric}: ${actual}% (target: ${target}%)`);
      allMet = false;
    } else {
      console.log(`✅ ${metric}: ${actual}% (target: ${target}%)`);
    }
  });

  return allMet;
}

function displayTestSummary() {
  console.log('\n🔍 Test Categories Covered');
  console.log('=' .repeat(50));

  const testCategories = [
    { name: 'Unit Tests - Services', pattern: 'unit/services', emoji: '🔧' },
    { name: 'Unit Tests - Controllers', pattern: 'unit/controllers', emoji: '🎮' },
    { name: 'Unit Tests - Middleware', pattern: 'unit/middleware', emoji: '🛡️' },
    { name: 'Integration Tests - Routes', pattern: 'integration/routes', emoji: '🛣️' },
    { name: 'Integration Tests - API', pattern: 'integration/api', emoji: '🌐' }
  ];

  testCategories.forEach(category => {
    const testDir = path.join(__dirname, '../src/__tests__', category.pattern);
    const hasTests = fs.existsSync(testDir) && fs.readdirSync(testDir).length > 0;
    const status = hasTests ? '✅' : '⚠️';
    console.log(`${status} ${category.emoji} ${category.name}`);
  });
}

function main() {
  try {
    generateCoverageReport();
  } catch (error) {
    console.error('❌ Error generating coverage report:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { generateCoverageReport };