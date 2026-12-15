export function calculateProgress(columns) {
  let total = columns.reduce((sum, column) => sum + column.cards.length, 0)
  let doneColumn = columns.find((column) => column.title.toLowerCase() === 'done')
  let completed = doneColumn ? doneColumn.cards.length : 0
  if (total === 0) {
    return 0
  } else {
    return Math.round((completed / total) * 100)
  }
}

export function filterCards(cards, searchText, label) {
  let search = searchText.toLowerCase()
  return cards.filter((card) => {
    let matchesTitle = card.title.toLowerCase().includes(search)
    let matchesDesc = (card.description || '').toLowerCase().includes(search)
    let matchesLabel = label === 'All labels' || card.label === label
    return (matchesTitle || matchesDesc) && matchesLabel
  })
}
