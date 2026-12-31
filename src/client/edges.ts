/** A row that goes on past the edge of the screen fades out there. Says on which side there is more, and gives back a way to look again. */
export function edges(row: HTMLElement) {
  const look = () => { row.dataset.edge = [row.scrollLeft > 8 && 'before', row.scrollLeft + row.clientWidth < row.scrollWidth - 8 && 'after'].filter(Boolean).join(' '); };
  row.addEventListener('scroll', look, { passive: true });
  addEventListener('resize', look);
  look();
  return look;
}
