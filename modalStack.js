// Open modals, oldest first: only the last one answers Escape, and the page scrolls again once all are closed.
const open = []

export function pushModal(id) {
  open.push(id)
  document.body.style.overflow = 'hidden'
}

export function dropModal(id) {
  const i = open.indexOf(id)
  if (i < 0) return
  open.splice(i, 1)
  if (!open.length) document.body.style.overflow = ''
}

export const isTopModal = (id) => open.at(-1) === id
