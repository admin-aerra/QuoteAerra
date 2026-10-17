import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

vi.mock('@/features/clients/hooks/use-clients', () => ({
  useClients: () => ({
    data: {
      data: [
        {
          id: 'c-1',
          name: 'Acme Corp',
          company: 'Acme',
          email: 'hi@acme.co',
          phone: '123',
          address: 'Street 1',
        },
      ],
      count: 1,
    },
    isLoading: false,
    isFetching: false,
  }),
}))

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => () => {},
}))

// jsdom lacks ResizeObserver (used by cmdk) and scrollIntoView
beforeEach(() => {
  if (typeof ResizeObserver === 'undefined') {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      }
    )
  }
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {}
  }
})

import { ClientCombobox } from './client-combobox'

describe('ClientCombobox selection', () => {
  it('fires onSelect with the client when a result is clicked', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<ClientCombobox selectedClient={null} onSelect={onSelect} />)

    await user.click(screen.getByText('Search for a client...'))
    const item = await screen.findByText('Acme Corp')
    await user.click(item)

    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect.mock.calls[0][0]).toMatchObject({
      id: 'c-1',
      name: 'Acme Corp',
    })
  })
})
