import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminAuth';
import { addLessonToModule } from '@/models/Course';
import { logActivity } from '@/models/ActivityLog';

export async function POST(request, { params }) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const resolvedParams = await params;
    const { courseId } = resolvedParams;

    const body = await request.json().catch(() => null);
    if (!body || !body.moduleId || !body.title) {
      return NextResponse.json(
        { error: 'moduleId and lesson title are required.' },
        { status: 400 }
      );
    }

    const newLesson = await addLessonToModule(courseId, body.moduleId, body);

    await logActivity({
      type: 'admin:lesson_created',
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: 'admin',
      targetType: 'course',
      targetId: courseId,
      details: `Created lesson "${newLesson.title}" (${newLesson.duration})`,
    });

    return NextResponse.json(
      { success: true, message: 'Lesson added successfully.', lesson: newLesson },
      { status: 201 }
    );
  } catch (error) {
    console.error('Lesson POST error:', error);
    return NextResponse.json({ error: error.message || 'Failed to add lesson.' }, { status: 400 });
  }
}
