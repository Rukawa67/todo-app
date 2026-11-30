import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

// The language is detected when the module loads, so each test imports it fresh.
async function loadWithLanguages(...languages: string[]) {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages)
  return import('./i18n.ts')
}

beforeEach(() => {
  vi.resetModules()
})

describe('language detection', () => {
  it.each([
    { languages: ['en-GB'], language: 'en', locale: 'en-GB' },
    { languages: ['es-MX'], language: 'es', locale: 'es-MX' },
    { languages: ['pt-PT'], language: 'pt', locale: 'pt-PT' },
    { languages: ['PT-br'], language: 'pt', locale: 'PT-br' },
    { languages: ['fr-FR', 'pt-BR', 'es'], language: 'pt', locale: 'pt-BR' },
    { languages: ['fr-FR', 'de'], language: 'en', locale: 'en-US' },
    { languages: [], language: 'en', locale: 'en-US' },
  ])('picks $language for $languages', async ({ languages, language, locale }) => {
    const i18n = await loadWithLanguages(...languages)

    expect(i18n.language).toBe(language)
    expect(i18n.locale).toBe(locale)
  })
})

describe('plural forms', () => {
  it.each([
    {
      language: 'en',
      left: ['0 items left', '1 item left', '2 items left'],
      completed: ['1 of 1 completed', '1 of 2 completed'],
    },
    {
      language: 'es',
      left: ['0 tareas pendientes', '1 tarea pendiente', '2 tareas pendientes'],
      completed: ['1 de 1 completada', '1 de 2 completadas'],
    },
    {
      language: 'pt',
      left: ['0 tarefas pendentes', '1 tarefa pendente', '2 tarefas pendentes'],
      completed: ['1 de 1 concluída', '1 de 2 concluídas'],
    },
  ])('counts correctly in $language', async ({ language, left, completed }) => {
    const { t } = await loadWithLanguages(language)

    expect([0, 1, 2].map((count) => t.itemsLeft(count))).toEqual(left)
    expect([t.completed(1, 1), t.completed(1, 2)]).toEqual(completed)
  })
})

describe('translated app', () => {
  it.each([
    { language: 'es-ES', title: 'Lista de tareas', input: 'Nueva tarea', add: 'Agregar' },
    { language: 'pt-BR', title: 'Lista de tarefas', input: 'Nova tarefa', add: 'Adicionar' },
  ])('renders in $language', async ({ language, title, input, add }) => {
    await loadWithLanguages(language)
    const { default: App } = await import('./App.tsx')

    render(<App />)

    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: input })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: add })).toBeInTheDocument()
  })
})
