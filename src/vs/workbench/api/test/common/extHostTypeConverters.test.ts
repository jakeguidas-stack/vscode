/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as assert from 'assert';
import { ensureNoDisposablesAreLeakedInTestSuite } from '../../../../base/test/common/utils.js';
import { TestCoverage } from '../../common/extHostTypeConverters.js';
import { URI } from '../../../../base/common/uri.js';
import { Range } from '../../../../editor/common/core/range.js';
import { Position } from '../../../../editor/common/core/position.js';
import * as types from '../../common/extHostTypes.js';
import { DetailType } from '../../../contrib/testing/common/testTypes.js';

suite('ExtHostTypeConverters - TestCoverage', () => {
	ensureNoDisposablesAreLeakedInTestSuite();

	setup(() => {
	});

	teardown(() => {
	});

	suite('fromFile', () => {
		test('should convert FileCoverage with all coverage types', () => {
			const fileCoverage = new types.FileCoverage(
				URI.file('/test/file.ts'),
				{ covered: 10, total: 20 },
				{ covered: 5, total: 10 },
				{ covered: 2, total: 5 }
			);

			const result = TestCoverage.fromFile('controller1', 'file1', fileCoverage);

			assert.strictEqual(result.id, 'file1');
			assert.deepEqual(result.uri, URI.file('/test/file.ts'));
			assert.deepEqual(result.statement, { covered: 10, total: 20 });
			assert.deepEqual(result.branch, { covered: 5, total: 10 });
			assert.deepEqual(result.declaration, { covered: 2, total: 5 });
		});

		test('should convert FileCoverage with only statement coverage', () => {
			const fileCoverage = new types.FileCoverage(
				URI.file('/test/file.ts'),
				{ covered: 15, total: 30 }
			);

			const result = TestCoverage.fromFile('controller1', 'file1', fileCoverage);

			assert.strictEqual(result.id, 'file1');
			assert.deepEqual(result.statement, { covered: 15, total: 30 });
			assert.strictEqual(result.branch, undefined);
			assert.strictEqual(result.declaration, undefined);
		});

		test('should validate coverage counts', () => {
			const fileCoverage = new types.FileCoverage(
				URI.file('/test/file.ts'),
				{ covered: -1, total: 20 }
			);

			assert.throws(() => {
				TestCoverage.fromFile('controller1', 'file1', fileCoverage);
			}, /Invalid coverage count/);
		});

		test('should handle FileCoverage with test IDs', () => {
			const fileCoverage = new types.FileCoverage(
				URI.file('/test/file.ts'),
				{ covered: 10, total: 20 }
			);

			const testItem1 = { id: 'test1', label: 'Test 1', uri: URI.file('/test') };
			const testItem2 = { id: 'test2', label: 'Test 2', uri: URI.file('/test') };
			(fileCoverage as any).includesTests = [testItem1, testItem2];

			const result = TestCoverage.fromFile('controller1', 'file1', fileCoverage);

			assert.ok(result.testIds);
			assert.strictEqual(result.testIds && result.testIds.length, 2);
			assert.ok(result.testIds?.includes('controller1\0test1'));
			assert.ok(result.testIds?.includes('controller1\0test2'));
		});
	});

	suite('fromDetails', () => {
		test('should convert StatementCoverage', () => {
			const statementCoverage = new types.StatementCoverage(
				5,
				new Range(1, 0, 1, 10)
			);

			const result = TestCoverage.fromDetails(statementCoverage);

			assert.strictEqual(result.type, DetailType.Statement);
			assert.strictEqual(result.count, 5);
			assert.deepEqual(result.location, new Range(1, 0, 1, 10));
			assert.strictEqual(result.branches, undefined);
		});

		test('should convert StatementCoverage with branches', () => {
			const branch1 = new types.BranchCoverage(3, new Range(1, 5, 1, 8), 'if-true');
			const branch2 = new types.BranchCoverage(0, new Range(1, 8, 1, 10), 'if-false');

			const statementCoverage = new types.StatementCoverage(
				3,
				new Range(1, 0, 1, 10),
				[branch1, branch2]
			);

			const result = TestCoverage.fromDetails(statementCoverage);

			assert.strictEqual(result.type, DetailType.Statement);
			assert.strictEqual(result.count, 3);
			assert.ok(result.branches);
			assert.strictEqual(result.branches.length, 2);
			assert.deepEqual(result.branches[0], {
				count: 3,
				location: new Range(1, 5, 1, 8),
				label: 'if-true'
			});
			assert.deepEqual(result.branches[1], {
				count: 0,
				location: new Range(1, 8, 1, 10),
				label: 'if-false'
			});
		});

		test('should convert DeclarationCoverage', () => {
			const declarationCoverage = new types.DeclarationCoverage(
				'testFunction',
				10,
				new Range(2, 0, 5, 1)
			);

			const result = TestCoverage.fromDetails(declarationCoverage);

			assert.strictEqual(result.type, DetailType.Declaration);
			assert.strictEqual(result.name, 'testFunction');
			assert.strictEqual(result.count, 10);
			assert.deepEqual(result.location, new Range(2, 0, 5, 1));
		});

		test('should validate negative coverage counts', () => {
			const statementCoverage = new types.StatementCoverage(
				-5,
				new Range(1, 0, 1, 10)
			);

			assert.throws(() => {
				TestCoverage.fromDetails(statementCoverage);
			}, /Invalid coverage count -5/);
		});

		test('should handle Position locations', () => {
			const declarationCoverage = new types.DeclarationCoverage(
				'testVar',
				1,
				new Position(3, 5)
			);

			const result = TestCoverage.fromDetails(declarationCoverage);

			assert.deepEqual(result.location, new Position(3, 5));
		});
	});

	suite('to', () => {
		test('should convert serialized statement coverage', () => {
			const serialized = {
				type: DetailType.Statement,
				count: 7,
				location: new Range(1, 0, 1, 15),
				branches: [
					{ count: 4, location: new Range(1, 5, 1, 10), label: 'branch1' },
					{ count: 3, location: new Range(1, 10, 1, 15), label: 'branch2' }
				]
			};

			const result = TestCoverage.to(serialized);

			assert.ok(result instanceof types.StatementCoverage);
			assert.strictEqual(result.executed, 7);
			assert.deepEqual(result.location, new Range(1, 0, 1, 15));
			assert.ok(result.branches);
			assert.strictEqual(result.branches.length, 2);
			assert.strictEqual(result.branches[0].executed, 4);
			assert.strictEqual(result.branches[0].label, 'branch1');
		});

		test('should convert serialized declaration coverage', () => {
			const serialized = {
				type: DetailType.Declaration,
				name: 'myFunction',
				count: 12,
				location: new Range(2, 0, 6, 1)
			};

			const result = TestCoverage.to(serialized);

			assert.ok(result instanceof types.DeclarationCoverage);
			assert.strictEqual(result.name, 'myFunction');
			assert.strictEqual(result.executed, 12);
			assert.deepEqual(result.location, new Range(2, 0, 6, 1));
		});

		test('should handle Position locations in serialized data', () => {
			const serialized = {
				type: DetailType.Declaration,
				name: 'myVar',
				count: 1,
				location: new Position(4, 8)
			};

			const result = TestCoverage.to(serialized);

			assert.ok(result instanceof types.DeclarationCoverage);
			assert.deepEqual(result.location, new Range(4, 8, 4, 0x7FFFFFFF));
		});
	});

	suite('error handling', () => {
		test('should handle malformed coverage data gracefully', () => {
			const malformedCoverage = {
				executed: 'invalid',
				location: new Range(1, 0, 1, 10)
			} as any;

			assert.throws(() => {
				TestCoverage.fromDetails(malformedCoverage);
			});
		});

		test('should validate coverage count boundaries', () => {
			const extremeCoverage = new types.StatementCoverage(
				Number.MAX_SAFE_INTEGER + 1,
				new Range(1, 0, 1, 10)
			);

			assert.doesNotThrow(() => {
				TestCoverage.fromDetails(extremeCoverage);
			});
		});

		test('should handle empty branch arrays', () => {
			const statementCoverage = new types.StatementCoverage(
				5,
				new Range(1, 0, 1, 10),
				[]
			);

			const result = TestCoverage.fromDetails(statementCoverage);

			assert.strictEqual(result.branches, undefined);
		});
	});
});
