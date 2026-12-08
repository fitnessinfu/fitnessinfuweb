import { NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth';
import { recordAttendance, getUserAttendanceStats } from '@/models/Attendance';
import { logActivity } from '@/models/ActivityLog';

export async function GET(request) {
  try {
    const session = await getAuthSession();
    if (!session || !session.id) {
      return NextResponse.json(
        { error: 'Authentication required to view attendance.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month'); // e.g. "2026-10"

    const stats = await getUserAttendanceStats(session.id, month);

    return NextResponse.json({
      success: true,
      ...stats,
    });
  } catch (error) {
    console.error('Error fetching attendance stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch attendance data.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const session = await getAuthSession();
    if (!session || !session.id) {
      return NextResponse.json(
        { error: 'You must be logged in to mark attendance.' },
        { status: 401 }
      );
    }

    const result = await recordAttendance(session.id);
    const updatedStats = await getUserAttendanceStats(session.id);

    if (!result.alreadyMarked) {
      await logActivity({
        type: 'attendance:marked',
        actorId: session.id,
        actorEmail: session.email,
        details: `Athlete marked daily attendance for ${result.attendanceDate}.`,
      });
    }

    return NextResponse.json({
      success: true,
      alreadyMarked: result.alreadyMarked,
      attendanceDate: result.attendanceDate,
      message: result.message,
      stats: updatedStats,
    });
  } catch (error) {
    console.error('Error marking attendance:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to record attendance.' },
      { status: 500 }
    );
  }
}
