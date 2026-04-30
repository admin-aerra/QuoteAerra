import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Client } from '@/lib/types'

interface ClientsContextType {
  open: boolean
  setOpen: (open: boolean) => void
  currentClient: Client | null
  setCurrentClient: (client: Client | null) => void
  deleteOpen: boolean
  setDeleteOpen: (open: boolean) => void
}

const ClientsContext = createContext<ClientsContextType | null>(null)

export function ClientsProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [currentClient, setCurrentClient] = useState<Client | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)

  return (
    <ClientsContext.Provider
      value={{
        open,
        setOpen,
        currentClient,
        setCurrentClient,
        deleteOpen,
        setDeleteOpen,
      }}
    >
      {children}
    </ClientsContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useClientsContext() {
  const context = useContext(ClientsContext)
  if (!context) {
    throw new Error('useClientsContext must be used within a ClientsProvider')
  }
  return context
}
