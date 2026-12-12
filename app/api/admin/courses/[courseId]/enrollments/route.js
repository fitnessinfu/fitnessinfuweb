import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { requireAdminApi } from '@/lib/adminAuth';
import { getDatabase } from '@/lib/mongodb';
import { getCourseById } from '@/models/Course';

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

    const db = await getDatabase();
    const enrollmentsColl = db.collection('enrollments');
    const usersColl = db.collection('users');

    const matchConditions = [{ courseId: course.id }, { courseSlug: course.slug }];
    if (ObjectId.isValid(course.id)) {
      matchConditions.unshift({ courseId: new ObjectId(course.id) });
    }

    const enrollments = await enrollmentsColl
      .find({ $or: matchConditions })
      .sort({ enrolledAt: -1, createdAt: -1 })
      .toArray();

    const userObjectIds = enrollments
      .map((e) => (e.userId instanceof ObjectId ? e.userId : ObjectId.isValid(e.userId) ? new ObjectId(e.userId) : null))
      .filter(Boolean);

    const users =
      userObjectIds.length > 0
        ? await usersColl
            .find(
              { _id: { $in: userObjectIds } },
              { projection: { passwordHash: 0 } }
            )
            .toArray()
        : [];

    const userMap = new Map(users.map((u) => [u._id.toString(), u]));

    const athletes = enrollments.map((enrollment) => {
      const uid = enrollment.userId ? enrollment.userId.toString() : '';
      const user = userMap.get(uid);

      return {
        enrollmentId: enrollment._id.toString(),
        userId: uid,
        name: user?.name || 'Unknown Athlete',
        email: user?.email || '—',
        userStatus: user?.status || 'active',
        enrollmentStatus: enrollment.status || 'active',
        accessType: enrollment.accessType || course.accessType || 'free',
        enrolledAt: enrollment.enrolledAt || enrollment.createdAt || null,
        lastAccessedAt: enrollment.progress?.lastAccessedAt || null,
        progressPercent: enrollment.progress?.percent ?? 0,
        completedLessonsCount: Array.isArray(enrollment.progress?.completedLessons)
          ? enrollment.progress.completedLessons.length
          : 0,
      };
    });

    return NextResponse.json({
      success: true,
      course: {
        id: course.id,
        title: course.title,
        slug: course.slug,
        accessType: course.accessType,
      },
      totalEnrolled: athletes.length,
      athletes,
    });
  } catch (error) {
    console.error('Admin course enrollments GET error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve enrolled athletes.' },
      { status: 500 }
    );
  }
}
