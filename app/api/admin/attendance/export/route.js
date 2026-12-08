import { requireAdminApi } from '@/lib/adminAuth';
import { getAllAttendanceForExport, getKolkataDateString } from '@/models/Attendance';
import { logActivity } from '@/models/ActivityLog';

export async function GET(request) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const fromDate = searchParams.get('fromDate') || null;
    const toDate = searchParams.get('toDate') || null;
    const search = searchParams.get('search') || '';

    const records = await getAllAttendanceForExport({ fromDate, toDate, search });

    // Build CSV content
    const headers = ['Record ID', 'Athlete Name', 'Athlete Email', 'Attendance Date', 'Recorded At', 'Timezone'];
    const rows = records.map((r) => [
      `"${r.id}"`,
      `"${(r.athleteName || '').replace(/"/g, '""')}"`,
      `"${(r.athleteEmail || '').replace(/"/g, '""')}"`,
      `"${r.attendanceDate}"`,
      `"${r.recordedAt}"`,
      `"${r.timezone}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\r\n');
    const today = getKolkataDateString();
    const filename = `fitnessinfu-attendance-${today}.csv`;

    await logActivity({
      type: 'admin:attendance_exported',
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: 'admin',
      details: `Exported ${records.length} attendance records to CSV.`,
    });

    return new Response(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('Attendance export error:', error);
    return Response.json({ error: 'Failed to generate attendance CSV export.' }, { status: 500 });
  }
}
