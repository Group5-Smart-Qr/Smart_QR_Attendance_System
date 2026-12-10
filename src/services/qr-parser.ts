export interface ParsedQR {
  subject: string;
  formatType: string;
  details?: string;
  startTime?: string;
  status?: 'present' | 'late';
  studentName?: string;
  studentId?: string;
  course?: string;
  section?: string;
  raw: string;
}

const PRODUCT_KEYWORDS =
  /\b(gtin|upc|ean|sku|barcode|price|php|usd|lot|batch|exp|expiry|best\s*before|net\s*wt|ingredients|calories|nutrition|product|receipt|invoice|order\s*#?)\b/i;

function isPersonName(value: string): boolean {
  const s = value.trim();
  if (s.length < 4 || s.length > 80) return false;
  if (/\d/.test(s) || /https?:\/\/|www\.|@/i.test(s)) return false;
  if (PRODUCT_KEYWORDS.test(s)) return false;
  if (!/^[A-Za-zÀ-ÖØ-öø-ÿ.'\-\s]+$/.test(s)) return false;
  const words = s.split(/\s+/).filter((w) => /[A-Za-zÀ-ÖØ-öø-ÿ]{2,}/.test(w));
  return words.length >= 2 && words.length <= 6;
}

function isPersonId(value: string): boolean {
  const s = value.trim();
  if (s.length < 4 || s.length > 24) return false;
  if (!/^[A-Za-z0-9\-_]+$/.test(s)) return false;
  const digits = (s.match(/\d/g) || []).length;
  return digits >= 3;
}

export function parseQRData(raw: string): ParsedQR | null {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;

  // Reject pure numeric product barcodes (EAN/UPC/SKU) and obvious product/food QRs
  if (/^\d+$/.test(trimmed) || PRODUCT_KEYWORDS.test(trimmed)) {
    return null;
  }

  // 1. System Classroom Attendance Prefix
  if (
    trimmed.startsWith('SMART-QR-ATTEND|') ||
    trimmed.startsWith('ATTENDANCE|') ||
    trimmed.startsWith('QR-ATTEND|')
  ) {
    const parts = trimmed.split('|');
    const subject = parts[1]?.trim() || 'CS101';
    const extra = parts.slice(2).filter(Boolean).join(', ');
    return {
      subject,
      formatType: 'System QR Code',
      details: extra || undefined,
      raw: trimmed,
    };
  }

  // 2. vCard Person ID (BEGIN:VCARD)
  if (/^BEGIN:VCARD/i.test(trimmed)) {
    const fn = trimmed.match(/^FN[^:]*:(.+)$/im)?.[1]?.trim();
    const uid =
      trimmed.match(/^UID[^:]*:(.+)$/im)?.[1]?.trim() ||
      trimmed.match(/^X-ID[^:]*:(.+)$/im)?.[1]?.trim() ||
      trimmed.match(/^TEL[^:]*:(.+)$/im)?.[1]?.trim();
    const org = trimmed.match(/^ORG[^:]*:(.+)$/im)?.[1]?.trim();
    if (fn && isPersonName(fn)) {
      return {
        subject: 'CS101',
        formatType: 'Person ID (vCard)',
        studentName: fn,
        studentId: uid || 'ID-VCARD',
        course: org || undefined,
        raw: trimmed,
      };
    }
    return null;
  }

  // 3. JSON Format (Person ID or Classroom Attendance only)
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
        const rawName = String(parsed.studentName || parsed.fullName || parsed.name || '').trim();
        const rawId = String(parsed.studentId || parsed.idNumber || parsed.empId || parsed.id || '').trim();
        const hasPerson = isPersonName(rawName) && isPersonId(rawId);

        const rawSubject =
          parsed.subject ||
          parsed.subjectName ||
          parsed.courseCode ||
          parsed.className ||
          parsed.class;

        if (!hasPerson && !rawSubject) return null;

        const extraInfo = [
          parsed.section ? `Sec ${parsed.section}` : null,
          parsed.room ? `Room ${parsed.room}` : null,
          parsed.instructor ? `Prof ${parsed.instructor}` : null,
        ]
          .filter(Boolean)
          .join(', ');

        return {
          subject: rawSubject ? String(rawSubject).trim() : 'CS101',
          formatType: hasPerson ? 'Person ID (JSON)' : 'Online JSON QR',
          details: extraInfo || undefined,
          startTime: typeof parsed.startTime === 'string' ? parsed.startTime.trim() : undefined,
          status:
            parsed.status === 'present' || parsed.status === 'late'
              ? parsed.status
              : undefined,
          studentName: hasPerson ? rawName : undefined,
          studentId: hasPerson ? rawId : undefined,
          course: parsed.course ? String(parsed.course).trim() : undefined,
          section: parsed.section ? String(parsed.section).trim() : undefined,
          raw: trimmed,
        };
      }
    } catch {
      // JSON parse failed, proceed to next parser
    }
  }

  // 4. Web URL QR Code (only accept explicit attendance/person query params; reject product/promo URLs)
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('www.')
  ) {
    try {
      const fullUrl = trimmed.startsWith('www.') ? `https://${trimmed}` : trimmed;
      const urlObj = new URL(fullUrl);
      const params = urlObj.searchParams;

      const subjectParam =
        params.get('subject') ||
        params.get('course') ||
        params.get('class') ||
        params.get('code');

      if (subjectParam) {
        return {
          subject: decodeURIComponent(subjectParam).trim(),
          formatType: 'Online Web QR',
          details: urlObj.hostname,
          raw: trimmed,
        };
      }
    } catch {
      // URL parse failed
    }
    return null;
  }

  // 5. Delimited Person ID (USTP "NAME\tID\tCOURSE" and other school/org IDs using tab, |, comma, ;, or newline)
  const parts = trimmed
    .split(/[\t|\r\n,;]+/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length >= 2 && parts.length <= 6) {
    const nameIdx = parts.findIndex(isPersonName);
    const idIdx = parts.findIndex((p, i) => i !== nameIdx && isPersonId(p));
    if (nameIdx !== -1 && idIdx !== -1) {
      const extras = parts.filter((_, i) => i !== nameIdx && i !== idIdx);
      return {
        subject: 'CS101',
        formatType: 'Person ID QR',
        studentName: parts[nameIdx],
        studentId: parts[idIdx],
        course: extras[0] || undefined,
        section: extras[1] || undefined,
        raw: trimmed,
      };
    }
  }

  // 6. Key-Value classroom text (e.g. "subject: CS101")
  const kvMatch = trimmed.match(/(?:subject|course|class)[:=]\s*([^,\n\r|;]+)/i);
  if (kvMatch && kvMatch[1]) {
    return {
      subject: kvMatch[1].trim(),
      formatType: 'Formatted Text QR',
      raw: trimmed,
    };
  }

  return null;
}

export function computeStatus(now: Date, parsed: ParsedQR): 'present' | 'late' {
  if (parsed.status) return parsed.status;
  const match = parsed.startTime?.trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) return 'present';
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3]?.toUpperCase();
  if (period === 'PM' && hours < 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  const startMinutes = hours * 60 + minutes;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  return nowMinutes > startMinutes + 15 ? 'late' : 'present';
}
