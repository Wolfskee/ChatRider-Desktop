// Client service for API interactions

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

// Types based on backend API
export interface ClientTag {
  id: number;
  name: string;
}

export interface ClientData {
  id?: number;
  user_type: string;
  contact_number: string;
  client_name: string;
  email: string;
  address_street: string;
  address_city: string;
  address_province: string;
  address_country: string;
  website: string;
  transaction_count: number;
  notes: string;
  tags: ClientTag[];
  created_date?: string;
  updated_date?: string;
}

export interface ClientCreateRequest {
  user_type: string;
  contact_number: string;
  client_name: string;
  email: string;
  address_street: string;
  address_city: string;
  address_province: string;
  address_country: string;
  website: string;
  transaction_count?: number;
  notes?: string;
  tags: ClientTag[]; // Array of tag objects (id, name)
}

export interface ClientUpdateRequest extends Partial<ClientCreateRequest> {}

export interface TagCreateRequest {
  name: string;
}

// Frontend client data type (for UI)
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

class ClientService {
  private baseUrl = API_BASE_URL;

  // ============= HTTP Utilities =============
  
  private async fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      try {
        const errorData = await response.text();
        if (errorData) {
          errorMessage += ` - ${errorData}`;
        }
      } catch {
        // Ignore parsing errors
      }
      throw new Error(errorMessage);
    }

    // Check if response has content before parsing JSON
    const contentType = response.headers.get('content-type');
    const contentLength = response.headers.get('content-length');
    
    // If no content or content-length is 0, return empty object
    if (contentLength === '0' || !contentType?.includes('application/json')) {
      return {} as T;
    }

    // Check if response body is empty
    const text = await response.text();
    if (!text || text.trim() === '') {
      return {} as T;
    }

    return JSON.parse(text);
  }

  private async fetchWithoutResponse(url: string, options?: RequestInit): Promise<void> {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      await fetch(`${this.baseUrl}/api/clients/`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      return true;
    } catch {
      return false;
    }
  }

  // ============= Client API Methods =============

  async getAllClients(): Promise<ClientData[]> {
    try {
      return await this.fetchJSON<ClientData[]>(`${this.baseUrl}/api/clients/`);
    } catch (error) {
      console.error('Failed to fetch clients:', error);
      throw error;
    }
  }

  async getClientById(clientId: number): Promise<ClientData> {
    try {
      return await this.fetchJSON<ClientData>(`${this.baseUrl}/api/clients/${clientId}`);
    } catch (error) {
      console.error(`Failed to fetch client ${clientId}:`, error);
      throw error;
    }
  }

  async createClient(clientData: ClientCreateRequest): Promise<ClientData> {
    try {
      console.log('Creating client, sending data:', clientData);
      console.log('Tag IDs:', clientData.tags);
      return await this.fetchJSON<ClientData>(`${this.baseUrl}/api/clients/`, {
        method: 'POST',
        body: JSON.stringify(clientData),
      });
    } catch (error) {
      console.error('Failed to create client:', error);
      throw error;
    }
  }

  async updateClient(clientId: number, clientData: ClientUpdateRequest): Promise<string> {
    try {
      console.log('=== Client Update Details ===');
      console.log('Client ID:', clientId);
      console.log('Sending data:', clientData);
      console.log('Tag IDs:', clientData.tags);
      console.log('JSON string:', JSON.stringify(clientData, null, 2));
      console.log('========================');
      
      return await this.fetchJSON<string>(`${this.baseUrl}/api/clients/${clientId}`, {
        method: 'PUT',
        body: JSON.stringify(clientData),
      });
    } catch (error) {
      console.error(`Failed to update client ${clientId}:`, error);
      console.error('Error details:', error instanceof Error ? error.message : error);
      throw error;
    }
  }

  async deleteClient(clientId: number): Promise<void> {
    try {
      await this.fetchWithoutResponse(`${this.baseUrl}/api/clients/${clientId}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.error(`Failed to delete client ${clientId}:`, error);
      throw error;
    }
  }

  // ============= Tag API Methods =============

  async getAllTags(): Promise<ClientTag[]> {
    try {
      return await this.fetchJSON<ClientTag[]>(`${this.baseUrl}/api/tags/`);
    } catch (error) {
      console.error('Failed to fetch tags:', error);
      throw error;
    }
  }

  async createTag(tagData: TagCreateRequest): Promise<ClientTag> {
    try {
      return await this.fetchJSON<ClientTag>(`${this.baseUrl}/api/tags/`, {
        method: 'POST',
        body: JSON.stringify(tagData),
      });
    } catch (error) {
      console.error('Failed to create tag:', error);
      throw error;
    }
  }

  async deleteTag(tagId: number): Promise<void> {
    try {
      await this.fetchWithoutResponse(`${this.baseUrl}/api/tags/${tagId}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.error(`Failed to delete tag ${tagId}:`, error);
      throw error;
    }
  }

  // ============= Data Transformation Methods =============

  transformClientForFrontend(client: ClientData): FrontendClientData {
    return {
      id: client.id,
      name: client.client_name,
      email: client.email,
      phone: client.contact_number,
      userType: client.user_type as 'company' | 'person',
      street: client.address_street,
      city: client.address_city,
      province: client.address_province,
      zip: '', // Not in backend model
      country: client.address_country,
      website: client.website,
      tags: client.tags.map(tag => tag.name), // Convert tag objects to names
      tagIds: client.tags.map(tag => tag.id), // Store tag IDs
      lastContactDate: client.updated_date,
      creationDate: client.created_date,
      transactionCount: client.transaction_count,
      notes: client.notes,
    };
  }

  transformClientForBackend(frontendData: FrontendClientData, availableTags?: ClientTag[]): ClientCreateRequest {
    console.log('=== Transform Frontend Data to Backend Format ===');
    console.log('Frontend data:', frontendData);
    console.log('Tag IDs:', frontendData.tagIds);
    console.log('Available tags:', availableTags);
    
    // Convert tag IDs to tag object array
    const tagObjects: ClientTag[] = [];
    
    if (availableTags) {
      for (const tagId of frontendData.tagIds) {
        const tag = availableTags.find(t => t.id === tagId);
        if (tag) {
          tagObjects.push({ id: tag.id, name: tag.name });
        } else {
          console.warn(`Tag with ID ${tagId} not found`);
        }
      }
    } else {
      // If no available tags info, create simplified tag objects
      for (const tagId of frontendData.tagIds) {
        tagObjects.push({ id: tagId, name: `Tag ${tagId}` });
      }
    }
    
    const backendData = {
      user_type: frontendData.userType,
      contact_number: frontendData.phone,
      client_name: frontendData.name,
      email: frontendData.email,
      address_street: frontendData.street,
      address_city: frontendData.city,
      address_province: frontendData.province,
      address_country: frontendData.country,
      website: frontendData.website,
      transaction_count: frontendData.transactionCount || 0,
      notes: frontendData.notes || '',
      tags: tagObjects, // Array of tag objects
    };
    
    console.log('Backend data:', backendData);
    console.log('Tag objects:', tagObjects);
    console.log('============================');
    
    return backendData;
  }

  // ============= Validation Methods =============

  validateClientData(clientData: FrontendClientData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!clientData.name || clientData.name.trim() === '') {
      errors.push('Name is required');
    }

    if (!clientData.phone || clientData.phone.trim() === '') {
      errors.push('Phone number is required');
    }

    if (!clientData.userType || clientData.userType.trim() === '') {
      errors.push('User type is required');
    }

    if (clientData.email && !this.isValidEmail(clientData.email)) {
      errors.push('Invalid email format');
    }

    if (clientData.website && !this.isValidUrl(clientData.website)) {
      errors.push('Invalid website URL format');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  // ============= Utility Methods =============

  async checkDuplicatePhone(phone: string, excludeId?: number): Promise<boolean> {
    try {
      const clients = await this.getAllClients();
      return clients.some(client => 
        client.contact_number === phone && client.id !== excludeId
      );
    } catch (error) {
      console.error('Failed to check duplicate phone:', error);
      return false;
    }
  }

  async searchClients(query: string): Promise<ClientData[]> {
    try {
      const clients = await this.getAllClients();
      const lowercaseQuery = query.toLowerCase();
      
      return clients.filter(client => 
        client.client_name.toLowerCase().includes(lowercaseQuery) ||
        client.email.toLowerCase().includes(lowercaseQuery) ||
        client.contact_number.includes(query)
      );
    } catch (error) {
      console.error('Failed to search clients:', error);
      return [];
    }
  }

  async getClientsByTag(tagId: number): Promise<ClientData[]> {
    try {
      const clients = await this.getAllClients();
      return clients.filter(client => 
        client.tags.some(tag => tag.id === tagId)
      );
    } catch (error) {
      console.error('Failed to get clients by tag:', error);
      return [];
    }
  }
}

export const clientService = new ClientService();
export default clientService;
