import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { createEmptyBoard, makeId, starterColumns } from '../data'

const WORKSPACES_KEY = 'tasknest-workspaces'
const LEGACY_SPACES_KEY = 'tasknest-spaces'
const LEGACY_COLUMNS_KEY = 'tasknest-columns'
const ACTIVITY_KEY = 'tasknest-activity'

const BoardContext = createContext(null)

function loadStored(key, fallback) {
  try {
    let raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function loadInitialWorkspaces() {
  let saved = loadStored(WORKSPACES_KEY, null)
  if (saved && Array.isArray(saved.spaces) && saved.spaces.length > 0) {
    return saved
  }

  let prevSpaces = loadStored(LEGACY_SPACES_KEY, null)
  let legacyCols = loadStored(LEGACY_COLUMNS_KEY, null)
  let mainCols =
    prevSpaces?.boards?.['file-main'] ||
    (Array.isArray(legacyCols) && legacyCols.length > 0 ? legacyCols : starterColumns)

  return {
    spaces: [{ id: 'space-main', name: 'Main Workspace' }],
    activeSpaceId: 'space-main',
    boards: { 'space-main': mainCols },
  }
}

function formatNow() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const BoardProvider = ({ children }) => {
  const [state, setState] = useState(loadInitialWorkspaces)
  const [activity, setActivity] = useState(() =>
    loadStored(ACTIVITY_KEY, [
      { id: 'act-1', text: 'Initialized Project Hub board', time: 'Just now' },
    ])
  )
  const [toast, setToast] = useState('')

  useEffect(() => {
    localStorage.setItem(WORKSPACES_KEY, JSON.stringify(state))
  }, [state])

  useEffect(() => {
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activity))
  }, [activity])

  useEffect(() => {
    if (!toast) return undefined
    let timer = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  function showToast(message) {
    setToast(message)
  }

  function logActivity(text) {
    setActivity((prev) => [{ id: makeId(), text, time: formatNow() }, ...prev].slice(0, 40))
  }

  let { spaces, activeSpaceId, boards } = state

  let activeSpace = useMemo(
    () => spaces.find((s) => s.id === activeSpaceId) || spaces[0] || null,
    [spaces, activeSpaceId]
  )

  let currentSpaceId = activeSpace?.id || activeSpaceId
  let columns = boards[currentSpaceId] || []

  function commitColumns(updater, activityText) {
    setState((prev) => {
      let targetId = prev.activeSpaceId
      let currentCols = prev.boards[targetId] || []
      let nextCols = typeof updater === 'function' ? updater(currentCols) : updater
      return {
        ...prev,
        boards: {
          ...prev.boards,
          [targetId]: nextCols,
        },
      }
    })
    if (activityText) {
      logActivity(activityText)
    }
  }

  function selectSpace(spaceId) {
    setState((prev) => {
      let nextBoards = prev.boards[spaceId]
        ? prev.boards
        : { ...prev.boards, [spaceId]: createEmptyBoard() }
      return { ...prev, activeSpaceId: spaceId, boards: nextBoards }
    })
  }

  function addSpace(name) {
    let clean = name.trim()
    if (!clean) return null
    let spaceId = `space-${makeId()}`
    setState((prev) => ({
      ...prev,
      spaces: [...prev.spaces, { id: spaceId, name: clean }],
      activeSpaceId: spaceId,
      boards: { ...prev.boards, [spaceId]: createEmptyBoard() },
    }))
    logActivity(`Created workspace "${clean}"`)
    showToast(`Workspace "${clean}" added`)
    return spaceId
  }

  function deleteSpace(spaceId) {
    if (spaces.length <= 1) {
      showToast('Keep at least one workspace')
      return
    }
    let target = spaces.find((s) => s.id === spaceId)
    setState((prev) => {
      let remaining = prev.spaces.filter((s) => s.id !== spaceId)
      let nextBoards = { ...prev.boards }
      delete nextBoards[spaceId]
      let nextActive =
        prev.activeSpaceId === spaceId ? remaining[0]?.id || prev.activeSpaceId : prev.activeSpaceId
      return {
        ...prev,
        spaces: remaining,
        activeSpaceId: nextActive,
        boards: nextBoards,
      }
    })
    if (target) {
      logActivity(`Deleted workspace "${target.name}"`)
    }
    showToast('Workspace removed')
  }

  function addCard(columnId, cardInput) {
    let card = {
      id: makeId(),
      title: cardInput.title.trim(),
      description: cardInput.description?.trim() || '',
      label: cardInput.label || 'Other',
      dueDate: cardInput.dueDate || '',
      assignee: cardInput.assignee || 'A',
      checklist: cardInput.checklist || [],
      comments: cardInput.comments || [],
    }
    commitColumns(
      (prev) =>
        prev.map((col) =>
          col.id === columnId ? { ...col, cards: [...col.cards, card] } : col
        ),
      `Added task "${card.title}"`
    )
    showToast('Task added')
  }

  function updateCard(fromColId, toColId, updatedCard) {
    commitColumns((prev) => {
      if (fromColId === toColId) {
        return prev.map((col) =>
          col.id === fromColId
            ? {
                ...col,
                cards: col.cards.map((c) => (c.id === updatedCard.id ? updatedCard : c)),
              }
            : col
        )
      } else {
        return prev.map((col) => {
          if (col.id === fromColId) {
            return { ...col, cards: col.cards.filter((c) => c.id !== updatedCard.id) }
          }
          if (col.id === toColId) {
            return { ...col, cards: [...col.cards, updatedCard] }
          }
          return col
        })
      }
    }, `Updated "${updatedCard.title}"`)
    showToast('Task saved')
  }

  function deleteCard(columnId, cardId) {
    let targetCol = columns.find((c) => c.id === columnId)
    let targetCard = targetCol?.cards.find((c) => c.id === cardId)
    commitColumns(
      (prev) =>
        prev.map((col) =>
          col.id === columnId
            ? { ...col, cards: col.cards.filter((c) => c.id !== cardId) }
            : col
        ),
      targetCard ? `Deleted task "${targetCard.title}"` : 'Deleted task'
    )
    showToast('Task deleted')
  }

  function moveCard(cardId, fromColId, toColId, targetIndex = null) {
    if (!cardId || !fromColId || !toColId) return
    let movedTitle = ''
    let destTitle = ''

    commitColumns((prev) => {
      let sourceCol = prev.find((c) => c.id === fromColId)
      let destCol = prev.find((c) => c.id === toColId)
      let card = sourceCol?.cards.find((c) => c.id === cardId)
      if (!sourceCol || !destCol || !card) return prev

      movedTitle = card.title
      destTitle = destCol.title

      if (fromColId === toColId) {
        let filtered = sourceCol.cards.filter((c) => c.id !== cardId)
        let insertAt =
          targetIndex === null
            ? filtered.length
            : Math.max(0, Math.min(targetIndex, filtered.length))
        filtered.splice(insertAt, 0, card)
        return prev.map((col) => (col.id === fromColId ? { ...col, cards: filtered } : col))
      } else {
        return prev.map((col) => {
          if (col.id === fromColId) {
            return { ...col, cards: col.cards.filter((c) => c.id !== cardId) }
          }
          if (col.id === toColId) {
            let nextCards = [...col.cards]
            let insertAt =
              targetIndex === null
                ? nextCards.length
                : Math.max(0, Math.min(targetIndex, nextCards.length))
            nextCards.splice(insertAt, 0, card)
            return { ...col, cards: nextCards }
          }
          return col
        })
      }
    }, null)

    if (movedTitle && fromColId !== toColId) {
      logActivity(`Moved "${movedTitle}" to ${destTitle}`)
    }
  }

  function addColumn(title, color = '#756bdf') {
    let clean = title.trim()
    if (!clean) return
    commitColumns(
      (prev) => [...prev, { id: makeId(), title: clean, color, limit: 6, cards: [] }],
      `Created column "${clean}"`
    )
    showToast(`Column "${clean}" added`)
  }

  function renameColumn(columnId, title) {
    let clean = title.trim()
    if (!clean) return
    commitColumns(
      (prev) => prev.map((col) => (col.id === columnId ? { ...col, title: clean } : col)),
      `Renamed column to "${clean}"`
    )
  }

  function deleteColumn(columnId) {
    let col = columns.find((c) => c.id === columnId)
    commitColumns(
      (prev) => prev.filter((c) => c.id !== columnId),
      col ? `Deleted column "${col.title}"` : 'Deleted column'
    )
    showToast('Column removed')
  }

  return (
    <BoardContext.Provider
      value={{
        spaces,
        boards,
        activeSpaceId: currentSpaceId,
        activeSpace,
        columns,
        activity,
        toast,
        showToast,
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
      }}
    >
      {children}
    </BoardContext.Provider>
  )
}

function useBoard() {
  let ctx = useContext(BoardContext)
  if (!ctx) throw new Error('useBoard must be used inside BoardProvider')
  return ctx
}

export { BoardProvider, useBoard }
