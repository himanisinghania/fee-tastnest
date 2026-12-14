// Small pure helpers make board calculations easier to test and reuse.
export function calculateProgress(columns) {
  const total = columns.reduce((sum, column) => sum + column.cards.length, 0);
  const completed = columns.find(column => column.title.toLowerCase() === 'done')?.cards.length || 0;
  return total === 0 ? 0 : Math.round((completed / total) * 100);
}

export function filterCards(cards, searchText, label) {
  const search = searchText.toLowerCase();
  return cards.filter(card =>
    (card.title.toLowerCase().includes(search) || (card.description || '').toLowerCase().includes(search)) &&
    (label === 'All labels' || card.label === label)
  );
}
