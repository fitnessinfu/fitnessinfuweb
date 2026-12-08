import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminAuth';
import { getCourseById, updateCourse, deleteOrArchiveCourse } from '@/models/Course';
import { logActivity } from '@/models/ActivityLog';
import { enrichCourseWithMedia } from '@/lib/mediaRegistry';

export async function GET(request, { params }) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const resolvedParams = await params;
    const { courseId } = resolvedParams;

    const course = await getCourseById(courseId);
    if (!course) {
      return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
    }

    const enrichedCourse = enrichCourseWithMedia(course);
    return NextResponse.json({ success: true, course: enrichedCourse });
  } catch (error) {
    console.error('Admin course GET error:', error);
    return NextResponse.json({ error: 'Failed to retrieve course.' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const resolvedParams = await params;
    const { courseId } = resolvedParams;

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Payload is required.' }, { status: 400 });
    }

    const updated = await updateCourse(courseId, body);

    await logActivity({
      type: 'admin:course_updated',
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: 'admin',
      targetType: 'course',
      targetId: updated.id,
      targetTitle: updated.title,
      details: `Updated course metadata for "${updated.title}"`,
    });

    return NextResponse.json({
      success: true,
      message: 'Course updated successfully.',
      course: updated,
    });
  } catch (error) {
    console.error('Admin course PUT error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update course.' },
      { status: 400 }
    );
  }
}

export async function DELETE(request, { params }) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const resolvedParams = await params;
    const { courseId } = resolvedParams;

    const { searchParams } = new URL(request.url);
    const permanent = searchParams.get('permanent') === 'true';

    const result = await deleteOrArchiveCourse(courseId, { permanent });

    await logActivity({
      type: result.action === 'deleted' ? 'admin:course_deleted' : 'admin:course_archived',
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: 'admin',
      targetType: 'course',
      targetId: courseId,
      details: `${result.action === 'deleted' ? 'Permanently deleted' : 'Archived'} course. ${result.message}`,
    });

    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error('Admin course DELETE error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete course.' },
      { status: 400 }
    );
  }
}
