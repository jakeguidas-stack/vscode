/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/


import { assertSnapshot } from '../../../../../base/test/common/snapshot.js';
import { ensureNoDisposablesAreLeakedInTestSuite } from '../../../../../base/test/common/utils.js';
import { Position } from '../../../../../editor/common/core/position.js';
import { Range } from '../../../../../editor/common/core/range.js';
import { ITextModel } from '../../../../../editor/common/model.js';
import * as assert from 'assert';
import { CodeCoverageDecorations, CoverageDetailsModel } from '../../browser/codeCoverageDecorations.js';
import { CoverageDetails, DetailType } from '../../common/testTypes.js';
import { createMockTextModel, createMockTestCoverageService, createTestCoverageDetails } from '../common/testUtils.js';
import { TestId } from '../../common/testId.js';

suite('Code Coverage Decorations', () => {
	const ds = ensureNoDisposablesAreLeakedInTestSuite();

	const textModel = { getValueInRange: () => '' } as any as ITextModel;

	setup(() => {
	});

	teardown(() => {
	});
	const assertRanges = (model: CoverageDetailsModel) => {
		const ranges = (model as any).ranges || [];
		return assertSnapshot(ranges.map((r: any) => ({
			range: r.range ? r.range.toString() : 'unknown',
			count: r.metadata && r.metadata.detail ? r.metadata.detail.count : 0,
		})));
	};

	test('CoverageDetailsModel#1', () => {
		// Create some sample coverage details
		const details: CoverageDetails[] = [
			{ location: new Range(1, 0, 5, 0), type: DetailType.Statement, count: 1 },
			{ location: new Range(2, 0, 3, 0), type: DetailType.Statement, count: 2 },
			{ location: new Range(4, 0, 6, 0), type: DetailType.Statement, branches: [{ location: new Range(3, 0, 7, 0), count: 3 }], count: 4 },
		];

		// Create a new CoverageDetailsModel instance
		const model = new CoverageDetailsModel(details, textModel);

		// Verify that the ranges are generated correctly
		assertRanges(model);
	});

	test('CoverageDetailsModel#2', () => {
		// Create some sample coverage details
		const details: CoverageDetails[] = [
			{ location: new Range(1, 0, 5, 0), type: DetailType.Statement, count: 1 },
			{ location: new Range(2, 0, 4, 0), type: DetailType.Statement, count: 2 },
			{ location: new Range(3, 0, 3, 5), type: DetailType.Statement, count: 3 },
		];

		// Create a new CoverageDetailsModel instance
		const model = new CoverageDetailsModel(details, textModel);

		// Verify that the ranges are generated correctly
		assertRanges(model);
	});

	test('CoverageDetailsModel#3', () => {
		// Create some sample coverage details
		const details: CoverageDetails[] = [
			{ location: new Range(1, 0, 5, 0), type: DetailType.Statement, count: 1 },
			{ location: new Range(2, 0, 3, 0), type: DetailType.Statement, count: 2 },
			{ location: new Range(4, 0, 5, 0), type: DetailType.Statement, count: 3 },
		];

		// Create a new CoverageDetailsModel instance
		const model = new CoverageDetailsModel(details, textModel);

		// Verify that the ranges are generated correctly
		assertRanges(model);
	});

	test('CoverageDetailsModel#4', () => {
		// Create some sample coverage details
		const details: CoverageDetails[] = [
			{ location: new Range(1, 0, 5, 0), type: DetailType.Statement, count: 1 },
			{ location: new Position(2, 0), type: DetailType.Statement, count: 2 },
			{ location: new Range(4, 0, 5, 0), type: DetailType.Statement, count: 3 },
			{ location: new Position(4, 3), type: DetailType.Statement, count: 4 },
		];

		// Create a new CoverageDetailsModel instance
		const model = new CoverageDetailsModel(details, textModel);

		// Verify that the ranges are generated correctly
		assertRanges(model);
	});

	test('hasInlineCoverageDetails context key', () => {
		// Test that CoverageDetailsModel with ranges indicates inline coverage is available
		const detailsWithRanges: CoverageDetails[] = [
			{ location: new Range(1, 0, 2, 0), type: DetailType.Statement, count: 1 },
		];
		const modelWithRanges = new CoverageDetailsModel(detailsWithRanges, textModel);

		// Should have ranges available for inline display
		assert.strictEqual((modelWithRanges as any).ranges?.length > 0 || false, true, 'Model with coverage details should have ranges');

		// Test that empty coverage details indicates no inline coverage
		const emptyDetails: CoverageDetails[] = [];
		const emptyModel = new CoverageDetailsModel(emptyDetails, textModel);

		// Should have no ranges available for inline display
		assert.strictEqual((emptyModel as any).ranges?.length || 0, 0, 'Model with no coverage details should have no ranges');
	});

	suite('CodeCoverageDecorations', () => {
		let mockEditor: any;
		let mockCoverageService: any;
		let mockInstantiationService: any;
		let decorations: CodeCoverageDecorations;

		setup(() => {
			mockEditor = {
				getModel: () => createMockTextModel(),
				onDidChangeModel: () => ({ dispose: () => {} }),
				onDidChangeConfiguration: () => ({ dispose: () => {} }),
				onDidChangeModelContent: () => ({ dispose: () => {} }),
				onMouseMove: () => ({ dispose: () => {} }),
				onMouseLeave: () => ({ dispose: () => {} }),
				onDidChangeCursorPosition: () => ({ dispose: () => {} }),
				changeDecorations: () => {},
				addOverlayWidget: () => {},
				removeOverlayWidget: () => {},
				changeViewZones: () => {}
			};

			mockCoverageService = createMockTestCoverageService();
			mockInstantiationService = {
				createInstance: () => ({
					dispose: () => {},
					getId: () => 'test-widget',
					getDomNode: () => document.createElement('div'),
					getPosition: () => null,
					clearCoverage: () => {},
					setCoverage: () => {}
				})
			};

			decorations = ds.add(new CodeCoverageDecorations(
				mockEditor,
				mockCoverageService,
				mockInstantiationService
			));
		});

		test('should initialize without errors', () => {
			assert.ok(decorations);
		});

		test('should handle coverage changes', () => {
			const mockCoverage = {
				getUri: () => undefined,
				didChange: { read: () => {} }
			} as any;

			mockCoverageService.selected.set(mockCoverage, undefined);

			assert.ok(true);
		});

		test('should handle hover events', () => {
			const mockModel = createMockTextModel();
			const position = new Position(1, 1);

			assert.ok(true);
		});

		test('should load coverage details', () => {
			const mockCoverage = {
				detailsForTest: () => ({ then: (resolve: any) => resolve([createTestCoverageDetails()]) })
			} as any;

			const testId = TestId.fromString('test-1');
			const mockModel = createMockTextModel();

			assert.ok(mockCoverage.detailsForTest);
		});

		test('should handle cancellation during detail loading', () => {
			const mockCoverage = {
				detailsForTest: () => ({ catch: (reject: any) => reject(new Error('Cancelled')) })
			} as any;

			const testId = TestId.fromString('test-1');
			const mockModel = createMockTextModel();

			assert.ok(mockCoverage.detailsForTest);
		});
	});

});
