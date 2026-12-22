'use client';

import { useState, useEffect, useRef } from 'react';
import { ClipboardList, Search, UserCheck, X } from 'lucide-react';
import { PARTICIPANT_TYPES, SESSION_STATUS_LIST } from '@/lib/coach-studio/constants';

export default function SessionInfoForm({ session, onChange, fieldErrors = {} }) {
  const isFootball = session.sessionType === 'football';
  const isCombined = session.sessionType === 'combined';
  const showFootballFields = isFootball || isCombined;

  const [athleteQuery, setAthleteQuery] = useState('');
  const [athleteResults, setAthleteResults] = useState([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const pickerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!pickerOpen) return;
    let active = true;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/admin/coach-studio/athletes?search=${encodeURIComponent(athleteQuery)}&limit=12`
        );
        const data = await res.json();
        if (active && data.success) {
          setAthleteResults(data.athletes || []);
        }
      } catch {
        // Non-blocking search error
      } finally {
        if (active) setSearching(false);
      }
    }, 220);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [athleteQuery, pickerOpen]);

  const handleParticipantTypeChange = (nextType) => {
    if (nextType === 'sample') {
      onChange({
        participantType: 'sample',
        athleteId: null,
        athleteEmail: '',
      });
    } else if (nextType === 'team') {
      onChange({
        participantType: 'team',
        athleteId: null,
        athleteEmail: '',
      });
    } else {
      onChange({ participantType: 'individual' });
    }
  };

  const handleLinkAthlete = (athlete) => {
    onChange({
      participantType: 'individual',
      athleteId: athlete.id,
      athleteEmail: athlete.email,
      participantName: athlete.name,
    });
    setAthleteQuery('');
    setPickerOpen(false);
  };

  const handleUnlinkAthlete = () => {
    onChange({
      athleteId: null,
      athleteEmail: '',
    });
  };

  return (
    <section className="cs-section-card" aria-labelledby="cs-session-info-heading">
      <div className="cs-section-header">
        <div className="cs-section-header-left">
          <ClipboardList size={18} color="#f07c20" />
          <h2 id="cs-session-info-heading" className="cs-section-title-text">
            Session Information
          </h2>
        </div>
        <span className="cs-field-optional">Step 1 · Basic details</span>
      </div>

      <div className="cs-section-body">
        <div className="cs-grid-3">
          <div className="cs-field" style={{ gridColumn: 'span 2' }}>
            <label className="cs-field-label" htmlFor="cs-session-name">
              Session Name
              <span className="cs-field-optional">Required for Planned / Completed</span>
            </label>
            <input
              id="cs-session-name"
              type="text"
              className="admin-input"
              value={session.sessionName || ''}
              onChange={(e) => onChange({ sessionName: e.target.value })}
              placeholder={
                isFootball
                  ? 'e.g. U17 Pressing & Transition Session'
                  : isCombined
                    ? 'e.g. Pre-Season Power + Small-Sided Games'
                    : 'e.g. Lower Body Strength & Acceleration A'
              }
              maxLength={200}
            />
            {fieldErrors.sessionName && (
              <span className="cs-field-error">{fieldErrors.sessionName}</span>
            )}
          </div>

          <div className="cs-field">
            <label className="cs-field-label" htmlFor="cs-session-status">
              Session Status
            </label>
            <select
              id="cs-session-status"
              className="admin-select"
              value={session.status || 'draft'}
              onChange={(e) => onChange({ status: e.target.value })}
            >
              {SESSION_STATUS_LIST.map((st) => (
                <option key={st.value} value={st.value}>
                  {st.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="cs-grid-3">
          <div className="cs-field">
            <label className="cs-field-label" htmlFor="cs-participant-type">
              Participant Type
            </label>
            <select
              id="cs-participant-type"
              className="admin-select"
              value={session.participantType || 'individual'}
              onChange={(e) => handleParticipantTypeChange(e.target.value)}
            >
              {PARTICIPANT_TYPES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          {session.participantType === 'team' ? (
            <div className="cs-field">
              <label className="cs-field-label" htmlFor="cs-team-name">
                Team / Squad Name
              </label>
              <input
                id="cs-team-name"
                type="text"
                className="admin-input"
                value={session.teamName || ''}
                onChange={(e) => onChange({ teamName: e.target.value })}
                placeholder="e.g. Fitnessinfu FC U17"
                maxLength={200}
              />
            </div>
          ) : (
            <div className="cs-field">
              <label className="cs-field-label" htmlFor="cs-participant-name">
                {session.participantType === 'sample'
                  ? 'Sample Programme Label'
                  : 'Client / Athlete Name'}
              </label>
              <input
                id="cs-participant-name"
                type="text"
                className="admin-input"
                value={session.participantName || ''}
                onChange={(e) => onChange({ participantName: e.target.value })}
                placeholder={
                  session.participantType === 'sample'
                    ? 'e.g. General Off-Season Template'
                    : 'e.g. Arjun Nair'
                }
                maxLength={200}
              />
            </div>
          )}

          {session.participantType === 'individual' ? (
            <div className="cs-field" ref={pickerRef}>
              <label className="cs-field-label" htmlFor="cs-athlete-link">
                Link Existing Athlete Profile
                <span className="cs-field-optional">Optional</span>
              </label>

              {session.athleteId ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    padding: '9px 12px',
                    borderRadius: 4,
                    background: 'rgba(16, 185, 129, 0.12)',
                    border: '1px solid rgba(16, 185, 129, 0.35)',
                    fontSize: '0.84rem',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#34d399', minWidth: 0 }}>
                    <UserCheck size={15} style={{ flexShrink: 0 }} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {session.athleteEmail || session.participantName || 'Linked Athlete'}
                    </span>
                  </span>
                  <button
                    type="button"
                    className="cs-icon-btn cs-icon-btn-danger"
                    style={{ width: 24, height: 24 }}
                    onClick={handleUnlinkAthlete}
                    title="Unlink athlete profile"
                    aria-label="Unlink athlete profile"
                  >
                    <X size={13} />
                  </button>
                </div>
              ) : (
                <div className="cs-picker-wrap">
                  <div style={{ position: 'relative' }}>
                    <Search
                      size={14}
                      style={{
                        position: 'absolute',
                        left: 11,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: 'rgba(255,255,255,0.45)',
                        pointerEvents: 'none',
                      }}
                    />
                    <input
                      id="cs-athlete-link"
                      type="text"
                      className="admin-input"
                      style={{ paddingLeft: 32 }}
                      value={athleteQuery}
                      onFocus={() => setPickerOpen(true)}
                      onChange={(e) => {
                        setAthleteQuery(e.target.value);
                        setPickerOpen(true);
                      }}
                      placeholder="Search Fitnessinfu athletes..."
                    />
                  </div>
                  {pickerOpen && (
                    <div className="cs-picker-dropdown">
                      {searching ? (
                        <div style={{ padding: '10px 14px', fontSize: '0.82rem', color: 'rgba(255,255,255,0.55)' }}>
                          Searching athletes...
                        </div>
                      ) : athleteResults.length === 0 ? (
                        <div style={{ padding: '10px 14px', fontSize: '0.82rem', color: 'rgba(255,255,255,0.55)' }}>
                          No matching athletes found. You can still type a name manually.
                        </div>
                      ) : (
                        athleteResults.map((ath) => (
                          <button
                            key={ath.id}
                            type="button"
                            className="cs-picker-option"
                            onClick={() => handleLinkAthlete(ath)}
                          >
                            <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{ath.name}</span>
                            <span className="cs-picker-option-email">{ath.email}</span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="cs-field">
              <label className="cs-field-label" htmlFor="cs-coach-name">
                Coach Name
              </label>
              <input
                id="cs-coach-name"
                type="text"
                className="admin-input"
                value={session.coachName || ''}
                onChange={(e) => onChange({ coachName: e.target.value })}
                placeholder="e.g. Coach Vishnu"
                maxLength={160}
              />
            </div>
          )}
        </div>

        <div className="cs-grid-4">
          <div className="cs-field">
            <label className="cs-field-label" htmlFor="cs-session-date">
              Session Date
            </label>
            <input
              id="cs-session-date"
              type="date"
              className="admin-input"
              value={session.sessionDate || ''}
              onChange={(e) => onChange({ sessionDate: e.target.value })}
            />
            {fieldErrors.sessionDate && (
              <span className="cs-field-error">{fieldErrors.sessionDate}</span>
            )}
          </div>

          <div className="cs-field">
            <label className="cs-field-label" htmlFor="cs-planned-duration">
              Duration (min)
            </label>
            <input
              id="cs-planned-duration"
              type="number"
              min={1}
              max={600}
              className="admin-input"
              value={session.plannedDuration ?? ''}
              onChange={(e) =>
                onChange({
                  plannedDuration: e.target.value === '' ? null : Number(e.target.value),
                })
              }
              placeholder="e.g. 60"
            />
          </div>

          <div className="cs-field">
            <label className="cs-field-label" htmlFor="cs-location">
              Training Location
              <span className="cs-field-optional">Optional</span>
            </label>
            <input
              id="cs-location"
              type="text"
              className="admin-input"
              value={session.trainingLocation || ''}
              onChange={(e) => onChange({ trainingLocation: e.target.value })}
              placeholder={isFootball ? 'e.g. Main Turf Pitch' : 'e.g. Fitnessinfu Gym Floor'}
              maxLength={250}
            />
          </div>

          {session.participantType === 'individual' ? (
            <div className="cs-field">
              <label className="cs-field-label" htmlFor="cs-coach-name-ind">
                Coach Name
              </label>
              <input
                id="cs-coach-name-ind"
                type="text"
                className="admin-input"
                value={session.coachName || ''}
                onChange={(e) => onChange({ coachName: e.target.value })}
                placeholder="e.g. Coach Vishnu"
                maxLength={160}
              />
            </div>
          ) : (
            <div className="cs-field">
              <label className="cs-field-label" htmlFor="cs-sport">
                Sport
              </label>
              <input
                id="cs-sport"
                type="text"
                className="admin-input"
                value={session.sport || ''}
                onChange={(e) => onChange({ sport: e.target.value })}
                placeholder="e.g. Football"
                maxLength={120}
              />
            </div>
          )}
        </div>

        <div className="cs-grid-2">
          <div className="cs-field">
            <label className="cs-field-label" htmlFor="cs-training-goal">
              {isFootball ? 'Training Objective' : 'Training Goal'}
            </label>
            <input
              id="cs-training-goal"
              type="text"
              className="admin-input"
              value={session.trainingGoal || ''}
              onChange={(e) => onChange({ trainingGoal: e.target.value })}
              placeholder={
                isFootball
                  ? 'e.g. Quick counter-pressing within 5 seconds of losing possession'
                  : 'e.g. Build maximal lower-body strength & sprint acceleration'
              }
              maxLength={500}
            />
          </div>

          <div className="cs-field">
            <label className="cs-field-label" htmlFor="cs-equipment">
              Available Equipment
              <span className="cs-field-optional">Optional</span>
            </label>
            <input
              id="cs-equipment"
              type="text"
              className="admin-input"
              value={session.availableEquipment || ''}
              onChange={(e) => onChange({ availableEquipment: e.target.value })}
              placeholder={
                isFootball
                  ? 'e.g. 12 footballs, cones, 2 mini-goals, bibs'
                  : 'e.g. Barbell, rack, dumbbells, kettlebells, resistance bands'
              }
              maxLength={1000}
            />
          </div>
        </div>

        {showFootballFields && (
          <div className="cs-grid-3">
            <div className="cs-field">
              <label className="cs-field-label" htmlFor="cs-age-group">
                Age Group
                <span className="cs-field-optional">Optional</span>
              </label>
              <input
                id="cs-age-group"
                type="text"
                className="admin-input"
                value={session.ageGroup || ''}
                onChange={(e) => onChange({ ageGroup: e.target.value })}
                placeholder="e.g. U15 / U17 / Senior"
                maxLength={100}
              />
            </div>

            <div className="cs-field">
              <label className="cs-field-label" htmlFor="cs-player-count">
                Number of Players
                <span className="cs-field-optional">Optional</span>
              </label>
              <input
                id="cs-player-count"
                type="number"
                min={1}
                max={500}
                className="admin-input"
                value={session.playerCount ?? ''}
                onChange={(e) =>
                  onChange({
                    playerCount: e.target.value === '' ? null : Number(e.target.value),
                  })
                }
                placeholder="e.g. 18"
              />
            </div>

            {session.participantType === 'individual' && (
              <div className="cs-field">
                <label className="cs-field-label" htmlFor="cs-sport-ind">
                  Sport
                </label>
                <input
                  id="cs-sport-ind"
                  type="text"
                  className="admin-input"
                  value={session.sport || ''}
                  onChange={(e) => onChange({ sport: e.target.value })}
                  placeholder="e.g. Football"
                  maxLength={120}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
