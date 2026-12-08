'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CurriculumClient({ course: initialCourse }) {
  const router = useRouter();
  const [course, setCourse] = useState(initialCourse);
  const [modules, setModules] = useState(initialCourse.modules || []);

  // Modals state
  const [moduleModal, setModuleModal] = useState({ open: false, isEdit: false, module: null, title: '', description: '' });
  const [lessonModal, setLessonModal] = useState({
    open: false,
    isEdit: false,
    moduleId: null,
    lesson: null,
    title: '',
    duration: '20 min',
    preview: false,
    description: '',
    videoFileName: '',
    uploading: false,
    uploadProgress: '',
  });
  const [previewVideoModal, setPreviewVideoModal] = useState({ open: false, lesson: null });
  const [saving, setSaving] = useState(false);
  const [alertMsg, setAlertMsg] = useState({ type: '', text: '' });

  const refreshCourseData = async () => {
    try {
      const res = await fetch(`/api/admin/courses/${course.id}`);
      const data = await res.json();
      if (data.success && data.course) {
        setCourse(data.course);
        setModules(data.course.modules || []);
      }
    } catch (err) {
      console.error('Failed to refresh course data:', err);
    }
  };

  // Module Actions
  const handleOpenAddModule = () => {
    setModuleModal({ open: true, isEdit: false, module: null, title: '', description: '' });
  };

  const handleOpenEditModule = (mod) => {
    setModuleModal({ open: true, isEdit: true, module: mod, title: mod.title, description: mod.description || '' });
  };

  const handleSaveModule = async (e) => {
    e.preventDefault();
    if (!moduleModal.title.trim()) return;
    setSaving(true);
    setAlertMsg({ type: '', text: '' });

    try {
      const endpoint = `/api/admin/courses/${course.id}/modules`;
      const method = moduleModal.isEdit ? 'PUT' : 'POST';
      const body = moduleModal.isEdit
        ? { moduleId: moduleModal.module.id, title: moduleModal.title, description: moduleModal.description }
        : { title: moduleModal.title, description: moduleModal.description };

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save module.');

      setAlertMsg({ type: 'success', text: moduleModal.isEdit ? 'Module updated.' : 'Module added.' });
      setModuleModal({ open: false, isEdit: false, module: null, title: '', description: '' });
      await refreshCourseData();
    } catch (err) {
      setAlertMsg({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteModule = async (moduleId) => {
    if (!confirm('Are you sure you want to delete this module and all lessons inside it?')) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/courses/${course.id}/modules?moduleId=${moduleId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete module.');

      setAlertMsg({ type: 'success', text: 'Module removed.' });
      await refreshCourseData();
    } catch (err) {
      setAlertMsg({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  // Lesson Actions
  const handleOpenAddLesson = (moduleId) => {
    setLessonModal({
      open: true,
      isEdit: false,
      moduleId,
      lesson: null,
      title: '',
      duration: '20 min',
      preview: false,
      description: '',
      videoFileName: '',
      uploading: false,
      uploadProgress: '',
    });
  };

  const handleOpenEditLesson = (moduleId, les) => {
    setLessonModal({
      open: true,
      isEdit: true,
      moduleId,
      lesson: les,
      title: les.title,
      duration: les.duration || '20 min',
      preview: Boolean(les.preview),
      description: les.description || '',
      videoFileName: les.videoFileName || '',
      uploading: false,
      uploadProgress: '',
    });
  };

  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLessonModal((prev) => ({ ...prev, uploading: true, uploadProgress: 'Uploading protected video...' }));

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'video');
      formData.append('courseSlug', course.slug);
      formData.append('courseId', course.id);
      if (lessonModal.isEdit && lessonModal.lesson?.id) {
        formData.append('lessonId', lessonModal.lesson.id);
      }

      const res = await fetch('/api/admin/media/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Video upload failed.');

      setLessonModal((prev) => ({
        ...prev,
        uploading: false,
        uploadProgress: 'Upload successful!',
        videoFileName: data.fileName,
      }));
    } catch (err) {
      alert(err.message || 'Failed to upload video.');
      setLessonModal((prev) => ({ ...prev, uploading: false, uploadProgress: '' }));
    }
  };

  const handleSaveLesson = async (e) => {
    e.preventDefault();
    if (!lessonModal.title.trim()) return;

    setSaving(true);
    setAlertMsg({ type: '', text: '' });

    try {
      if (lessonModal.isEdit) {
        // Update lesson
        const res = await fetch(`/api/admin/courses/${course.id}/lessons/${lessonModal.lesson.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: lessonModal.title,
            duration: lessonModal.duration,
            preview: lessonModal.preview,
            description: lessonModal.description,
            videoFileName: lessonModal.videoFileName,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update lesson.');
        setAlertMsg({ type: 'success', text: 'Lesson updated successfully.' });
      } else {
        // Add new lesson
        const res = await fetch(`/api/admin/courses/${course.id}/lessons`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            moduleId: lessonModal.moduleId,
            title: lessonModal.title,
            duration: lessonModal.duration,
            preview: lessonModal.preview,
            description: lessonModal.description,
            videoFileName: lessonModal.videoFileName,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to add lesson.');
        setAlertMsg({ type: 'success', text: 'Lesson added successfully.' });
      }

      setLessonModal({ open: false, isEdit: false, moduleId: null, lesson: null, title: '', duration: '20 min', preview: false, description: '', videoFileName: '', uploading: false, uploadProgress: '' });
      await refreshCourseData();
    } catch (err) {
      setAlertMsg({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLesson = async (lessonId) => {
    if (!confirm('Are you sure you want to delete this lesson?')) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/courses/${course.id}/lessons/${lessonId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete lesson.');

      setAlertMsg({ type: 'success', text: 'Lesson deleted.' });
      await refreshCourseData();
    } catch (err) {
      setAlertMsg({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  // Reordering
  const handleMoveLesson = async (moduleId, lessonIndex, direction) => {
    const mod = modules.find((m) => m.id === moduleId);
    if (!mod || !mod.lessons) return;

    const lessons = [...mod.lessons];
    const targetIndex = direction === 'up' ? lessonIndex - 1 : lessonIndex + 1;
    if (targetIndex < 0 || targetIndex >= lessons.length) return;

    // Swap
    const temp = lessons[lessonIndex];
    lessons[lessonIndex] = lessons[targetIndex];
    lessons[targetIndex] = temp;

    const orderedIds = lessons.map((l) => l.id);

    try {
      await fetch(`/api/admin/courses/${course.id}/lessons/reorder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moduleId, orderedLessonIds: orderedIds }),
      });
      await refreshCourseData();
    } catch (err) {
      console.error('Reorder error:', err);
    }
  };

  return (
    <div style={{ maxWidth: '1000px' }}>
      {/* Alert */}
      {alertMsg.text && (
        <div
          role={alertMsg.type === 'error' ? 'alert' : 'status'}
          style={{
            background: alertMsg.type === 'error' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
            border: `1px solid ${alertMsg.type === 'error' ? 'rgba(239, 68, 68, 0.4)' : 'rgba(16, 185, 129, 0.4)'}`,
            color: alertMsg.type === 'error' ? '#fca5a5' : '#6ee7b7',
            padding: '12px 18px',
            borderRadius: '6px',
            marginBottom: '20px',
            fontSize: '0.88rem',
          }}
        >
          {alertMsg.type === 'error' ? '⚠️ ' : '✓ '}
          {alertMsg.text}
        </div>
      )}

      {/* Program Summary Bar */}
      <div
        className="admin-card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <span style={{ fontSize: '2.4rem' }}>{course.icon || '🏋️'}</span>
          <div>
            <h2 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.6rem', color: '#fff', margin: 0 }}>
              {course.title}
            </h2>
            <div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.6)' }}>
              /{course.slug} · {modules.length} Modules · {course.lessonCount || 0} Total Lessons
            </div>
          </div>
        </div>

        <button onClick={handleOpenAddModule} className="btn-admin-primary">
          + Add New Module
        </button>
      </div>

      {/* Modules & Lessons List */}
      {modules.length === 0 ? (
        <div
          className="admin-card"
          style={{ textAlign: 'center', padding: '60px 20px', color: 'rgba(255,255,255,0.5)' }}
        >
          <span style={{ fontSize: '3rem', display: 'block', marginBottom: '14px' }}>📚</span>
          <h3 style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '8px' }}>No modules created yet</h3>
          <p style={{ maxWidth: '440px', margin: '0 auto 20px', fontSize: '0.9rem' }}>
            Get started by creating your first curriculum module to organize exercises, instructional videos, and routines.
          </p>
          <button onClick={handleOpenAddModule} className="btn-admin-primary">
            + Create First Module
          </button>
        </div>
      ) : (
        modules.map((mod, modIdx) => (
          <div key={mod.id || modIdx} className="admin-card" style={{ marginBottom: '24px' }}>
            {/* Module Header */}
            <div className="admin-card-header" style={{ marginBottom: '16px' }}>
              <div>
                <h3 className="admin-card-title" style={{ fontSize: '1.3rem' }}>
                  <span style={{ color: 'var(--orange, #f07c20)' }}>#{modIdx + 1}</span> {mod.title}
                </h3>
                {mod.description && (
                  <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.6)', marginTop: '4px' }}>
                    {mod.description}
                  </p>
                )}
              </div>

              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <button
                  onClick={() => handleOpenAddLesson(mod.id)}
                  className="btn-admin-primary btn-admin-sm"
                >
                  + Add Lesson
                </button>
                <button
                  onClick={() => handleOpenEditModule(mod)}
                  className="btn-admin-secondary btn-admin-sm"
                >
                  Edit Module
                </button>
                <button
                  onClick={() => handleDeleteModule(mod.id)}
                  className="btn-admin-danger btn-admin-sm"
                >
                  Delete
                </button>
              </div>
            </div>

            {/* Lessons Inside Module */}
            {(!mod.lessons || mod.lessons.length === 0) ? (
              <div
                style={{
                  background: 'rgba(0,0,0,0.2)',
                  padding: '24px',
                  borderRadius: '6px',
                  textAlign: 'center',
                  color: 'rgba(255,255,255,0.4)',
                  fontSize: '0.85rem',
                }}
              >
                No lessons added to this module yet.{' '}
                <button
                  onClick={() => handleOpenAddLesson(mod.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--orange, #f07c20)',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                >
                  Add a lesson
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {mod.lessons.map((les, lesIdx) => (
                  <div
                    key={les.id || lesIdx}
                    style={{
                      background: 'rgba(0, 0, 0, 0.25)',
                      border: '1px solid rgba(255, 255, 255, 0.06)',
                      borderRadius: '6px',
                      padding: '14px 18px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '12px',
                    }}
                  >
                    {/* Left info */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: '240px' }}>
                      <span
                        style={{
                          fontFamily: 'Bebas Neue, sans-serif',
                          fontSize: '1.2rem',
                          color: 'var(--orange, #f07c20)',
                          width: '24px',
                        }}
                      >
                        {lesIdx + 1}
                      </span>

                      <div>
                        <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.95rem' }}>
                          {les.title}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
                          <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)' }}>
                            ⏱ {les.duration || '20 min'}
                          </span>

                          {les.preview ? (
                            <span className="badge badge-free" style={{ fontSize: '0.65rem' }}>
                              FREE PREVIEW
                            </span>
                          ) : (
                            <span className="badge badge-draft" style={{ fontSize: '0.65rem' }}>
                              ENROLLED ONLY
                            </span>
                          )}

                          {les.videoFileName ? (
                            <span
                              style={{
                                fontSize: '0.75rem',
                                color: '#10b981',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                              }}
                            >
                              ✓ Video linked ({les.videoFileName})
                            </span>
                          ) : (
                            <span style={{ fontSize: '0.75rem', color: '#ff9c46' }}>
                              ⚠️ No video uploaded
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right controls */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {/* Reorder Buttons */}
                      <button
                        onClick={() => handleMoveLesson(mod.id, lesIdx, 'up')}
                        disabled={lesIdx === 0}
                        className="btn-admin-secondary btn-admin-sm"
                        style={{ padding: '4px 8px', opacity: lesIdx === 0 ? 0.3 : 1 }}
                        title="Move Up"
                      >
                        ▲
                      </button>
                      <button
                        onClick={() => handleMoveLesson(mod.id, lesIdx, 'down')}
                        disabled={lesIdx === mod.lessons.length - 1}
                        className="btn-admin-secondary btn-admin-sm"
                        style={{ padding: '4px 8px', opacity: lesIdx === mod.lessons.length - 1 ? 0.3 : 1 }}
                        title="Move Down"
                      >
                        ▼
                      </button>

                      {/* Video Player Preview */}
                      <button
                        onClick={() => setPreviewVideoModal({ open: true, lesson: les })}
                        className="btn-admin-secondary btn-admin-sm"
                        title="Test Video Stream"
                      >
                        ▶ Test Play
                      </button>

                      {/* Edit Lesson */}
                      <button
                        onClick={() => handleOpenEditLesson(mod.id, les)}
                        className="btn-admin-primary btn-admin-sm"
                      >
                        Edit
                      </button>

                      {/* Delete Lesson */}
                      <button
                        onClick={() => handleDeleteLesson(les.id)}
                        className="btn-admin-danger btn-admin-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))
      )}

      {/* Module Add/Edit Modal */}
      {moduleModal.open && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content">
            <div className="admin-modal-header">
              <h2 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.5rem', color: '#fff' }}>
                {moduleModal.isEdit ? 'Edit Curriculum Module' : 'Add Curriculum Module'}
              </h2>
              <button
                className="admin-modal-close"
                onClick={() => setModuleModal({ open: false, isEdit: false, module: null, title: '', description: '' })}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveModule}>
              <div className="admin-form-group">
                <label className="admin-label">Module Title *</label>
                <input
                  type="text"
                  className="admin-input"
                  style={{ width: '100%' }}
                  placeholder="e.g. Module 1: Foundations of Movement"
                  value={moduleModal.title}
                  onChange={(e) => setModuleModal((p) => ({ ...p, title: e.target.value }))}
                  required
                />
              </div>

              <div className="admin-form-group">
                <label className="admin-label">Module Description</label>
                <textarea
                  className="admin-textarea"
                  style={{ width: '100%' }}
                  rows={3}
                  placeholder="Summary of skills and protocols trained in this module."
                  value={moduleModal.description}
                  onChange={(e) => setModuleModal((p) => ({ ...p, description: e.target.value }))}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button
                  type="button"
                  className="btn-admin-secondary"
                  onClick={() => setModuleModal({ open: false, isEdit: false, module: null, title: '', description: '' })}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-admin-primary" disabled={saving}>
                  {saving ? 'Saving...' : moduleModal.isEdit ? 'Update Module' : 'Add Module'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lesson Add/Edit Modal */}
      {lessonModal.open && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content" style={{ maxWidth: '650px' }}>
            <div className="admin-modal-header">
              <h2 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.5rem', color: '#fff' }}>
                {lessonModal.isEdit ? 'Edit Lesson' : 'Add New Lesson'}
              </h2>
              <button
                className="admin-modal-close"
                onClick={() => setLessonModal((prev) => ({ ...prev, open: false }))}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveLesson}>
              <div className="admin-form-group">
                <label className="admin-label">Lesson Title *</label>
                <input
                  type="text"
                  className="admin-input"
                  style={{ width: '100%' }}
                  placeholder="e.g. The Hip Hinge &amp; Deep Squat Mechanics"
                  value={lessonModal.title}
                  onChange={(e) => setLessonModal((p) => ({ ...p, title: e.target.value }))}
                  required
                />
              </div>

              <div className="admin-grid-2">
                <div className="admin-form-group">
                  <label className="admin-label">Duration</label>
                  <input
                    type="text"
                    className="admin-input"
                    style={{ width: '100%' }}
                    placeholder="e.g. 24 min"
                    value={lessonModal.duration}
                    onChange={(e) => setLessonModal((p) => ({ ...p, duration: e.target.value }))}
                  />
                </div>

                <div className="admin-form-group" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <label className="admin-label">Access Preview</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="checkbox"
                      id="lesson-preview"
                      checked={lessonModal.preview}
                      onChange={(e) => setLessonModal((p) => ({ ...p, preview: e.target.checked }))}
                      style={{ accentColor: 'var(--orange, #f07c20)', width: '18px', height: '18px' }}
                    />
                    <label htmlFor="lesson-preview" style={{ color: '#fff', fontSize: '0.85rem' }}>
                      Free Preview (public without login)
                    </label>
                  </div>
                </div>
              </div>

              <div className="admin-form-group">
                <label className="admin-label">Lesson Description &amp; Notes</label>
                <textarea
                  className="admin-textarea"
                  style={{ width: '100%' }}
                  rows={3}
                  placeholder="Workout breakdown, coaching cues, and execution instructions."
                  value={lessonModal.description}
                  onChange={(e) => setLessonModal((p) => ({ ...p, description: e.target.value }))}
                />
              </div>

              {/* Video Upload Section */}
              <div
                style={{
                  background: 'rgba(0,0,0,0.3)',
                  border: '1px solid rgba(240, 124, 32, 0.25)',
                  borderRadius: '6px',
                  padding: '18px',
                  marginBottom: '20px',
                }}
              >
                <label className="admin-label">Protected Video Asset (MP4, WebM)</label>

                {lessonModal.videoFileName ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <div style={{ color: '#10b981', fontSize: '0.88rem' }}>
                      📁 Linked file: <strong>{lessonModal.videoFileName}</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLessonModal((p) => ({ ...p, videoFileName: '' }))}
                      style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '0.8rem', cursor: 'pointer' }}
                    >
                      Remove link
                    </button>
                  </div>
                ) : (
                  <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.82rem', marginBottom: '10px' }}>
                    No video currently bound. Select a video file to upload and protect.
                  </p>
                )}

                <input
                  type="file"
                  accept="video/mp4, video/webm, video/quicktime"
                  onChange={handleVideoUpload}
                  disabled={lessonModal.uploading}
                  className="admin-input"
                  style={{ width: '100%' }}
                />

                {lessonModal.uploadProgress && (
                  <div style={{ color: 'var(--orange, #f07c20)', fontSize: '0.82rem', marginTop: '6px' }}>
                    {lessonModal.uploadProgress}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  className="btn-admin-secondary"
                  onClick={() => setLessonModal((prev) => ({ ...prev, open: false }))}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-admin-primary" disabled={saving || lessonModal.uploading}>
                  {saving ? 'Saving...' : lessonModal.isEdit ? 'Update Lesson' : 'Add Lesson'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Test Play Video Modal */}
      {previewVideoModal.open && previewVideoModal.lesson && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content" style={{ maxWidth: '800px' }}>
            <div className="admin-modal-header">
              <h2 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.5rem', color: '#fff' }}>
                Admin Video Stream Test: {previewVideoModal.lesson.title}
              </h2>
              <button
                className="admin-modal-close"
                onClick={() => setPreviewVideoModal({ open: false, lesson: null })}
              >
                ×
              </button>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <video
                controls
                autoPlay
                playsInline
                style={{ width: '100%', borderRadius: '6px', background: '#000', maxHeight: '420px' }}
                src={`/api/courses/${course.slug}/video/${previewVideoModal.lesson.id}`}
              >
                Your browser does not support HTML5 video streaming.
              </video>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.6)' }}>
                Streaming from secure endpoint: <code>/api/courses/{course.slug}/video/{previewVideoModal.lesson.id}</code>
              </div>
              <button
                className="btn-admin-secondary btn-admin-sm"
                onClick={() => setPreviewVideoModal({ open: false, lesson: null })}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
