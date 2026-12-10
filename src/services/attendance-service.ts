import { supabase } from '@/services/supabase';
import { AttendanceRecord, AttendanceStatus } from '@/types/attendance';

function mapRecord(row: Record<string, unknown>): AttendanceRecord {
    return {
        id: String(row.id),
        studentName: String(row.student_name),
        studentId: String(row.student_id),
        course: String(row.course),
        section: String(row.section),
        subject: String(row.event ?? ''),
        status: row.status as AttendanceStatus,
        date: String(row.date),
        time: String(row.time),
        timestamp: new Date(String(row.scanned_at)).getTime(),
    };
}

/** READ: Fetch all attendance records for the logged-in student (newest first) */
export async function fetchAttendanceRecords(): Promise<AttendanceRecord[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated.');

    const { data, error } = await supabase
        .from('attendance_records')
        .select('*')
        .eq('user_id', user.id)
        .order('scanned_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data ?? []).map(mapRecord);
}

/** CREATE: Insert a new attendance record */
export async function createAttendanceRecord(input: {
    studentId: string;
    studentName: string;
    course: string;
    section: string;
    subject?: string;
    status: AttendanceStatus;
}): Promise<AttendanceRecord> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated.');

    const now = new Date();
    const { data, error } = await supabase
        .from('attendance_records')
        .insert({
            user_id: user.id,
            student_id: input.studentId.trim(),
            student_name: input.studentName.trim(),
            course: input.course,
            section: input.section,
            event: (input.subject || 'CS101').trim(),
            status: input.status,
            date: now.toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' }),
            time: now.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
                timeZone: 'Asia/Manila',
            }),
        })
        .select()
        .single();

    if (error) {
        if (error.code === '23505') {
            throw new Error('Attendance for this event is already recorded today.');
        }
        throw new Error(error.message);
    }

    return mapRecord(data);
}

/** UPDATE: Edit an existing attendance record (requires RLS update policy) */
export async function updateAttendanceRecord(
    id: string,
    updates: Partial<Pick<AttendanceRecord, 'subject' | 'status'>>
): Promise<AttendanceRecord> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated.');

    const payload: Record<string, unknown> = {};
    if (updates.subject !== undefined) payload.event = updates.subject;
    if (updates.status !== undefined) payload.status = updates.status;

    const { data, error } = await supabase
        .from('attendance_records')
        .update(payload)
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single();

    if (error) throw new Error(error.message);
    return mapRecord(data);
}

/** DELETE: Remove a single attendance record by ID */
export async function deleteAttendanceRecord(id: string): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated.');

    const { error } = await supabase
        .from('attendance_records')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

    if (error) throw new Error(error.message);
}

/** DELETE ALL: Clear only the logged-in student's attendance records */
export async function clearStudentAttendanceRecords(): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated.');

    const { error } = await supabase
        .from('attendance_records')
        .delete()
        .eq('user_id', user.id);

    if (error) throw new Error(error.message);
}