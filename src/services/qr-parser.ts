export interface ParsedQR {
  subject: string;
  formatType: string;
  details?: string;
  startTime?: string;
  status?: 'present' | 'late';
  raw: string;
}

export function parseQRData(raw: string): ParsedQR | null {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;

  // 1. System Prefix format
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

  // 2. JSON Format
  if (
    (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    try {
      const parsed = JSON.parse(trimmed);
      if (typeof parsed === 'object' && parsed !== null) {
        const candidateSubject =
          parsed.subject ||
          parsed.subjectName ||
          parsed.course ||
          parsed.courseCode ||
          parsed.courseName ||
          parsed.class ||
          parsed.className ||
          parsed.title ||
          parsed.code ||
          parsed.name ||
          parsed.id ||
          'Online QR Class';

        const extraInfo = [
          parsed.section ? `Sec ${parsed.section}` : null,
          parsed.room ? `Room ${parsed.room}` : null,
          parsed.instructor ? `Prof ${parsed.instructor}` : null,
        ]
          .filter(Boolean)
          .join(', ');

        return {
          subject: String(candidateSubject).trim(),
          formatType: 'Online JSON QR',
          details: extraInfo || undefined,
          startTime: typeof parsed.startTime === 'string' ? parsed.startTime.trim() : undefined,
          status:
            parsed.status === 'present' || parsed.status === 'late'
              ? parsed.status
              : undefined,
          raw: trimmed,
        };
      }
    } catch {
      // JSON parse failed, proceed to next parser
    }
  }

  // 3. Web URL QR Code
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
        params.get('code') ||
        params.get('title') ||
        params.get('name');

      if (subjectParam) {
        return {
          subject: decodeURIComponent(subjectParam).trim(),
          formatType: 'Online Web QR',
          details: urlObj.hostname,
          raw: trimmed,
        };
      }
    } catch {
      // URL parse failed, continue
    }
  }

  // 4. Key-Value text
  const kvMatch = trimmed.match(/(?:subject|course|class|title|code)[:=]\s*([^,\n\r|;]+)/i);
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
  const match = parsed.startTime?.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return 'present';
  const startMinutes = Number(match[1]) * 60 + Number(match[2]);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  return nowMinutes > startMinutes + 15 ? 'late' : 'present';
}
