import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/adminAuth';
import { addModuleToCourse, updateCourseModule, deleteCourseModule } from '@/models/Course';
import { logActivity } from '@/models/ActivityLog';

export async function POST(request, { params }) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const resolvedParams = await params;
    const { courseId } = resolvedParams;

    const body = await request.json().catch(() => null);
    if (!body || !body.title) {
      return NextResponse.json({ error: 'Module title is required.' }, { status: 400 });
    }

    const newModule = await addModuleToCourse(courseId, body);

    await logActivity({
      type: 'admin:module_created',
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: 'admin',
      targetType: 'course',
      targetId: courseId,
      details: `Added module "${newModule.title}" to course.`,
    });

    return NextResponse.json(
      { success: true, message: 'Module created successfully.', module: newModule },
      { status: 201 }
    );
  } catch (error) {
    console.error('Module POST error:', error);
    return NextResponse.json({ error: error.message || 'Failed to add module.' }, { status: 400 });
  }
}

export async function PUT(request, { params }) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const resolvedParams = await params;
    const { courseId } = resolvedParams;

    const body = await request.json().catch(() => null);
    if (!body || !body.moduleId) {
      return NextResponse.json({ error: 'moduleId is required.' }, { status: 400 });
    }

    const updated = await updateCourseModule(courseId, body.moduleId, body);

    return NextResponse.json({
      success: true,
      message: 'Module updated successfully.',
      module: updated,
    });
  } catch (error) {
    console.error('Module PUT error:', error);
    return NextResponse.json({ error: error.message || 'Failed to update module.' }, { status: 400 });
  }
}

export async function DELETE(request, { params }) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const resolvedParams = await params;
    const { courseId } = resolvedParams;

    const { searchParams } = new URL(request.url);
    const moduleId = searchParams.get('moduleId');
    if (!moduleId) {
      return NextResponse.json({ error: 'moduleId is required.' }, { status: 400 });
    }

    await deleteCourseModule(courseId, moduleId);

    await logActivity({
      type: 'admin:module_deleted',
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: 'admin',
      targetType: 'course',
      targetId: courseId,
      details: `Removed module ${moduleId} from course.`,
    });

    return NextResponse.json({ success: true, message: 'Module deleted successfully.' });
  } catch (error) {
    console.error('Module DELETE error:', error);
    return NextResponse.json({ error: error.message || 'Failed to delete module.' }, { status: 400 });
  }
}
