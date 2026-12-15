import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bell,
  Calendar,
  Check,
  Clock,
  Filter,
  HelpCircle,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react'
import BrandLogo from '../components/BrandLogo'
import WorkspaceExplorer from '../components/WorkspaceExplorer'
import { AboutPage, HelpPage, SettingsPage } from '../components/WorkspacePages'
import { useBoard } from '../context/BoardContext'
import { calculateProgress, filterCards } from '../boardUtils'

const SETTINGS_KEY = 'tasknest-settings'
const ACCOUNTS_KEY = 'tasknest-accounts'
const DEFAULT_SETTINGS = { surface: 'grey' }
const LABELS = ['Design', 'Frontend', 'Development', 'Planning', 'Research', 'Other']
const ASSIGNEES = ['A', 'M', 'S', 'R', 'J']
const COLUMN_COLORS = ['#71717a', '#eab308', '#3f3f46', '#ca8a04', '#a1a1aa']

function loadSettings() {
  try {
    let raw = localStorage.getItem(SETTINGS_KEY)
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS
  } catch {
    return DEFAULT_SETTINGS
  }
}

function avatarClass(initial) {
  let key = (initial || 'A').toLowerCase()
  if (['m', 's', 'r', 'j'].includes(key)) {
    return `avatar avatar-${key}`
  } else {
    return 'avatar'
  }
}

function tagClass(label) {
  let key = (label || 'other').toLowerCase()
  return `tag tag-${key}`
}

function isOverdue(dueDate) {
  if (!dueDate) return false
  let today = new Date().toISOString().slice(0, 10)
  return dueDate < today
}

function loadSavedAccounts() {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]')
  } catch {
    return []
  }
}

const BoardPage = ({ user, onUpdateUser, onLogout }) => {
  let navigate = useNavigate()
  let {
    spaces,
    boards,
    activeSpaceId,
    activeSpace,
    columns,
    activity,
    toast,
    selectSpace,
    addSpace,
    deleteSpace,
    addCard,
    updateCard,
    deleteCard,
    moveCard,
    addColumn,
    renameColumn,
    deleteColumn,
    showToast,
  } = useBoard()

  const [activeTab, setActiveTab] = useState('workspace')
  const [settings, setSettings] = useState(loadSettings)
  const [searchText, setSearchText] = useState('')
  const [labelFilter, setLabelFilter] = useState('All labels')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [activityOpen, setActivityOpen] = useState(false)
  const [openMenuColId, setOpenMenuColId] = useState(null)
  const [renamingColId, setRenamingColId] = useState(null)
  const [renameValue, setRenameValue] = useState('')
  const [newColOpen, setNewColOpen] = useState(false)
  const [newColTitle, setNewColTitle] = useState('')
  const [dragState, setDragState] = useState(null)
  const [dragOverColId, setDragOverColId] = useState(null)
  const [modalState, setModalState] = useState(null)

  let profileWrapRef = useRef(null)

  useEffect(() => {
    if (!profileMenuOpen) return undefined
    function handleOutside(e) {
      if (profileWrapRef.current && !profileWrapRef.current.contains(e.target)) {
        setProfileMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [profileMenuOpen])

  let userName = user?.name || 'User'
  let userEmail = user?.email || ''
  let userInitial = userName.charAt(0).toUpperCase()

  let otherAccounts = useMemo(() => {
    let saved = loadSavedAccounts().map((acc) => ({
      name: acc.name,
      email: acc.email,
    }))
    let seen = new Set()
    return saved.filter((acc) => {
      let key = acc.email.toLowerCase()
      if (key === userEmail.toLowerCase() || seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [userEmail])

  let todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
    []
  )

  let stats = useMemo(() => {
    let total = columns.reduce((sum, col) => sum + col.cards.length, 0)
    let inProgressCol = columns.find((col) => col.title.toLowerCase().includes('progress'))
    let doneCol = columns.find((col) => col.title.toLowerCase() === 'done')
    let inProgress = inProgressCol ? inProgressCol.cards.length : 0
    let completed = doneCol ? doneCol.cards.length : 0
    let progress = calculateProgress(columns)
    return { total, inProgress, completed, progress }
  }, [columns])

  let visibleColumns = useMemo(
    () =>
      columns.map((col) => ({
        ...col,
        visibleCards: filterCards(col.cards, searchText, labelFilter),
      })),
    [columns, searchText, labelFilter]
  )

  let visibleCardCount = visibleColumns.reduce((sum, col) => sum + col.visibleCards.length, 0)

  function updateSettings(next) {
    setSettings(next)
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next))
    showToast('Settings saved')
  }

  function switchToAccount(account) {
    onUpdateUser({ name: account.name, email: account.email })
    setProfileMenuOpen(false)
    showToast(`Switched to ${account.name}`)
  }

  function openCreateModal(colId = columns[0]?.id) {
    if (!colId) return
    setModalState({
      mode: 'create',
      columnId: colId,
      targetColumnId: colId,
      card: {
        title: '',
        description: '',
        label: 'Design',
        dueDate: '',
        assignee: userInitial,
      },
    })
  }

  function openEditModal(columnId, card) {
    setModalState({
      mode: 'edit',
      columnId,
      targetColumnId: columnId,
      card: { ...card },
    })
  }

  function handleSaveModal(e) {
    e.preventDefault()
    if (!modalState || !modalState.card.title.trim()) return
    if (modalState.mode === 'create') {
      addCard(modalState.targetColumnId, modalState.card)
    } else {
      updateCard(modalState.columnId, modalState.targetColumnId, modalState.card)
    }
    setModalState(null)
  }

  function handleDropOnColumn(e, targetColId) {
    e.preventDefault()
    setDragOverColId(null)
    if (!dragState) return
    moveCard(dragState.cardId, dragState.fromColId, targetColId)
    setDragState(null)
  }

  function handleDropOnCard(e, targetColId, targetIndex) {
    e.preventDefault()
    e.stopPropagation()
    setDragOverColId(null)
    if (!dragState) return
    moveCard(dragState.cardId, dragState.fromColId, targetColId, targetIndex)
    setDragState(null)
  }

  function handleToggleProfileMenu() {
    if (profileMenuOpen === false) {
      setProfileMenuOpen(true)
    } else {
      setProfileMenuOpen(false)
    }
  }

  function handleAddColumnSubmit(e) {
    e.preventDefault()
    if (!newColTitle.trim()) return
    let nextColor = COLUMN_COLORS[columns.length % COLUMN_COLORS.length]
    addColumn(newColTitle, nextColor)
    setNewColTitle('')
    setNewColOpen(false)
  }

  let navItems = [
    { id: 'workspace', label: 'Workspace' },
    { id: 'help', label: 'Help Me' },
    { id: 'about', label: 'About Us' },
    { id: 'settings', label: 'Settings' },
  ]

  return (
    <div className={`app-shell surface-${settings.surface || 'grey'}`}>
      {mobileMenuOpen && (
        <div className='mobile-shade' onClick={() => setMobileMenuOpen(false)} />
      )}

      <aside className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`}>
        <div className='sidebar-brand'>
          <BrandLogo size={32} />
          <span>TaskNest</span>
          <button
            type='button'
            className='mobile-close'
            onClick={() => setMobileMenuOpen(false)}
            aria-label='Close navigation'
          >
            <X size={18} />
          </button>
        </div>

        <div className='workspace-label'>WORKSPACE</div>

        <button
          type='button'
          className={`side-link ${activeTab === 'workspace' ? 'selected' : ''}`}
          onClick={() => {
            setActiveTab('workspace')
            setMobileMenuOpen(false)
          }}
        >
          <LayoutDashboard size={16} />
          <span>Project Hub</span>
        </button>

        <button
          type='button'
          className='side-link'
          onClick={() => {
            setActivityOpen(true)
            setMobileMenuOpen(false)
          }}
        >
          <Clock size={16} />
          <span>Activity Feed</span>
        </button>

        <div className='side-divider' />

        <WorkspaceExplorer
          spaces={spaces}
          boards={boards}
          activeSpaceId={activeSpaceId}
          onSelectSpace={(spaceId) => {
            selectSpace(spaceId)
            setActiveTab('workspace')
            setMobileMenuOpen(false)
          }}
          onAddSpace={(name) => {
            let id = addSpace(name)
            if (id) setActiveTab('workspace')
            return id
          }}
          onDeleteSpace={deleteSpace}
        />
      </aside>

      <div className='main-area'>
        <header className='topbar'>
          <div className='topbar-left'>
            <button
              type='button'
              className='mobile-menu'
              onClick={() => setMobileMenuOpen(true)}
              aria-label='Open menu'
            >
              <Menu size={19} />
            </button>
            <nav className='topbar-nav' aria-label='Primary navigation'>
              {navItems.map((item) => {
                return (
                  <button
                    key={item.id}
                    type='button'
                    className={`topbar-link ${activeTab === item.id ? 'active' : ''}`}
                    onClick={() => setActiveTab(item.id)}
                  >
                    {item.label}
                  </button>
                )
              })}
            </nav>
          </div>

          <div className='topbar-right'>
            <span className='today-label'>
              <Calendar size={14} />
              {todayFormatted}
            </span>
            <button
              type='button'
              className='top-icon'
              onClick={() => setActivityOpen(true)}
              aria-label='Open activity feed'
            >
              <Bell size={17} />
              {activity.length > 0 && <i />}
            </button>

            <div className='top-profile-wrap' ref={profileWrapRef}>
              <button
                type='button'
                className='top-avatar'
                onClick={handleToggleProfileMenu}
                title={userName}
                aria-expanded={profileMenuOpen}
                aria-label='Account profile menu'
              >
                {userInitial}
              </button>

              {profileMenuOpen && (
                <div className='top-profile-menu' role='menu'>
                  <div className='top-profile-header'>
                    <div className='top-profile-lg-avatar'>{userInitial}</div>
                    <b>{userName}</b>
                    <span>{userEmail}</span>
                  </div>

                  <div className='top-profile-actions'>
                    <button
                      type='button'
                      onClick={() => {
                        setActiveTab('settings')
                        setProfileMenuOpen(false)
                      }}
                    >
                      <Settings size={15} />
                      <span>Customize profile & settings</span>
                    </button>
                    <button
                      type='button'
                      onClick={() => {
                        setActivityOpen(true)
                        setProfileMenuOpen(false)
                      }}
                    >
                      <Clock size={15} />
                      <span>Activity feed</span>
                    </button>
                    <button
                      type='button'
                      onClick={() => {
                        setActiveTab('help')
                        setProfileMenuOpen(false)
                      }}
                    >
                      <HelpCircle size={15} />
                      <span>Help guide</span>
                    </button>
                    <button
                      type='button'
                      onClick={() => {
                        setActiveTab('about')
                        setProfileMenuOpen(false)
                      }}
                    >
                      <Info size={15} />
                      <span>About TaskNest</span>
                    </button>
                    <button
                      type='button'
                      className='top-profile-signout'
                      onClick={onLogout}
                    >
                      <LogOut size={15} />
                      <span>Sign out</span>
                    </button>
                  </div>

                  <div className='top-profile-divider' />

                  <div className='top-profile-section-title'>Other accounts</div>
                  <div className='top-profile-accounts'>
                    {otherAccounts.map((acc) => {
                      return (
                        <button
                          key={acc.email}
                          type='button'
                          onClick={() => switchToAccount(acc)}
                        >
                          <span className='mini-acc-avatar'>
                            {acc.name.charAt(0).toUpperCase()}
                          </span>
                          <span className='mini-acc-info'>
                            <b>{acc.name}</b>
                            <small>{acc.email}</small>
                          </span>
                        </button>
                      )
                    })}
                    <button
                      type='button'
                      onClick={() => {
                        setProfileMenuOpen(false)
                        navigate('/register')
                      }}
                    >
                      <UserPlus size={15} />
                      <span>Add new account</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className='page-content'>
          {activeTab === 'help' && (
            <HelpPage onBackToWorkspace={() => setActiveTab('workspace')} />
          )}

          {activeTab === 'about' && (
            <AboutPage
              taskCount={stats.total}
              columnCount={columns.length}
              onBackToWorkspace={() => setActiveTab('workspace')}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPage
              user={user}
              onUpdateUser={onUpdateUser}
              settings={settings}
              onUpdateSettings={updateSettings}
              showToast={showToast}
            />
          )}

          {activeTab === 'workspace' && (
            <div>
              <div className='page-heading'>
                <div>
                  <h1>
                    {!activeSpace || activeSpace.name === 'Main Workspace'
                      ? 'Project Hub'
                      : activeSpace.name}
                  </h1>
                  <p className='muted'>
                    Keep track of tasks and due dates across your workflow.
                  </p>
                </div>
              </div>

              <section className='summary-strip' aria-label='Board summary'>
                <div className='summary-item'>
                  <div className='summary-icon purple'>{stats.total}</div>
                  <div>
                    <b>Total Tasks</b>
                    <small>Across {columns.length} columns</small>
                  </div>
                </div>

                <div className='summary-item'>
                  <div className='summary-icon orange'>{stats.inProgress}</div>
                  <div>
                    <b>In Progress</b>
                    <small>Active work items</small>
                  </div>
                </div>

                <div className='summary-item'>
                  <div className='summary-icon green'>{stats.completed}</div>
                  <div>
                    <b>Completed</b>
                    <small>Shipped to Done</small>
                  </div>
                </div>

                <div className='progress-summary'>
                  <div>
                    <small>Progress</small>
                    <b>{stats.progress}%</b>
                  </div>
                  <div className='progress-track'>
                    <span style={{ width: `${stats.progress}%` }} />
                  </div>
                </div>
              </section>

              <section className='board-toolbar'>
                <div className='board-title'>
                  <h2>Workflow</h2>
                  <span>{visibleCardCount} shown</span>
                </div>

                <div className='toolbar-actions'>
                  <div className='search-box'>
                    <Search size={14} />
                    <input
                      type='text'
                      placeholder='Search tasks...'
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                    />
                  </div>

                  <div className='filter-box'>
                    <Filter size={13} />
                    <select
                      value={labelFilter}
                      onChange={(e) => setLabelFilter(e.target.value)}
                      aria-label='Filter by label'
                    >
                      <option value='All labels'>All labels</option>
                      {LABELS.map((lbl) => {
                        return (
                          <option key={lbl} value={lbl}>
                            {lbl}
                          </option>
                        )
                      })}
                    </select>
                  </div>
                </div>
              </section>

              <section className='board-columns'>
                {visibleColumns.map((col) => {
                  return (
                    <div
                      key={col.id}
                      className={`board-column ${dragOverColId === col.id ? 'column-over' : ''}`}
                      onDragOver={(e) => {
                        e.preventDefault()
                        setDragOverColId(col.id)
                      }}
                      onDragLeave={() => setDragOverColId(null)}
                      onDrop={(e) => handleDropOnColumn(e, col.id)}
                    >
                      <div className='column-header'>
                        <span
                          className='column-dot'
                          style={{ background: col.color || '#8b9bb4' }}
                        />
                        {renamingColId === col.id ? (
                          <form
                            className='rename-form'
                            onSubmit={(e) => {
                              e.preventDefault()
                              renameColumn(col.id, renameValue)
                              setRenamingColId(null)
                            }}
                          >
                            <input
                              autoFocus
                              value={renameValue}
                              onChange={(e) => setRenameValue(e.target.value)}
                            />
                            <button type='submit' aria-label='Save column name'>
                              <Check size={14} />
                            </button>
                          </form>
                        ) : (
                          <h3>{col.title}</h3>
                        )}

                        <span className='count-pill'>{col.cards.length}</span>

                        <div className='column-menu-wrap'>
                          <button
                            type='button'
                            className='icon-btn subtle'
                            onClick={() =>
                              setOpenMenuColId((prev) => (prev === col.id ? null : col.id))
                            }
                            aria-label={`Column options for ${col.title}`}
                          >
                            <MoreHorizontal size={15} />
                          </button>

                          {openMenuColId === col.id && (
                            <div className='dropdown-menu'>
                              <button
                                type='button'
                                onClick={() => {
                                  setRenamingColId(col.id)
                                  setRenameValue(col.title)
                                  setOpenMenuColId(null)
                                }}
                              >
                                Rename column
                              </button>

                              <button
                                type='button'
                                className='danger-text'
                                onClick={() => {
                                  if (columns.length <= 1) {
                                    showToast('Keep at least one column')
                                  } else {
                                    deleteColumn(col.id)
                                  }
                                  setOpenMenuColId(null)
                                }}
                              >
                                Delete column
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className='column-drop-area'>
                        {col.visibleCards.length === 0 ? (
                          <div className='empty-column'>No tasks match in {col.title}</div>
                        ) : (
                          col.visibleCards.map((card, index) => {
                            return (
                              <article
                                key={card.id}
                                className='task-card'
                                draggable
                                onDragStart={() =>
                                  setDragState({ cardId: card.id, fromColId: col.id })
                                }
                                onDragEnd={() => {
                                  setDragState(null)
                                  setDragOverColId(null)
                                }}
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={(e) => handleDropOnCard(e, col.id, index)}
                                onClick={() => openEditModal(col.id, card)}
                              >
                                <div className='task-card-top'>
                                  <span className={tagClass(card.label)}>
                                    {card.label || 'Other'}
                                  </span>
                                </div>

                                <h4>{card.title}</h4>
                                {card.description && (
                                  <p className='task-description'>{card.description}</p>
                                )}

                                <div className='task-card-bottom'>
                                  <div className='task-meta'>
                                    {card.dueDate && (
                                      <span className={isOverdue(card.dueDate) ? 'overdue' : ''}>
                                        <Calendar size={12} />
                                        {card.dueDate.slice(5)}
                                      </span>
                                    )}
                                  </div>
                                  <div className={avatarClass(card.assignee)}>
                                    {card.assignee || 'A'}
                                  </div>
                                </div>
                              </article>
                            )
                          })
                        )}
                      </div>

                      <button
                        type='button'
                        className='add-task-btn'
                        onClick={() => openCreateModal(col.id)}
                      >
                        <Plus size={14} />
                        <span>Add task</span>
                      </button>
                    </div>
                  )
                })}

                <button
                  type='button'
                  className='add-column'
                  onClick={() => setNewColOpen(true)}
                >
                  <Plus size={15} />
                  <span>Add column</span>
                </button>
              </section>

              <footer className='board-footer'>
                <span>Tip: Drag cards between columns or click any card to inspect details.</span>
                <span>Stored locally in browser storage</span>
              </footer>
            </div>
          )}
        </main>
      </div>

      {newColOpen && (
        <div className='small-popover'>
          <form onSubmit={handleAddColumnSubmit}>
            <b>Add New Column</b>
            <input
              autoFocus
              type='text'
              placeholder='e.g. Review'
              value={newColTitle}
              onChange={(e) => setNewColTitle(e.target.value)}
            />
            <div>
              <button
                type='button'
                className='secondary-btn'
                onClick={() => {
                  setNewColOpen(false)
                  setNewColTitle('')
                }}
              >
                Cancel
              </button>
              <button type='submit' className='primary-btn small'>
                Add Column
              </button>
            </div>
          </form>
        </div>
      )}

      {modalState && (
        <div className='modal-backdrop' onClick={() => setModalState(null)}>
          <div className='task-modal' onClick={(e) => e.stopPropagation()}>
            <div className='modal-head'>
              <div>
                <span className='eyebrow'>
                  {modalState.mode === 'create' ? 'NEW TASK' : 'TASK DETAILS'}
                </span>
                <h2>{modalState.card.title || 'Untitled Task'}</h2>
              </div>
              <button
                type='button'
                className='icon-btn'
                onClick={() => setModalState(null)}
                aria-label='Close modal'
              >
                <X size={18} />
              </button>
            </div>

            <form className='modal-body' onSubmit={handleSaveModal}>
              <label>
                Title
                <input
                  type='text'
                  required
                  value={modalState.card.title}
                  onChange={(e) =>
                    setModalState((prev) => ({
                      ...prev,
                      card: { ...prev.card, title: e.target.value },
                    }))
                  }
                  placeholder='What needs to get done?'
                />
              </label>

              <label>
                Description
                <textarea
                  rows='3'
                  value={modalState.card.description}
                  onChange={(e) =>
                    setModalState((prev) => ({
                      ...prev,
                      card: { ...prev.card, description: e.target.value },
                    }))
                  }
                  placeholder='Add context, links, or acceptance notes...'
                />
              </label>

              <div className='two-fields'>
                <label>
                  Label
                  <select
                    value={modalState.card.label}
                    onChange={(e) =>
                      setModalState((prev) => ({
                        ...prev,
                        card: { ...prev.card, label: e.target.value },
                      }))
                    }
                  >
                    {LABELS.map((lbl) => {
                      return (
                        <option key={lbl} value={lbl}>
                          {lbl}
                        </option>
                      )
                    })}
                  </select>
                </label>

                <label>
                  Column
                  <select
                    value={modalState.targetColumnId}
                    onChange={(e) =>
                      setModalState((prev) => ({
                        ...prev,
                        targetColumnId: e.target.value,
                      }))
                    }
                  >
                    {columns.map((col) => {
                      return (
                        <option key={col.id} value={col.id}>
                          {col.title}
                        </option>
                      )
                    })}
                  </select>
                </label>
              </div>

              <div className='two-fields'>
                <label>
                  Due date
                  <input
                    type='date'
                    value={modalState.card.dueDate || ''}
                    onChange={(e) =>
                      setModalState((prev) => ({
                        ...prev,
                        card: { ...prev.card, dueDate: e.target.value },
                      }))
                    }
                  />
                </label>

                <label>
                  Assignee
                  <select
                    value={modalState.card.assignee}
                    onChange={(e) =>
                      setModalState((prev) => ({
                        ...prev,
                        card: { ...prev.card, assignee: e.target.value },
                      }))
                    }
                  >
                    {ASSIGNEES.map((person) => {
                      return (
                        <option key={person} value={person}>
                          Member {person}
                        </option>
                      )
                    })}
                  </select>
                </label>
              </div>

              <div className='modal-actions'>
                {modalState.mode === 'edit' && (
                  <button
                    type='button'
                    className='delete-btn'
                    onClick={() => {
                      deleteCard(modalState.columnId, modalState.card.id)
                      setModalState(null)
                    }}
                  >
                    <Trash2 size={14} />
                    <span>Delete task</span>
                  </button>
                )}
                <span />
                <button
                  type='button'
                  className='secondary-btn'
                  onClick={() => setModalState(null)}
                >
                  Cancel
                </button>
                <button type='submit' className='primary-btn small'>
                  {modalState.mode === 'create' ? 'Create Task' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activityOpen && (
        <div className='drawer-backdrop' onClick={() => setActivityOpen(false)}>
          <aside className='activity-drawer' onClick={(e) => e.stopPropagation()}>
            <div className='drawer-head'>
              <div>
                <span className='eyebrow'>ACTIVITY</span>
                <h2>Recent Changes</h2>
              </div>
              <button
                type='button'
                className='icon-btn'
                onClick={() => setActivityOpen(false)}
                aria-label='Close activity feed'
              >
                <X size={18} />
              </button>
            </div>

            {activity.map((item) => {
              return (
                <div key={item.id} className='activity-item'>
                  <span className='activity-dot' />
                  <div>
                    <p>{item.text}</p>
                    <small>{item.time}</small>
                  </div>
                </div>
              )
            })}
          </aside>
        </div>
      )}

      {toast && <div className='toast-message'>{toast}</div>}
    </div>
  )
}

export default BoardPage
