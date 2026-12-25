import { EditorView, keymap, lineNumbers, highlightActiveLine, drawSelection, Decoration } from '@codemirror/view';
import { EditorState, StateField, StateEffect } from '@codemirror/state';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { HighlightStyle, syntaxHighlighting, StreamLanguage, indentUnit, bracketMatching, indentOnInput } from '@codemirror/language';
import { java } from '@codemirror/lang-java';
import { csharp } from '@codemirror/legacy-modes/mode/clike';
import { tags as t } from '@lezer/highlight';

const cores = HighlightStyle.define([
  { tag: [t.keyword, t.modifier, t.controlKeyword, t.bool, t.null, t.self], color: 'var(--k)' },
  { tag: [t.string, t.character], color: 'var(--s)' }, { tag: t.number, color: 'var(--n)' }, { tag: t.comment, color: 'var(--c)' },
  { tag: [t.typeName, t.className, t.standard(t.typeName)], color: 'var(--t)' },
]);
const tema = EditorView.theme({
  '&': { color: 'var(--ink)', backgroundColor: 'transparent' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--mono)', lineHeight: '1.75' },
  '.cm-content': { padding: '14px 0', caretColor: 'var(--ink)' }, '.cm-line': { padding: '0 16px 0 8px' },
  '.cm-gutters': { backgroundColor: 'transparent', color: 'var(--num)', border: '0' }, '.cm-lineNumbers .cm-gutterElement': { padding: '0 8px 0 14px' },
  '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'var(--leve)' }, '.cm-cursor': { borderLeftColor: 'var(--ink)' },
  '.cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground': { backgroundColor: 'var(--selecao)' },
  '&.cm-focused .cm-matchingBracket': { backgroundColor: 'var(--s3)', outline: '0' },
  '.linha-erro': { backgroundColor: '#f1485038', boxShadow: 'inset 3px 0 #ff6b70' },
}, { dark: true });

const marca = StateEffect.define();
const erros = StateField.define({
  create: () => Decoration.none,
  update(v, tr) {
    for (const e of tr.effects) if (e.is(marca)) return e.value ? Decoration.set([Decoration.line({ class: 'linha-erro' }).range(tr.state.doc.line(Math.min(e.value, tr.state.doc.lines)).from)]) : Decoration.none;
    return tr.docChanged ? Decoration.none : v;
  },
  provide: f => EditorView.decorations.from(f),
});

// Cria um editor dentro de `pai`. O próprio elemento ganha .editor, com pega, poe e erro.
export function criaEditor(pai, { codigo, lang, rotulo, aoMudar, aoRodar }) {
  const v = new EditorView({
    parent: pai,
    state: EditorState.create({
      doc: codigo,
      extensions: [
        lineNumbers(), history(), drawSelection(), indentOnInput(), bracketMatching(), highlightActiveLine(), indentUnit.of('    '), EditorState.tabSize.of(4),
        lang === 'java' ? java() : StreamLanguage.define(csharp), syntaxHighlighting(cores), tema, erros,
        EditorView.contentAttributes.of({ 'aria-label': rotulo, spellcheck: 'false', autocapitalize: 'off', autocorrect: 'off' }),
        keymap.of([{ key: 'Mod-Enter', run: () => { aoRodar?.(); return true; } }, indentWithTab, ...defaultKeymap, ...historyKeymap]),
        EditorView.updateListener.of(u => { if (u.docChanged) aoMudar?.(u.state.doc.toString()); }),
      ],
    }),
  });
  return (pai.editor = {
    pega: () => v.state.doc.toString(),
    poe: s => v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: s } }),
    erro: n => v.dispatch({ effects: marca.of(n || 0) }),
  });
}
