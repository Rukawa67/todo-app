import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from './App.tsx'

function setup() {
  const user = userEvent.setup()
  const view = render(<App />)
  const input = screen.getByRole('textbox', { name: 'New task' })
  const addTasks = async (...tasks: string[]) => {
    for (const task of tasks) await user.type(input, `${task}{Enter}`)
  }
  return { ...view, user, input, addTasks }
}

const taskItems = () => screen.queryAllByRole('listitem')
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const checkbox = (name: string) => screen.getByRole('checkbox', { name })
const progress = () => screen.getByRole('progressbar')

describe('App', () => {
  it('starts empty', () => {
    setup()

    expect(screen.getByText('No tasks yet')).toBeInTheDocument()
    expect(screen.getByText('0 items left')).toBeInTheDocument()
    expect(progress()).toHaveAttribute('aria-valuenow', '0')
    expect(button('Add')).toBeDisabled()
    expect(button('Clear completed')).toBeDisabled()
  })

  it('adds a trimmed task with the Add button and clears the input', async () => {
    const { user, input } = setup()

    await user.type(input, '  Buy milk  ')
    await user.click(button('Add'))

    expect(taskItems()).toHaveLength(1)
    expect(checkbox('Buy milk')).not.toBeChecked()
    expect(button('Delete "Buy milk"')).toBeInTheDocument()
    expect(input).toHaveValue('')
    expect(screen.getByText('1 item left')).toBeInTheDocument()
  })

  it('ignores a task that is only whitespace', async () => {
    const { addTasks } = setup()

    await addTasks('   ')

    expect(taskItems()).toHaveLength(0)
    expect(button('Add')).toBeDisabled()
  })

  it('toggles a task and updates the progress', async () => {
    const { user, addTasks } = setup()
    await addTasks('Buy milk', 'Walk the dog')

    await user.click(checkbox('Buy milk'))

    expect(checkbox('Buy milk')).toBeChecked()
    expect(progress()).toHaveAttribute('aria-valuenow', '50')
    expect(screen.getByText('1 of 2 completed')).toBeInTheDocument()
    expect(screen.getByText('1 item left')).toBeInTheDocument()

    await user.click(checkbox('Buy milk'))

    expect(checkbox('Buy milk')).not.toBeChecked()
    expect(progress()).toHaveAttribute('aria-valuenow', '0')
  })

  it('filters active and completed tasks', async () => {
    const { user, addTasks } = setup()
    await addTasks('Buy milk', 'Walk the dog')
    await user.click(checkbox('Buy milk'))

    await user.click(button(/^Active/))
    expect(taskItems()).toHaveLength(1)
    expect(checkbox('Walk the dog')).toBeInTheDocument()
    expect(button(/^Active/)).toHaveAttribute('aria-pressed', 'true')

    await user.click(button(/^Done/))
    expect(taskItems()).toHaveLength(1)
    expect(checkbox('Buy milk')).toBeInTheDocument()

    await user.click(button(/^All/))
    expect(taskItems()).toHaveLength(2)
  })

  it('shows a message for each empty filter', async () => {
    const { user } = setup()

    await user.click(button(/^Active/))
    expect(screen.getByText('All caught up')).toBeInTheDocument()

    await user.click(button(/^Done/))
    expect(screen.getByText('Nothing completed yet')).toBeInTheDocument()
  })

  it('deletes only the selected task', async () => {
    const { user, addTasks } = setup()
    await addTasks('Buy milk', 'Walk the dog')

    await user.click(button('Delete "Buy milk"'))

    expect(taskItems()).toHaveLength(1)
    expect(checkbox('Walk the dog')).toBeInTheDocument()
  })

  it('clears completed tasks and keeps the rest', async () => {
    const { user, addTasks } = setup()
    await addTasks('Buy milk', 'Walk the dog')
    await user.click(checkbox('Buy milk'))

    await user.click(button('Clear completed'))

    expect(taskItems()).toHaveLength(1)
    expect(checkbox('Walk the dog')).toBeInTheDocument()
    expect(button('Clear completed')).toBeDisabled()
  })

  it('restores saved tasks after a reload', async () => {
    const { user, addTasks, unmount } = setup()
    await addTasks('Buy milk')
    await user.click(checkbox('Buy milk'))
    unmount()

    setup()

    expect(checkbox('Buy milk')).toBeChecked()
  })

  it('starts empty when the saved data cannot be parsed', () => {
    localStorage.setItem('todos', 'not json')

    setup()

    expect(screen.getByText('No tasks yet')).toBeInTheDocument()
  })

  it('keeps working when storage is unavailable', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })
    const { addTasks } = setup()

    await addTasks('Buy milk')

    expect(setItem).toHaveBeenCalled()
    expect(checkbox('Buy milk')).toBeInTheDocument()
  })
})
