import { Extension } from '@tiptap/core'

/**
 * Ctrl/Cmd+A selects the text instead of the whole document. ProseMirror's default selects the
 * block nodes too, so typing a new headline over the old one turned the heading into a paragraph.
 */
export const SelectAllText = Extension.create({
  name: 'selectAllText',

  addKeyboardShortcuts() {
    return {
      'Mod-a': ({ editor }) =>
        editor.commands.setTextSelection({ from: 0, to: editor.state.doc.content.size }),
    }
  },
})
