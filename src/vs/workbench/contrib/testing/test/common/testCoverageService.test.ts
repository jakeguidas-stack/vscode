/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as assert from 'assert';
import { ensureNoDisposablesAreLeakedInTestSuite } from '../../../../../base/test/common/utils.js';
import { TestCoverageService } from '../../common/testCoverageService.js';
import { TestId } from '../../common/testId.js';
import { createMockLiveTestResult } from './testUtils.js';
import { TestCoverage } from '../../common/testCoverage.js';
import { observableValue } from '../../../../../base/common/observable.js';

suite('TestCoverageService', () => {
	let mockContextKeyService: any;
	let mockResultService: any;
	let mockConfigService: any;
	let mockViewsService: any;
	let service: TestCoverageService;

	const ds = ensureNoDisposablesAreLeakedInTestSuite();

	setup(() => {
		mockContextKeyService = {
			createKey: () => ({
				set: () => {},
				get: () => {},
				reset: () => {}
			})
		};

		mockResultService = {
			onResultsChanged: () => ({ dispose: () => {} })
		};

		mockConfigService = {
			getValue: () => true,
			onDidChangeConfiguration: () => ({ dispose: () => {} })
		};

		mockViewsService = {
			openView: () => ({ then: (resolve: any) => resolve() }),
			called: false,
			notCalled: true
		};

		service = ds.add(new TestCoverageService(
			mockContextKeyService,
			mockResultService,
			mockConfigService,
			mockViewsService
		));
	});

	teardown(() => {
	});

	test('should initialize with default values', () => {
		assert.strictEqual(service.selected.get(), undefined);
		assert.strictEqual(service.filterToTest.get(), undefined);
		assert.strictEqual(service.showInline.get(), false);
	});

	test('should handle openCoverage', () => {
		const mockTask = {
			coverage: observableValue('coverage', new TestCoverage(
				createMockLiveTestResult(),
				'task-1',
				{ extUri: { ignorePathCasing: () => true } } as any,
				{ getCoverageDetails: () => ({ then: (resolve: any) => resolve([]) }) }
			))
		};

		service.openCoverage(mockTask as any, true);

		assert.ok(service.selected.get());
	});

	test('should handle openCoverage without focus', () => {
		const mockTask = {
			coverage: observableValue('coverage', new TestCoverage(
				createMockLiveTestResult(),
				'task-1',
				{ extUri: { ignorePathCasing: () => true } } as any,
				{ getCoverageDetails: () => ({ then: (resolve: any) => resolve([]) }) }
			))
		};

		service.openCoverage(mockTask as any, false);

		assert.ok(service.selected.get());
	});

	test('should handle openCoverage with no coverage', () => {
		const mockTask = {
			coverage: observableValue('coverage', undefined)
		};

		service.openCoverage(mockTask as any, true);

		assert.strictEqual(service.selected.get(), undefined);
	});

	test('should handle closeCoverage', () => {
		const mockCoverage = new TestCoverage(
			createMockLiveTestResult(),
			'task-1',
			{ extUri: { ignorePathCasing: () => true } } as any,
			{ getCoverageDetails: () => ({ then: (resolve: any) => resolve([]) }) }
		);

		service.selected.set(mockCoverage, undefined);
		assert.ok(service.selected.get());

		service.closeCoverage();
		assert.strictEqual(service.selected.get(), undefined);
	});

	test('should handle filterToTest changes', () => {
		const testId = TestId.fromString('test-1');

		service.filterToTest.set(testId, undefined);
		assert.strictEqual(service.filterToTest.get(), testId);

		service.filterToTest.set(undefined, undefined);
		assert.strictEqual(service.filterToTest.get(), undefined);
	});

	test('should handle showInline changes', () => {
		assert.strictEqual(service.showInline.get(), false);

		service.showInline.set(true, undefined);
		assert.strictEqual(service.showInline.get(), true);

		service.showInline.set(false, undefined);
		assert.strictEqual(service.showInline.get(), false);
	});

	test('should handle result service events for completed tasks', () => {
		const mockCoverage = new TestCoverage(
				createMockLiveTestResult(),
			'task-1',
			{ extUri: { ignorePathCasing: () => true } } as any,
				{ getCoverageDetails: () => ({ then: (resolve: any) => resolve([]) }) }
		);

		const mockTask = {
			coverage: observableValue('coverage', mockCoverage)
		};

		const mockEvent = {
			completed: {
				tasks: [mockTask]
			}
		};

		const onResultsChangedCallback = mockResultService.onResultsChanged.getCall(0).args[0];
		onResultsChangedCallback(mockEvent);

		assert.ok(service.selected.get());
	});

	test('should handle result service events for removed tasks', () => {
		const mockCoverage = new TestCoverage(
			createMockLiveTestResult(),
			'task-1',
			{ extUri: { ignorePathCasing: () => true } } as any,
			{ getCoverageDetails: () => ({ then: (resolve: any) => resolve([]) }) }
		);

		service.selected.set(mockCoverage, undefined);

		const mockEvent = {
			removed: [{
				tasks: [{ id: 'task-1' }]
			}]
		};

		const onResultsChangedCallback = mockResultService.onResultsChanged.getCall(0).args[0];
		onResultsChangedCallback(mockEvent);

		assert.strictEqual(service.selected.get(), undefined);
	});

	test('should not close coverage for unrelated removed tasks', () => {
		const mockCoverage = new TestCoverage(
			createMockLiveTestResult(),
			'task-1',
			{ extUri: { ignorePathCasing: () => true } } as any,
			{ getCoverageDetails: () => ({ then: (resolve: any) => resolve([]) }) }
		);

		service.selected.set(mockCoverage, undefined);

		const mockEvent = {
			removed: [{
				tasks: [{ id: 'different-task' }]
			}]
		};

		const onResultsChangedCallback = mockResultService.onResultsChanged.getCall(0).args[0];
		onResultsChangedCallback(mockEvent);

		assert.ok(service.selected.get());
	});
});
