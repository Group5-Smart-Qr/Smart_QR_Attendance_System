import assert from 'node:assert/strict';
import { computeStatus, parseQRData } from './qr-parser.ts';

// 1. Real USTP Student ID QR (Name \t ID \t Course)
const ustp = parseQRData('JANINE ROSE A. IBALE\t2024305424\tBSIT');
assert.equal(ustp?.studentName, 'JANINE ROSE A. IBALE');
assert.equal(ustp?.studentId, '2024305424');
assert.equal(ustp?.course, 'BSIT');

// 2. Other school / employee person IDs (pipe, comma, newline, reversed order, vCard, JSON)
const pipeId = parseQRData('2024-00123 | Juan Dela Cruz | BSCS | CS-3A');
assert.equal(pipeId?.studentName, 'Juan Dela Cruz');
assert.equal(pipeId?.studentId, '2024-00123');
assert.equal(pipeId?.course, 'BSCS');
assert.equal(pipeId?.section, 'CS-3A');

const commaId = parseQRData('Maria Clara, EMP-2041');
assert.equal(commaId?.studentName, 'Maria Clara');
assert.equal(commaId?.studentId, 'EMP-2041');

const vcard = parseQRData('BEGIN:VCARD\nVERSION:3.0\nFN:Joebelle Dumapias\nUID:2024305392\nORG:USTP\nEND:VCARD');
assert.equal(vcard?.studentName, 'Joebelle Dumapias');
assert.equal(vcard?.studentId, '2024305392');

const jsonPerson = parseQRData('{"studentName":"Juan Dela Cruz","studentId":"2024-00123","course":"BSIT"}');
assert.equal(jsonPerson?.studentName, 'Juan Dela Cruz');
assert.equal(jsonPerson?.studentId, '2024-00123');

// 3. Classroom Attendance QRs still work
const prefix = parseQRData('SMART-QR-ATTEND|CS101|Room 302');
assert.equal(prefix?.subject, 'CS101');
assert.equal(prefix?.details, 'Room 302');

const jsonClass = parseQRData('{"subject":"IT202","room":"Lab 1","startTime":"08:00"}');
assert.equal(jsonClass?.subject, 'IT202');

const urlClass = parseQRData('https://example.com/attend?subject=SE301');
assert.equal(urlClass?.subject, 'SE301');

const kvClass = parseQRData('subject: NET101');
assert.equal(kvClass?.subject, 'NET101');

// 4. Reject products, food items, barcodes, promo URLs, and random text
assert.equal(parseQRData(''), null);
assert.equal(parseQRData('4800016644801'), null);
assert.equal(parseQRData('https://www.nestle.com/product/milo-300g'), null);
assert.equal(parseQRData('https://shopee.ph/item/123456'), null);
assert.equal(parseQRData('GTIN:04800016644801 EXP:2027-01'), null);
assert.equal(parseQRData('Potato Chips\t480001664\tPHP 25.00'), null);
assert.equal(parseQRData('{"product":"Milo","price":15}'), null);
assert.equal(parseQRData('random-unrecognized-text'), null);

// 5. 15-minute cutoff boundary (24-hour and 12-hour AM/PM)
assert.equal(computeStatus(new Date(2026, 0, 1, 8, 15), jsonClass), 'present');
assert.equal(computeStatus(new Date(2026, 0, 1, 8, 16), jsonClass), 'late');
assert.equal(computeStatus(new Date(2026, 0, 1, 13, 45), { ...ustp, startTime: '01:30 PM' }), 'present');
assert.equal(computeStatus(new Date(2026, 0, 1, 13, 46), { ...ustp, startTime: '01:30 PM' }), 'late');
assert.equal(computeStatus(new Date(2026, 0, 1, 0, 15), { ...ustp, startTime: '12:00 AM' }), 'present');
assert.equal(computeStatus(new Date(2026, 0, 1, 12, 16), { ...ustp, startTime: '12:00 PM' }), 'late');
assert.equal(computeStatus(new Date(2026, 0, 1, 14, 0), ustp), 'present');

console.log('All USTP, person ID, classroom, product-rejection, and cutoff tests passed.');
