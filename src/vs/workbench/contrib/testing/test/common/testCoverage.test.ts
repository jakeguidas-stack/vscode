/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as assert from 'assert';
import { URI } from '../../../../../base/common/uri.js';
import { ensureNoDisposablesAreLeakedInTestSuite } from '../../../../../base/test/common/utils.js';
import { onObservableChange } from '../../common/observableUtils.js';
import { ICoverageAccessor, TestCoverage } from '../../common/testCoverage.js';
import { IFileCoverage } from '../../common/testTypes.js';
import { TestId } from '../../common/testId.js';
import { createMockCoverageAccessor, createMockLiveTestResult } from './testUtils.js';

suite('TestCoverage', () => {
	let coverageAccessor: ICoverageAccessor;
	let testCoverage: TestCoverage;

	const ds = ensureNoDisposablesAreLeakedInTestSuite();

	setup(() => {
		coverageAccessor = createMockCoverageAccessor();
		testCoverage = new TestCoverage(createMockLiveTestResult(), 'taskId', { extUri: { ignorePathCasing: () => true } } as any, coverageAccessor);
	});

	teardown(() => {
	});

	function addTests() {
		const raw1: IFileCoverage = {
			id: '1',
			uri: URI.file('/path/to/file'),
			statement: { covered: 10, total: 20 },
			branch: { covered: 5, total: 10 },
			declaration: { covered: 2, total: 5 },
		};

		testCoverage.append(raw1, undefined);

		const raw2: IFileCoverage = {
			id: '1',
			uri: URI.file('/path/to/file2'),
			statement: { covered: 5, total: 10 },
			branch: { covered: 1, total: 5 },
		};

		testCoverage.append(raw2, undefined);

		return { raw1, raw2 };
	}

	test('should look up file coverage', () => {
		const { raw1 } = addTests();

		const fileCoverage = testCoverage.getUri(raw1.uri);
		assert.equal(fileCoverage?.id, raw1.id);
		assert.deepEqual(fileCoverage?.statement, raw1.statement);
		assert.deepEqual(fileCoverage?.branch, raw1.branch);
		assert.deepEqual(fileCoverage?.declaration, raw1.declaration);

		assert.strictEqual(testCoverage.getComputedForUri(raw1.uri), testCoverage.getUri(raw1.uri));
		assert.strictEqual(testCoverage.getComputedForUri(URI.file('/path/to/x')), undefined);
		assert.strictEqual(testCoverage.getUri(URI.file('/path/to/x')), undefined);
	});

	test('should compute coverage for directories', () => {
		const { raw1 } = addTests();
		const dirCoverage = testCoverage.getComputedForUri(URI.file('/path/to'));
		assert.deepEqual(dirCoverage?.statement, { covered: 15, total: 30 });
		assert.deepEqual(dirCoverage?.branch, { covered: 6, total: 15 });
		assert.deepEqual(dirCoverage?.declaration, raw1.declaration);
	});

	test('should incrementally diff updates to existing files', () => {
		addTests();

		const raw3: IFileCoverage = {
			id: '1',
			uri: URI.file('/path/to/file'),
			statement: { covered: 12, total: 24 },
			branch: { covered: 7, total: 10 },
			declaration: { covered: 2, total: 5 },
		};

		testCoverage.append(raw3, undefined);

		const fileCoverage = testCoverage.getUri(raw3.uri);
		assert.deepEqual(fileCoverage?.statement, raw3.statement);
		assert.deepEqual(fileCoverage?.branch, raw3.branch);
		assert.deepEqual(fileCoverage?.declaration, raw3.declaration);

		const dirCoverage = testCoverage.getComputedForUri(URI.file('/path/to'));
		assert.deepEqual(dirCoverage?.statement, { covered: 17, total: 34 });
		assert.deepEqual(dirCoverage?.branch, { covered: 8, total: 15 });
		assert.deepEqual(dirCoverage?.declaration, raw3.declaration);
	});

	test('should emit changes', () => {
		const changes: string[][] = [];
		ds.add(onObservableChange(testCoverage.didAddCoverage, value =>
			changes.push(value.map(v => v.value!.uri.toString()))));

		addTests();

		assert.deepStrictEqual(changes, [
			[
				"file:///",
				"file:///",
				"file:///",
				"file:///path",
				"file:///path/to",
				"file:///path/to/file",
			],
			[
				"file:///",
				"file:///",
				"file:///",
				"file:///path",
				"file:///path/to",
				"file:///path/to/file2",
			],
		]);
	});

	test('should handle tree mutation with overlapping coverage data', () => {
		const raw1: IFileCoverage = {
			id: '1',
			uri: URI.file('/path/to/file'),
			statement: { covered: 10, total: 20 },
			branch: { covered: 5, total: 10 },
			declaration: { covered: 2, total: 5 },
		};

		const raw2: IFileCoverage = {
			id: '1',
			uri: URI.file('/path/to/file'),
			statement: { covered: 15, total: 25 },
			branch: { covered: 8, total: 12 },
			declaration: { covered: 3, total: 6 },
		};

		testCoverage.append(raw1, undefined);
		testCoverage.append(raw2, undefined);

		const fileCoverage = testCoverage.getUri(raw1.uri);
		assert.deepEqual(fileCoverage?.statement, raw2.statement);
		assert.deepEqual(fileCoverage?.branch, raw2.branch);
		assert.deepEqual(fileCoverage?.declaration, raw2.declaration);
	});

	test('should handle per-test filtering', () => {
		const testId = TestId.fromString('test-1');
		const raw1: IFileCoverage = {
			id: '1',
			uri: URI.file('/path/to/file'),
			statement: { covered: 10, total: 20 },
			testIds: [testId.toString()]
		};

		testCoverage.append(raw1, testId);

		const allIds = [...testCoverage.allPerTestIDs()];
		assert.strictEqual(allIds.length, 1);
		assert.strictEqual(allIds[0], testId.toString());
	});

	test('should handle filterTreeForTest method', () => {
		const testId = TestId.fromString('test-1');
		const raw1: IFileCoverage = {
			id: '1',
			uri: URI.file('/path/to/file1'),
			statement: { covered: 10, total: 20 },
			testIds: [testId.toString()]
		};

		const raw2: IFileCoverage = {
			id: '2',
			uri: URI.file('/path/to/file2'),
			statement: { covered: 5, total: 10 },
		};

		testCoverage.append(raw1, testId);
		testCoverage.append(raw2, undefined);

		const filtered = testCoverage.filterTreeForTest(testId);
		assert.ok(filtered);

		const file1Coverage = filtered.getUri(raw1.uri);
		const file2Coverage = filtered.getUri(raw2.uri);

		assert.ok(file1Coverage);
		assert.strictEqual(file2Coverage, undefined);
	});

	test('should handle malformed coverage data gracefully', () => {
		const malformedRaw: IFileCoverage = {
			id: '1',
			uri: URI.file('/path/to/file'),
			statement: { covered: -1, total: 0 },
		};

		assert.doesNotThrow(() => {
			testCoverage.append(malformedRaw, undefined);
		});

		const fileCoverage = testCoverage.getUri(malformedRaw.uri);
		assert.ok(fileCoverage);
		assert.deepEqual(fileCoverage.statement, malformedRaw.statement);
	});

	test('should handle URI path operations correctly', () => {
		const raw1: IFileCoverage = {
			id: '1',
			uri: URI.file('/path/to/deeply/nested/file.ts'),
			statement: { covered: 10, total: 20 },
		};

		testCoverage.append(raw1, undefined);

		const deepDirCoverage = testCoverage.getComputedForUri(URI.file('/path/to/deeply/nested'));
		const shallowDirCoverage = testCoverage.getComputedForUri(URI.file('/path/to'));
		const rootCoverage = testCoverage.getComputedForUri(URI.file('/path'));

		assert.ok(deepDirCoverage);
		assert.ok(shallowDirCoverage);
		assert.ok(rootCoverage);

		assert.deepEqual(deepDirCoverage.statement, raw1.statement);
		assert.deepEqual(shallowDirCoverage.statement, raw1.statement);
		assert.deepEqual(rootCoverage.statement, raw1.statement);
	});

	test('should handle empty coverage data', () => {
		const emptyCoverage = testCoverage.getComputedForUri(URI.file('/nonexistent'));
		assert.strictEqual(emptyCoverage, undefined);

		const allIds = [...testCoverage.allPerTestIDs()];
		assert.strictEqual(allIds.length, 0);
	});

	test('should handle multiple test IDs for same file', () => {
		const testId1 = TestId.fromString('test-1');
		const testId2 = TestId.fromString('test-2');

		const raw1: IFileCoverage = {
			id: '1',
			uri: URI.file('/path/to/file'),
			statement: { covered: 10, total: 20 },
			testIds: [testId1.toString()]
		};

		const raw2: IFileCoverage = {
			id: '1',
			uri: URI.file('/path/to/file'),
			statement: { covered: 15, total: 25 },
			testIds: [testId2.toString()]
		};

		testCoverage.append(raw1, testId1);
		testCoverage.append(raw2, testId2);

		const allIds = [...testCoverage.allPerTestIDs()];
		assert.strictEqual(allIds.length, 2);
		assert.ok(allIds.includes(testId1.toString()));
		assert.ok(allIds.includes(testId2.toString()));
	});
});
