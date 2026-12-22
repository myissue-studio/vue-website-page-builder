// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { SelectAllText } from '../../utils/builder/tiptap-select-all-text'

function replaceAllText(content: string, text: string): string {
  const editor = new Editor({
    element: document.createElement('div'),
    content,
    extensions: [StarterKit.configure({ trailingNode: false }), SelectAllText],
  })
  const event = new KeyboardEvent('keydown', { key: 'a', ctrlKey: true })
  const handled = editor.view.someProp('handleKeyDown', (handle) => handle(editor.view, event))
  expect(handled).toBe(true)
  editor.view.dispatch(editor.state.tr.insertText(text))
  const html = editor.getHTML()
  editor.destroy()
  return html
}

describe('SelectAllText', () => {
  it('keeps the heading when all text is replaced', () => {
    expect(replaceAllText('<h2>Old headline</h2>', 'New headline')).toBe('<h2>New headline</h2>')
  })

  it('keeps paragraphs as paragraphs', () => {
    expect(replaceAllText('<p>Old</p><p>text</p>', 'New')).toBe('<p>New</p>')
  })
})
