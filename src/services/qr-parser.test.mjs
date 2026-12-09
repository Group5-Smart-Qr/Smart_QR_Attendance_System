import assert from 'node:assert/strict';
import { computeStatus, parseQRData } from './qr-parser.ts';

// 1. System prefix
const prefix = parseQRData('SMART-QR-ATTEND|CS101|Room 302');
assert.equal(prefix?.subject, 'CS101');
assert.equal(prefix?.details, 'Room 302');

// 2. JSON with startTime
const json = parseQRData('{"subject":"IT202","room":"Lab 1","startTime":"08:00"}');
assert.equal(json?.subject, 'IT202');
assert.equal(json?.startTime, '08:00');

// 3. Web URL
const url = parseQRData('https://example.com/attend?subject=SE301');
assert.equal(url?.subject, 'SE301');

// 4. Key-value text
const kv = parseQRData('subject: NET101');
assert.equal(kv?.subject, 'NET101');

// 5. Invalid payloads
assert.equal(parseQRData(''), null);
assert.equal(parseQRData('random-unrecognized-text'), null);

// 6. 15-minute cutoff boundary
assert.equal(computeStatus(new Date(2026, 0, 1, 8, 15), json), 'present');
assert.equal(computeStatus(new Date(2026, 0, 1, 8, 16), json), 'late');
assert.equal(computeStatus(new Date(2026, 0, 1, 14, 0), prefix), 'present');

console.log('All QR parser & cutoff tests passed.');
