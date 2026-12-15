import React, { useState } from 'react'
import { CheckCircle2, HelpCircle, Info, Palette, Settings, Users } from 'lucide-react'

const HELP_GUIDES = [
  {
    title: '1. Creating & Editing Tasks',
    points: [
      'Click "+ Add task" at the bottom of any column to open the full task form.',
      'Fill in the title, description, label, due date, and assignee.',
      'Click anywhere on an existing card to open Task Details, update it, or delete it.',
    ],
  },
  {
    title: '2. Drag-and-Drop Workflow',
    points: [
      'Drag any task card and drop it into another column to update its progress.',
      'The target column highlights in yellow so you can clearly see where the card will land.',
      'Summary counts and progress update automatically after every move.',
    ],
  },
  {
    title: '3. Managing Columns',
    points: [
      'Click "+ Add column" at the right side of the board to create custom workflow stages.',
      'Open the three-dot menu on any column header to rename or delete it.',
    ],
  },
  {
    title: '4. Multiple Workspaces, Search & Auto-Save',
    points: [
      'Click "+ Add" under Active Space to create workspaces for Home, Office, Side Hustle, or Trip.',
      'Click any workspace card in the sidebar to switch boards instantly.',
      'Use search and label filters to find tasks, with everything saved in LocalStorage.',
    ],
  },
]

const TEAM_MEMBERS = [
  { name: 'Himani Singhania', role: 'UI & Frontend Development' },
  { name: 'Parv Jain', role: 'Board Logic & State Management' },
  { name: 'Yoshita', role: 'Components & User Flows' },
  { name: 'Aanya Kalra', role: 'Styling & Documentation' },
]

const TECH_STACK = [
  { name: 'React & React Router', desc: 'Component-based UI and protected route navigation.' },
  { name: 'JavaScript (ES6+)', desc: 'Drag-and-drop, filtering, and task operations.' },
  { name: 'HTML5 & CSS3', desc: 'Responsive yellow-and-grey layout, modals, and drawers.' },
  { name: 'Vite & LocalStorage', desc: 'Fast development server and browser-based data persistence.' },
]

const SURFACE_OPTIONS = [
  {
    id: 'grey',
    label: 'Classic Grey',
    desc: 'Balanced light grey canvas with soft grey columns.',
    swatch: '#f4f4f5',
  },
  {
    id: 'warm',
    label: 'Soft Cream',
    desc: 'Gentle warm background paired with subtle yellow-grey tones.',
    swatch: '#faf8f2',
  },
  {
    id: 'white',
    label: 'Clean White',
    desc: 'Bright minimal background for high contrast.',
    swatch: '#ffffff',
  },
]

const HelpPage = ({ onBackToWorkspace }) => {
  return (
    <section className='info-page'>
      <div className='page-heading'>
        <div>
          <h1>Help Me</h1>
        </div>
        <button type='button' className='primary-btn' onClick={onBackToWorkspace}>
          Back to Workspace
        </button>
      </div>

      <div className='info-grid'>
        {HELP_GUIDES.map((guide) => {
          return (
            <article key={guide.title} className='info-card'>
              <div className='info-card-head'>
                <HelpCircle size={18} />
                <h3>{guide.title}</h3>
              </div>
              <ul className='info-list'>
                {guide.points.map((pt) => {
                  return <li key={pt}>{pt}</li>
                })}
              </ul>
            </article>
          )
        })}
      </div>
    </section>
  )
}

const AboutPage = ({ taskCount, columnCount, onBackToWorkspace }) => {
  return (
    <section className='info-page'>
      <div className='page-heading'>
        <div>
          <h1>About Us</h1>
        </div>
        <button type='button' className='primary-btn' onClick={onBackToWorkspace}>
          Open Workspace
        </button>
      </div>

      <div className='info-card info-banner'>
        <div className='info-card-head'>
          <Info size={18} />
          <h3>Project Overview</h3>
        </div>
        <p className='info-copy'>
          TaskNest helps teams plan, track, and finish project work in one visual board. Instead of
          scattered notes, every task lives inside clear workflow columns with due dates and an
          activity log—currently managing <strong>{taskCount} tasks</strong> across{' '}
          <strong>{columnCount} columns</strong>.
        </p>
      </div>

      <div className='info-grid'>
        <article className='info-card'>
          <div className='info-card-head'>
            <Users size={18} />
            <h3>Submitted By</h3>
          </div>
          <div className='team-list'>
            {TEAM_MEMBERS.map((member) => {
              return (
                <div key={member.name} className='team-row'>
                  <div className='avatar'>{member.name.charAt(0)}</div>
                  <div>
                    <b>{member.name}</b>
                    <small>{member.role}</small>
                  </div>
                </div>
              )
            })}
          </div>
        </article>

        <article className='info-card'>
          <div className='info-card-head'>
            <CheckCircle2 size={18} />
            <h3>Technologies Used</h3>
          </div>
          <div className='stack-list'>
            {TECH_STACK.map((item) => {
              return (
                <div key={item.name} className='stack-item'>
                  <b>{item.name}</b>
                  <small>{item.desc}</small>
                </div>
              )
            })}
          </div>
        </article>
      </div>
    </section>
  )
}

const SettingsPage = ({ user, onUpdateUser, settings, onUpdateSettings, showToast }) => {
  const [displayName, setDisplayName] = useState(user?.name || '')

  function handleSaveProfile(e) {
    e.preventDefault()
    let clean = displayName.trim()
    if (!clean) return
    onUpdateUser({ ...user, name: clean })
    showToast('Profile name updated')
  }

  return (
    <section className='info-page'>
      <div className='page-heading'>
        <div>
          <h1>Settings</h1>
        </div>
      </div>

      <div className='info-grid'>
        <form className='info-card settings-form' onSubmit={handleSaveProfile}>
          <div className='info-card-head'>
            <Settings size={18} />
            <h3>Profile Details</h3>
          </div>

          <label>
            Display Name
            <input
              type='text'
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder='Your name'
              required
            />
          </label>

          <label>
            Email Address
            <input type='email' value={user?.email || ''} disabled />
          </label>

          <button type='submit' className='primary-btn small'>
            Save Profile
          </button>
        </form>

        <div className='info-card settings-form'>
          <div className='info-card-head'>
            <Palette size={18} />
            <h3>Workspace Background</h3>
          </div>

          <div className='surface-list'>
            {SURFACE_OPTIONS.map((opt) => {
              let active = (settings.surface || 'grey') === opt.id
              return (
                <button
                  key={opt.id}
                  type='button'
                  className={`surface-option ${active ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ ...settings, surface: opt.id })}
                >
                  <span className='surface-swatch' style={{ background: opt.swatch }} />
                  <div>
                    <b>{opt.label}</b>
                    <small>{opt.desc}</small>
                  </div>
                  {active && <CheckCircle2 size={16} className='surface-check' />}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

export { HelpPage, AboutPage, SettingsPage }
