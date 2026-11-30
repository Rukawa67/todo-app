export type Language = 'en' | 'es' | 'pt'

export type Filter = 'all' | 'active' | 'done'

export interface Messages {
  title: string
  description: string
  newTaskLabel: string
  newTaskPlaceholder: string
  add: string
  filterLabel: string
  filters: Record<Filter, string>
  empty: Record<Filter, { title: string; hint: string }>
  progressLabel: string
  completed: (done: number, total: number) => string
  itemsLeft: (count: number) => string
  deleteTask: (text: string) => string
  clearCompleted: string
  savedNote: string
}

// Every language must provide every key, or the build fails.
const messages: Record<Language, Messages> = {
  en: {
    title: 'To-Do List',
    description: 'A simple, fast to-do list that saves your tasks in the browser.',
    newTaskLabel: 'New task',
    newTaskPlaceholder: 'Add a new task…',
    add: 'Add',
    filterLabel: 'Filter tasks',
    filters: { all: 'All', active: 'Active', done: 'Done' },
    empty: {
      all: { title: 'No tasks yet', hint: 'Add your first task above.' },
      active: { title: 'All caught up', hint: 'You have no active tasks.' },
      done: { title: 'Nothing completed yet', hint: 'Finished tasks will show up here.' },
    },
    progressLabel: 'Tasks completed',
    completed: (done, total) => `${done} of ${total} completed`,
    itemsLeft: (count) => `${count} ${count === 1 ? 'item' : 'items'} left`,
    deleteTask: (text) => `Delete "${text}"`,
    clearCompleted: 'Clear completed',
    savedNote: 'Your tasks are saved in this browser.',
  },
  es: {
    title: 'Lista de tareas',
    description: 'Una lista de tareas sencilla y rápida que guarda todo en tu navegador.',
    newTaskLabel: 'Nueva tarea',
    newTaskPlaceholder: 'Nueva tarea…',
    add: 'Agregar',
    filterLabel: 'Filtrar tareas',
    filters: { all: 'Todas', active: 'Pendientes', done: 'Hechas' },
    empty: {
      all: { title: 'Aún no hay tareas', hint: 'Agrega tu primera tarea arriba.' },
      active: { title: 'Todo al día', hint: 'No tienes tareas pendientes.' },
      done: {
        title: 'Nada completado todavía',
        hint: 'Las tareas completadas aparecerán aquí.',
      },
    },
    progressLabel: 'Tareas completadas',
    completed: (done, total) =>
      `${done} de ${total} ${total === 1 ? 'completada' : 'completadas'}`,
    itemsLeft: (count) =>
      `${count} ${count === 1 ? 'tarea pendiente' : 'tareas pendientes'}`,
    deleteTask: (text) => `Eliminar "${text}"`,
    clearCompleted: 'Borrar completadas',
    savedNote: 'Tus tareas se guardan en este navegador.',
  },
  pt: {
    title: 'Lista de tarefas',
    description: 'Uma lista de tarefas simples e rápida que salva tudo no seu navegador.',
    newTaskLabel: 'Nova tarefa',
    newTaskPlaceholder: 'Nova tarefa…',
    add: 'Adicionar',
    filterLabel: 'Filtrar tarefas',
    filters: { all: 'Todas', active: 'Pendentes', done: 'Feitas' },
    empty: {
      all: { title: 'Nenhuma tarefa ainda', hint: 'Adicione sua primeira tarefa acima.' },
      active: { title: 'Tudo em dia', hint: 'Você não tem tarefas pendentes.' },
      done: { title: 'Nada concluído ainda', hint: 'As tarefas concluídas aparecerão aqui.' },
    },
    progressLabel: 'Tarefas concluídas',
    completed: (done, total) =>
      `${done} de ${total} ${total === 1 ? 'concluída' : 'concluídas'}`,
    itemsLeft: (count) =>
      `${count} ${count === 1 ? 'tarefa pendente' : 'tarefas pendentes'}`,
    deleteTask: (text) => `Excluir "${text}"`,
    clearCompleted: 'Limpar concluídas',
    savedNote: 'Suas tarefas são salvas neste navegador.',
  },
}

function isSupported(language: string): language is Language {
  return Object.hasOwn(messages, language)
}

// Picks the first supported entry in the browser's preference list.
// `locale` keeps the region (e.g. es-MX) so dates are formatted to match.
function detectLocale(): { language: Language; locale: string } {
  for (const locale of navigator.languages) {
    const language = locale.split('-')[0].toLowerCase()
    if (isSupported(language)) return { language, locale }
  }
  return { language: 'en', locale: 'en-US' }
}

export const { language, locale } = detectLocale()

export const t = messages[language]
