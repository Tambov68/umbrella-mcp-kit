import test from 'node:test';
import assert from 'node:assert/strict';
import { runFile } from '../dist/process-runner.js';

test('child process arguments are passed literally', async () => {
  const value = 'path with spaces; & | $()';
  const script = 'process.stdout.write(JSON.stringify(process.argv.slice(1)))';
  const { stdout } = await runFile(process.execPath, ['-e', script, value]);
  assert.deepEqual(JSON.parse(stdout), [value]);
});
