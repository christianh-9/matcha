// Joins text nodes with spaces so paragraphs & lists items dont run together.
export function textOf(element: Element | null): string {
  if (!element) {
    return ''
  }

  const walker = element.ownerDocument.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  const parts: string[] = []
  while (walker.nextNode()) {
    parts.push(walker.currentNode.textContent ?? '')
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim()
}
