import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminAuth';
import { getAllAdminCourses, createCourse } from '@/models/Course';
import { logActivity } from '@/models/ActivityLog';

export async function GET(request) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || 'all';
    const accessType = searchParams.get('accessType') || 'all';
    const published = searchParams.get('published') || 'all';
    const page = searchParams.get('page') || 1;
    const limit = searchParams.get('limit') || 10;

    const data = await getAllAdminCourses({
      search,
      category,
      accessType,
      published,
      page,
      limit,
    });

    return NextResponse.json({ success: true, ...data });
  } catch (error) {
    console.error('Admin courses GET error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve courses list.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    if (!body || !body.title) {
      return NextResponse.json(
        { error: 'Course title is required.' },
        { status: 400 }
      );
    }

    const newCourse = await createCourse(body);

    await logActivity({
      type: 'admin:course_created',
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: 'admin',
      targetType: 'course',
      targetId: newCourse.id,
      targetTitle: newCourse.title,
      details: `Created course "${newCourse.title}" (${newCourse.accessType.toUpperCase()})`,
    });

    return NextResponse.json(
      { success: true, message: 'Course created successfully.', course: newCourse },
      { status: 201 }
    );
  } catch (error) {
    console.error('Admin course creation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create course.' },
      { status: 400 }
    );
  }
}
