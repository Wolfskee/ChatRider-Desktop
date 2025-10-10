import { create } from 'zustand';
import { clientService, type ClientTag } from '@/services/clientService';

// Frontend client data type
export interface FrontendClientData {
  id?: number;
  name: string;
  email: string;
  phone: string;
  userType: 'company' | 'person';
  street: string;
  city: string;
  province: string;
  zip: string;
  country: string;
  website: string;
  tags: string[];
  tagIds: number[];
  lastContactDate?: string;
  creationDate?: string;
  transactionCount?: number;
  notes?: string;
  avatar?: string;
}

interface ClientStore {
  // State
  clients: FrontendClientData[];
  currentClient: FrontendClientData | null;
  availableTags: ClientTag[];
  loading: boolean;
  error: string | null;
  
  // Actions
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setCurrentClient: (client: FrontendClientData | null) => void;
  
  // Client CRUD operations
  loadClients: () => Promise<void>;
  loadClientById: (id: number) => Promise<void>;
  createClient: (clientData: FrontendClientData) => Promise<boolean>;
  updateClient: (id: number, clientData: FrontendClientData) => Promise<boolean>;
  deleteClient: (id: number) => Promise<boolean>;
  deleteClients: (ids: number[]) => Promise<boolean>;
  
  // Tag operations
  loadTags: () => Promise<void>;
  createTag: (name: string) => Promise<ClientTag | null>;
  deleteTag: (id: number) => Promise<boolean>;
  
  // Utility methods
  refreshClients: () => Promise<void>;
  clearError: () => void;
  resetStore: () => void;
}

export const useClientStore = create<ClientStore>((set, get) => ({
  // Initial state
  clients: [],
  currentClient: null,
  availableTags: [],
  loading: false,
  error: null,

  // Basic setters
  setLoading: (loading: boolean) => set({ loading }),
  setError: (error: string | null) => set({ error }),
  setCurrentClient: (client: FrontendClientData | null) => set({ currentClient: client }),

  // Load all clients
  loadClients: async () => {
    set({ loading: true, error: null });
    try {
      const backendClients = await clientService.getAllClients();
      const frontendClients = backendClients.map(client => 
        clientService.transformClientForFrontend(client)
      );
      set({ clients: frontendClients, loading: false });
    } catch (error) {
      console.error('Failed to load clients:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load clients',
        loading: false 
      });
    }
  },

  // Load single client by ID
  loadClientById: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const backendClient = await clientService.getClientById(id);
      const frontendClient = clientService.transformClientForFrontend(backendClient);
      set({ currentClient: frontendClient, loading: false });
    } catch (error) {
      console.error(`Failed to load client ${id}:`, error);
      set({ 
        error: error instanceof Error ? error.message : `Failed to load client ${id}`,
        loading: false 
      });
    }
  },

  // Create new client
  createClient: async (clientData: FrontendClientData) => {
    set({ loading: true, error: null });
    try {
      // Check for duplicate phone number
      const existingClients = await clientService.getAllClients();
      const hasDuplicatePhone = existingClients.some(c => 
        c.contact_number === clientData.phone
      );
      
      if (hasDuplicatePhone) {
        set({ 
          error: 'The user associated with this phone number already exists',
          loading: false 
        });
        return false;
      }

      const { availableTags } = get();
      const backendData = clientService.transformClientForBackend(clientData, availableTags);
      await clientService.createClient(backendData);
      
      // Refresh clients list
      await get().loadClients();
      set({ loading: false });
      return true;
    } catch (error) {
      console.error('Failed to create client:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to create client',
        loading: false 
      });
      return false;
    }
  },

  // Update existing client
  updateClient: async (id: number, clientData: FrontendClientData) => {
    set({ loading: true, error: null });
    try {
      const { availableTags } = get();
      const backendData = clientService.transformClientForBackend(clientData, availableTags);
      await clientService.updateClient(id, backendData);
      
      // Update current client if it's the same one
      const { currentClient } = get();
      if (currentClient?.id === id) {
        set({ currentClient: clientData });
      }
      
      // Refresh clients list
      await get().loadClients();
      set({ loading: false });
      return true;
    } catch (error) {
      console.error(`Failed to update client ${id}:`, error);
      set({ 
        error: error instanceof Error ? error.message : `Failed to update client ${id}`,
        loading: false 
      });
      return false;
    }
  },

  // Delete single client
  deleteClient: async (id: number) => {
    set({ loading: true, error: null });
    try {
      await clientService.deleteClient(id);
      
      // Remove from current client if it's the same one
      const { currentClient } = get();
      if (currentClient?.id === id) {
        set({ currentClient: null });
      }
      
      // Refresh clients list
      await get().loadClients();
      set({ loading: false });
      return true;
    } catch (error) {
      console.error(`Failed to delete client ${id}:`, error);
      set({ 
        error: error instanceof Error ? error.message : `Failed to delete client ${id}`,
        loading: false 
      });
      return false;
    }
  },

  // Delete multiple clients
  deleteClients: async (ids: number[]) => {
    set({ loading: true, error: null });
    try {
      // Delete clients in parallel
      await Promise.all(ids.map(id => clientService.deleteClient(id)));
      
      // Clear current client if it was deleted
      const { currentClient } = get();
      if (currentClient && ids.includes(currentClient.id!)) {
        set({ currentClient: null });
      }
      
      // Refresh clients list
      await get().loadClients();
      set({ loading: false });
      return true;
    } catch (error) {
      console.error('Failed to delete clients:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to delete clients',
        loading: false 
      });
      return false;
    }
  },

  // Load available tags
  loadTags: async () => {
    try {
      const tags = await clientService.getAllTags();
      set({ availableTags: tags });
    } catch (error) {
      console.error('Failed to load tags:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load tags'
      });
    }
  },

  // Create new tag
  createTag: async (name: string) => {
    try {
      const newTag = await clientService.createTag({ name });
      const { availableTags } = get();
      set({ availableTags: [...availableTags, newTag] });
      return newTag;
    } catch (error) {
      console.error('Failed to create tag:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to create tag'
      });
      return null;
    }
  },

  // Delete tag
  deleteTag: async (id: number) => {
    try {
      await clientService.deleteTag(id);
      const { availableTags } = get();
      set({ availableTags: availableTags.filter(tag => tag.id !== id) });
      return true;
    } catch (error) {
      console.error(`Failed to delete tag ${id}:`, error);
      set({ 
        error: error instanceof Error ? error.message : `Failed to delete tag ${id}`
      });
      return false;
    }
  },

  // Refresh clients list
  refreshClients: async () => {
    await get().loadClients();
  },

  // Clear error
  clearError: () => set({ error: null }),

  // Reset store
  resetStore: () => set({
    clients: [],
    currentClient: null,
    availableTags: [],
    loading: false,
    error: null,
  }),
}));
