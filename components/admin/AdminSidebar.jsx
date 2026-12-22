'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/admin/courses', label: 'Courses', icon: '🏋️' },
  { href: '/admin/coach-studio', label: 'Coach Studio', icon: '📋' },
  { href: '/admin/users', label: 'Athletes & Users', icon: '👥' },
  { href: '/admin/attendance', label: 'Attendance', icon: '📅' },
  { href: '/admin/activity', label: 'Activity Logs', icon: '⚡' },
];

const COACH_STUDIO_SUBNAV = [
  { href: '/admin/coach-studio', label: 'Overview', exact: true },
  { href: '/admin/coach-studio/new', label: 'Create Session', exact: true },
  { href: '/admin/coach-studio/new/strength-conditioning', label: 'Strength & Cond.' },
  { href: '/admin/coach-studio/new/football', label: 'Football Planner' },
  { href: '/admin/coach-studio/new/combined', label: 'Combined Planner' },
  { href: '/admin/coach-studio/sessions', label: 'Session History' },
];

export default function AdminSidebar({ admin }) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST' });
      router.push('/admin/login');
      router.refresh();
    } catch (err) {
      console.error('Logout error:', err);
      setLoggingOut(false);
    }
  };

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="admin-mobile-header">
        <button
          type="button"
          className="admin-mobile-menu-btn"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle admin navigation"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <Link href="/admin/dashboard" className="admin-mobile-brand" onClick={() => setMobileOpen(false)}>
          <Image src="/logo.jpeg" alt="Fitnessinfu Logo" width={30} height={30} style={{ borderRadius: '4px' }} />
          <div className="admin-brand-title" style={{ fontSize: '1.25rem' }}>
            FITNESS<span>INFU</span> <span style={{ fontSize: '0.75rem', opacity: 0.75 }}>ADMIN</span>
          </div>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="btn-admin-logout"
          title="Sign out of Admin Console"
        >
          {loggingOut ? '...' : 'Logout'}
        </button>
      </div>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`admin-sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="admin-brand-row">
          <Link href="/admin/dashboard" className="admin-brand" onClick={() => setMobileOpen(false)}>
            <Image src="/logo.jpeg" alt="Fitnessinfu Logo" width={38} height={38} style={{ borderRadius: '4px' }} />
            <div>
              <div className="admin-brand-title">
                FITNESS<span>INFU</span>
              </div>
              <div className="admin-brand-tag">Admin Console</div>
            </div>
          </Link>
          <button
            type="button"
            className="admin-sidebar-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close admin navigation"
          >
            ×
          </button>
        </div>

        <nav className="admin-nav">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/admin/dashboard' && pathname.startsWith(item.href));
            const isCoachStudio = item.href === '/admin/coach-studio';
            return (
              <div key={item.href}>
                <Link
                  href={item.href}
                  className={`admin-nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => setMobileOpen(false)}
                >
                  <span className="admin-nav-icon">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
                {isCoachStudio && isActive && (
                  <div className="admin-subnav">
                    {COACH_STUDIO_SUBNAV.map((sub) => {
                      const subActive = sub.exact
                        ? pathname === sub.href
                        : pathname.startsWith(sub.href);
                      return (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          className={`admin-subnav-item ${subActive ? 'active' : ''}`}
                          onClick={() => setMobileOpen(false)}
                        >
                          {sub.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          <div style={{ marginTop: 'auto', paddingTop: '20px' }}>
            <Link
              href="/"
              target="_blank"
              className="admin-nav-item"
              style={{ fontSize: '0.82rem', opacity: 0.8 }}
            >
              <span className="admin-nav-icon">🌐</span>
              <span>View Public Website ↗</span>
            </Link>
          </div>
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-user-pill">
            <div className="admin-user-info">
              <span className="admin-user-name">{admin?.name || 'Administrator'}</span>
              <span className="admin-user-role">{admin?.email || 'admin@fitnessinfu.com'}</span>
            </div>
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="btn-admin-logout"
              title="Sign out of Admin Console"
            >
              {loggingOut ? '...' : 'Logout'}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
