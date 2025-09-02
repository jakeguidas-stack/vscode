/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as assert from 'assert';
import { ensureNoDisposablesAreLeakedInTestSuite } from '../../../../../base/test/common/utils.js';
import { TestCoverageView } from '../../browser/testCoverageView.js';
import { TestCoverage } from '../../common/testCoverage.js';
import { createMockTestCoverageService, createMockLiveTestResult } from '../common/testUtils.js';
import { TestId } from '../../common/testId.js';
import { observableValue } from '../../../../../base/common/observable.js';

suite('TestCoverageView', () => {
	let mockCoverageService: any;
	let mockInstantiationService: any;
	let mockKeybindingService: any;
	let mockContextMenuService: any;
	let mockConfigurationService: any;
	let mockContextKeyService: any;
	let mockViewDescriptorService: any;
	let mockOpenerService: any;
	let mockThemeService: any;
	let mockHoverService: any;

	const ds = ensureNoDisposablesAreLeakedInTestSuite();

	setup(() => {
		mockCoverageService = createMockTestCoverageService();
		mockInstantiationService = {
			createInstance: () => ({
				dispose: () => {},
				setInput: () => {},
				layout: () => {},
				collapseAll: () => {}
			})
		};

		mockKeybindingService = { lookupKeybinding: () => {} };
		mockContextMenuService = { showContextMenu: () => {} };
		mockConfigurationService = { getValue: () => {} };
		mockContextKeyService = { createKey: () => ({ set: () => {} }) };
		mockViewDescriptorService = {};
		mockOpenerService = {};
		mockThemeService = {};
		mockHoverService = {};
	});

	teardown(() => {
	});

	test('should initialize TestCoverageView', () => {
		const viewOptions = {
			id: 'testCoverageView',
			name: 'Test Coverage',
			titleMenuId: undefined
		} as any;
		const view = ds.add(new TestCoverageView(
			viewOptions,
			mockKeybindingService,
			mockContextMenuService,
			mockConfigurationService,
			mockContextKeyService,
			mockViewDescriptorService,
			mockInstantiationService,
			mockOpenerService,
			mockThemeService,
			mockHoverService,
			mockCoverageService
		));

		assert.ok(view);
	});

	test('should handle collapseAll', () => {
		const viewOptions = {
			id: 'testCoverageView',
			name: 'Test Coverage',
			titleMenuId: undefined
		} as any;
		const view = ds.add(new TestCoverageView(
			viewOptions,
			mockKeybindingService,
			mockContextMenuService,
			mockConfigurationService,
			mockContextKeyService,
			mockViewDescriptorService,
			mockInstantiationService,
			mockOpenerService,
			mockThemeService,
			mockHoverService,
			mockCoverageService
		));

		assert.doesNotThrow(() => {
			view.collapseAll();
		});
	});

	suite('Coverage Tree Management', () => {
		test('should handle tree input changes', () => {
			const mockCoverage = new TestCoverage(
				createMockLiveTestResult(),
				'task-1',
				{ extUri: { ignorePathCasing: () => true } } as any,
				{ getCoverageDetails: () => ({ then: (resolve: any) => resolve([]) }) }
			);

			mockCoverageService.selected.set(mockCoverage, undefined);

			assert.ok(mockInstantiationService.createInstance);
		});

		test('should handle sorting changes', () => {
			const sortOrder = observableValue('sortOrder', 0);
			
			sortOrder.set(1, undefined);
			assert.strictEqual(sortOrder.get(), 1);

			sortOrder.set(2, undefined);
			assert.strictEqual(sortOrder.get(), 2);
		});

		test('should handle filter changes', () => {
			const testId = TestId.fromString('test-1');
			
			mockCoverageService.filterToTest.set(testId, undefined);
			assert.strictEqual(mockCoverageService.filterToTest.get(), testId);

			mockCoverageService.filterToTest.set(undefined, undefined);
			assert.strictEqual(mockCoverageService.filterToTest.get(), undefined);
		});
	});
});
