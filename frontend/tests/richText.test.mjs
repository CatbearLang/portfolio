import test from 'node:test'
import assert from 'node:assert/strict'
import { parts } from '../src/richText.js'

const links = text => parts(text).filter(p => /^https?:/.test(p))

test('an address ends before the marks an answer puts around it', () => {
  for (const text of ['at `https://example.com/mcp` that', 'see "https://example.com/mcp"', '(https://example.com/mcp)', '<https://example.com/mcp>', "'https://example.com/mcp'", '*https://example.com/mcp*']) {
    assert.deepEqual(links(text), ['https://example.com/mcp'], text)
  }
})
