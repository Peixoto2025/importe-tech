import { supabase } from './supabase-client';

export interface Supplier {
  id?: string;
  name: string;
  company: string;
  website?: string;
  country: string;
  city?: string;
  categories: string[];
  main_products: string[];
  personal_rating?: number;
  marketplace_rating?: number;
  is_verified: boolean;
  is_premium: boolean;
  is_favorite: boolean;
  company_description?: string;
  certifications: string[];
  years_experience?: number;
  employee_count?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SupplierContact {
  id?: string;
  supplier_id?: string;
  name: string;
  position?: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  is_primary: boolean;
}

export interface RFQ {
  id?: string;
  title: string;
  description?: string;
  status: 'draft' | 'sent' | 'responded' | 'closed';
  deadline?: string;
  total_suppliers?: number;
  responses_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface RFQItem {
  id?: string;
  rfq_id?: string;
  product_name: string;
  quantity: number;
  unit: string;
  specifications?: string;
  target_price?: number;
  currency: string;
}

class SuppliersAPI {
  private async getAuthHeaders() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Not authenticated');
    
    return {
      'Authorization': `Bearer ${session.access_token}`,
      'Content-Type': 'application/json'
    };
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const headers = await this.getAuthHeaders();
    const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace('/rest/v1', '') || '';
    
    const response = await fetch(`${baseUrl}/functions/v1/${endpoint}`, {
      ...options,
      headers: {
        ...headers,
        ...options.headers
      }
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || 'Request failed');
    }

    return response.json();
  }

  // Suppliers
  async getSuppliers(): Promise<Supplier[]> {
    const data = await this.makeRequest('suppliers-management/suppliers');
    return data.suppliers || [];
  }

  async createSupplier(supplier: Supplier, contacts: SupplierContact[] = []): Promise<Supplier> {
    const data = await this.makeRequest('suppliers-management/suppliers', {
      method: 'POST',
      body: JSON.stringify({ ...supplier, contacts })
    });
    return data.supplier;
  }

  async updateSupplier(id: string, supplier: Partial<Supplier>, contacts?: SupplierContact[]): Promise<Supplier> {
    const data = await this.makeRequest(`suppliers-management/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...supplier, contacts })
    });
    return data.supplier;
  }

  async deleteSupplier(id: string): Promise<void> {
    await this.makeRequest(`suppliers-management/${id}`, {
      method: 'DELETE'
    });
  }

  async toggleFavorite(id: string, is_favorite: boolean): Promise<Supplier> {
    return this.updateSupplier(id, { is_favorite });
  }

  async updateRating(id: string, personal_rating: number): Promise<Supplier> {
    return this.updateSupplier(id, { personal_rating });
  }

  // RFQs
  async getRFQs(): Promise<RFQ[]> {
    const data = await this.makeRequest('rfq-management/rfqs');
    return data.rfqs || [];
  }

  async createRFQ(rfq: RFQ, items: RFQItem[] = [], suppliers: string[] = []): Promise<RFQ> {
    const data = await this.makeRequest('rfq-management/rfqs', {
      method: 'POST',
      body: JSON.stringify({ ...rfq, items, suppliers })
    });
    return data.rfq;
  }

  async updateRFQ(id: string, rfq: Partial<RFQ>, items?: RFQItem[]): Promise<RFQ> {
    const data = await this.makeRequest(`rfq-management/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...rfq, items })
    });
    return data.rfq;
  }

  async deleteRFQ(id: string): Promise<void> {
    await this.makeRequest(`rfq-management/${id}`, {
      method: 'DELETE'
    });
  }
}

export const suppliersAPI = new SuppliersAPI();