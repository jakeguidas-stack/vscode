/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { URI } from '../../../../../base/common/uri.js';
import { IObservable, observableValue } from '../../../../../base/common/observable.js';
import { TestId } from '../../common/testId.js';
import { ICoverageAccessor, TestCoverage } from '../../common/testCoverage.js';
import { ITestCoverageService } from '../../common/testCoverageService.js';
import { LiveTestResult } from '../../common/testResult.js';
import { CoverageDetails, DetailType, IFileCoverage, ICoverageCount } from '../../common/testTypes.js';
import { Range } from '../../../../../editor/common/core/range.js';
import { ITextModel } from '../../../../../editor/common/model.js';

export function createMockCoverageAccessor(): ICoverageAccessor {
	return {
		getCoverageDetails: () => ({ then: (resolve: any) => resolve([]) } as any)
	};
}

export function createMockTestCoverageService(): ITestCoverageService {
	return {
		_serviceBrand: undefined,
		selected: observableValue<TestCoverage | undefined>('testCoverage', undefined),
		filterToTest: observableValue<TestId | undefined>('filterToTest', undefined),
		showInline: observableValue('inlineCoverage', false),
		openCoverage: () => ({ then: (resolve: any) => resolve() } as any),
		closeCoverage: () => {}
	};
}

export function createMockTextModel(): ITextModel {
	return {
		getValueInRange: () => 'mock code',
		getAllDecorations: () => [],
		getDecorationsInRange: () => [],
		changeDecorations: () => {},
		uri: URI.file('/test/file.ts')
	} as any;
}

export function createTestFileCoverage(overrides: any = {}): IFileCoverage {
	return {
		id: 'test-file-1',
		uri: URI.file('/test/file.ts'),
		statement: { covered: 10, total: 20 },
		branch: { covered: 5, total: 10 },
		declaration: { covered: 2, total: 5 },
		...overrides
	};
}

export function createTestCoverageDetails(overrides: any = {}): CoverageDetails {
	const base: CoverageDetails = {
		location: new Range(1, 1, 1, 10),
		type: DetailType.Statement,
		count: 1
	};
	return { ...base, ...overrides };
}

export function createTestCoverageCount(covered: number, total: number): ICoverageCount {
	return { covered, total };
}

export function createMockLiveTestResult(): LiveTestResult {
	return {
		id: 'test-result-1',
		completedAt: 1234567890,
		tasks: [],
		getTestById: () => undefined
	} as any;
}

export function waitForObservableChange<T>(observable: IObservable<T>): T {
	return observable.read(undefined);
}
