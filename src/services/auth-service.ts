import { supabase } from '@/services/supabase';

export interface StudentProfile {
    id: string;
    email: string;
    studentId: string;
    studentName: string;
    course: string;
    section: string;
    createdAt: string;
    updatedAt: string;
}

export interface AuthResult {
    success: boolean;
    error?: string;
    profile?: StudentProfile;
}

function mapProfile(row: Record<string, unknown>): StudentProfile {
    const email = String(row.student_id || '');
    return {
        id: String(row.id),
        email,
        studentId: email,
        studentName: String(row.student_name),
        course: String(row.course || ''),
        section: String(row.section || ''),
        createdAt: String(row.created_at),
        updatedAt: String(row.updated_at),
    };
}

/** Register a new account (Auth + students table) */
export async function registerStudent(data: {
    email: string;
    password: string;
    studentName: string;
}): Promise<AuthResult> {
    const normalizedEmail = data.email.trim().toLowerCase();
    const { data: authData, error: authError } = await supabase.auth.signUp({
        email: normalizedEmail,
        password: data.password,
    });

    if (authError || !authData.user) {
        return { success: false, error: authError?.message || 'Registration failed.' };
    }

    const { data: row, error: dbError } = await supabase
        .from('students')
        .insert({
            id: authData.user.id,
            student_id: normalizedEmail,
            student_name: data.studentName.trim(),
            course: '',
            section: '',
        })
        .select()
        .single();

    if (dbError) {
        return { success: false, error: dbError.message };
    }

    // Sign out so newly registered users must explicitly log in instead of auto-signing in
    await supabase.auth.signOut();

    return { success: true, profile: mapProfile(row) };
}

/** Log in an existing account and fetch their profile */
export async function loginStudent(data: {
    email: string;
    password: string;
}): Promise<AuthResult> {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: data.email.trim().toLowerCase(),
        password: data.password,
    });

    if (authError || !authData.user) {
        return { success: false, error: 'Invalid email or password.' };
    }

    const { data: row, error: dbError } = await supabase
        .from('students')
        .select('*')
        .eq('id', authData.user.id)
        .single();

    if (dbError || !row) {
        return { success: false, error: dbError?.message || 'Student profile not found.' };
    }

    return { success: true, profile: mapProfile(row) };
}

/** Get the currently logged-in student profile (or null) */
export async function getCurrentStudent(): Promise<StudentProfile | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: row, error } = await supabase
        .from('students')
        .select('*')
        .eq('id', user.id)
        .single();

    if (error || !row) return null;
    return mapProfile(row);
}

/** Update the logged-in student's profile */
export async function updateStudentProfile(updates: {
    studentName?: string;
    course?: string;
    section?: string;
}): Promise<AuthResult> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false, error: 'Not authenticated.' };

    const payload: Record<string, string> = {};
    if (updates.studentName !== undefined) payload.student_name = updates.studentName.trim();
    if (updates.course !== undefined) payload.course = updates.course;
    if (updates.section !== undefined) payload.section = updates.section;

    const { data: row, error } = await supabase
        .from('students')
        .update(payload)
        .eq('id', user.id)
        .select()
        .single();

    if (error || !row) {
        return { success: false, error: error?.message || 'Profile update failed.' };
    }

    return { success: true, profile: mapProfile(row) };
}

/** Log out and clear Supabase session */
export async function logoutStudent(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
}