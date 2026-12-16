import api from "../config/api";

class InvoiceService {
  async getAllInvoices({ phoneNumber, status, userId }: any) {
    const res = await api.get("/invoices", {
      params: {
        phoneNumber,
        status,
        userId,
      },
    });
    return res.data;
  }

  async getOneInvoice(id: any) {
    const res = await api.get(`/invoices/${id}`);
    return res.data;
  }

  async deleteInvoice(id: any) {
    const res = await api.delete(`/invoices/${id}`);
    return res.data;
  }

  async updateInvoice({ id, status }: any) {
    const res = await api.put(`/invoices/${id}`, { status });
    return res.data;
  }

  async createInvoice(data: any) {
    const res = await api.post(`/invoices/`, data);
    return res.data;
  }
}

// Correct export syntax
export const invoiceService = new InvoiceService();
