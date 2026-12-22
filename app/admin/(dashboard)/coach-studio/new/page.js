import Link from 'next/link';
import { Dumbbell, Shield, Layers, ArrowRight, CheckCircle2 } from 'lucide-react';
import { SESSION_TYPES } from '@/lib/coach-studio/constants';

export const metadata = {
  title: 'Create Session | Coach Studio | Fitnessinfu',
};

const PLANNER_HIGHLIGHTS = [
  {
    key: 'strength_conditioning',
    icon: Dumbbell,
    accent: '#f07c20',
    cardClass: 'cs-quick-card-sc',
    bullets: [
      '1–5 Pre-session Training Readiness check-in',
      '6 structured blocks: Warm-up → Cool-down',
      'Flexible reps (8–10 reps, 30s, 20m, AMRAP)',
      'Exercise RPE kept separate from Session RPE',
    ],
  },
  {
    key: 'football',
    icon: Shield,
    accent: '#34d399',
    cardClass: 'cs-quick-card-fb',
    bullets: [
      'Unlimited dynamic drill entries with reordering',
      '16 structured drill fields in 7 expandable groups',
      'Organisation, setup, rules, Do\'s & Don\'ts',
      'Progressions, regressions & safety notes',
    ],
  },
  {
    key: 'combined',
    icon: Layers,
    accent: '#60a5fa',
    cardClass: 'cs-quick-card-cb',
    bullets: [
      'Mix S&C blocks, Football Drills & Small-Sided Games',
      'Drag-and-drop section ordering across the session',
      'Exercises & drills remain strictly separated',
      'Single ordered PDF coaching handout',
    ],
  },
];

export default function NewCoachSessionChooserPage() {
  return (
    <>
      <header className="admin-topbar">
        <div>
          <h1 className="admin-topbar-title">Create New Session</h1>
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
            Choose a coaching planner to start building — drafts auto-save to MongoDB
          </p>
        </div>
        <div className="admin-topbar-actions">
          <Link href="/admin/coach-studio" className="btn-admin-secondary btn-admin-sm">
            Back to Overview
          </Link>
        </div>
      </header>

      <div className="admin-content">
        <div className="cs-quick-grid" style={{ maxWidth: 1180 }}>
          {PLANNER_HIGHLIGHTS.map((item) => {
            const meta = SESSION_TYPES[item.key];
            const Icon = item.icon;
            return (
              <Link
                key={item.key}
                href={meta.route}
                className={`cs-quick-card ${item.cardClass}`}
                style={{ padding: 26 }}
              >
                <div className="cs-quick-icon" style={{ width: 50, height: 50 }}>
                  <Icon size={25} />
                </div>
                <div className="cs-quick-title" style={{ fontSize: '1.65rem' }}>
                  {meta.label}
                </div>
                <p className="cs-quick-desc" style={{ marginBottom: 14 }}>
                  {meta.description}
                </p>

                <ul
                  style={{
                    listStyle: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    marginBottom: 20,
                    padding: 0,
                  }}
                >
                  {item.bullets.map((b) => (
                    <li
                      key={b}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 8,
                        fontSize: '0.83rem',
                        color: 'rgba(255,255,255,0.78)',
                        lineHeight: 1.4,
                      }}
                    >
                      <CheckCircle2
                        size={15}
                        color={item.accent}
                        style={{ flexShrink: 0, marginTop: 2 }}
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                <span className="cs-quick-cta" style={{ color: item.accent, fontSize: '0.86rem' }}>
                  Open {meta.shortLabel} Planner <ArrowRight size={15} />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
