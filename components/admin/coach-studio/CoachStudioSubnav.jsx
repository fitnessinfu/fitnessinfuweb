'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  PlusCircle,
  Dumbbell,
  Shield,
  Layers,
  History,
} from 'lucide-react';

const LINKS = [
  { href: '/admin/coach-studio', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/coach-studio/new', label: 'Create Session', icon: PlusCircle, exact: true },
  { href: '/admin/coach-studio/new/strength-conditioning', label: 'Strength & Conditioning', icon: Dumbbell },
  { href: '/admin/coach-studio/new/football', label: 'Football Planner', icon: Shield },
  { href: '/admin/coach-studio/new/combined', label: 'Combined Planner', icon: Layers },
  { href: '/admin/coach-studio/sessions', label: 'Session History', icon: History },
];

export default function CoachStudioSubnav() {
  const pathname = usePathname();

  return (
    <div className="cs-subnav-bar" role="navigation" aria-label="Coach Studio sections">
      {LINKS.map((item) => {
        const Icon = item.icon;
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`cs-subnav-link ${active ? 'active' : ''}`}
          >
            <Icon size={14} strokeWidth={2.2} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
