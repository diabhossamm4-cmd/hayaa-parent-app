import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import parentApi from '../../api/parent';

export interface InvoiceItem {
  id: string;
  description: string;
  item_type: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  // legacy camelCase aliases kept for UI compatibility
  unitPrice: number;
  total: number;
}

export interface Payment {
  id: string;
  invoiceId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentMethod?: 'card' | 'cash' | 'bank_transfer';
  paidAt?: string;
  createdAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  invoice_number: string;
  childId: string;
  childName: string;
  client_id: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  total_amount: string;
  discount_amount: string;
  paid_amount: string;
  currency: string;
  status: 'draft' | 'issued' | 'partially_paid' | 'paid' | 'overdue' | 'cancelled' | 'sent';
  dueDate: string;
  due_date: string;
  issuedAt: string;
  issued_at: string;
  payment?: Payment;
}

export interface PaymentsState {
  invoices: Invoice[];
  payments: Payment[];
  isLoading: boolean;
  isLoadingMore: boolean;
  currentPage: number;
  lastPage: number;
  error: string | null;
}

const initialState: PaymentsState = {
  invoices: [],
  payments: [],
  isLoading: false,
  isLoadingMore: false,
  currentPage: 1,
  lastPage: 1,
  error: null,
};

const toInvoice = (inv: any): Invoice => ({
  id: inv.id,
  invoice_number: inv.invoice_number,
  invoiceNumber: inv.invoice_number,
  client_id: inv.client_id,
  childId: inv.client_id,
  childName: inv.client_id ?? '',
  items: (inv.items ?? []).map((item: any): InvoiceItem => ({
    id: item.id,
    description: item.description,
    item_type: item.item_type,
    quantity: item.quantity,
    unit_price: item.unit_price,
    total_price: item.total_price,
    unitPrice: item.unit_price,
    total: item.total_price,
  })),
  subtotal: parseFloat(inv.total_amount ?? '0'),
  tax: 0,
  discount: parseFloat(inv.discount_amount ?? '0'),
  total: parseFloat(inv.total_amount ?? '0'),
  total_amount: inv.total_amount,
  discount_amount: inv.discount_amount,
  paid_amount: inv.paid_amount,
  currency: 'SAR',
  status: inv.status,
  dueDate: inv.due_date,
  due_date: inv.due_date,
  issuedAt: inv.issued_at,
  issued_at: inv.issued_at,
});

const fetchInvoicesApi = async (params?: { status?: string; page?: number }) => {
  const res: any = await parentApi.getInvoices(params);
  const raw: any[] = res?.data ?? res ?? [];
  const pagination = res?.meta?.pagination ?? res?.pagination ?? {};
  return {
    invoices: raw.map(toInvoice),
    currentPage: pagination.current_page ?? params?.page ?? 1,
    lastPage: pagination.last_page ?? 1,
  };
};

export const fetchInvoices = createAsyncThunk(
  'payments/fetchInvoices',
  async (status?: string, { rejectWithValue } = {} as any) => {
    try {
      return await fetchInvoicesApi({ status });
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch invoices');
    }
  },
);

export const fetchMoreInvoices = createAsyncThunk(
  'payments/fetchMoreInvoices',
  async (page: number, { rejectWithValue }) => {
    try {
      return await fetchInvoicesApi({ page });
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch more invoices');
    }
  },
);

export const fetchPayments = createAsyncThunk('payments/fetchPayments', async () => {
  return [] as Payment[];
});

export const makePayment = createAsyncThunk(
  'payments/makePayment',
  async (data: { invoiceId: string; clientId: string; currency?: string; gateway?: string }, { rejectWithValue }) => {
    try {
      const res = await parentApi.payInvoice({
        client_id: data.clientId,
        invoice_id: data.invoiceId,
        currency: data.currency ?? 'SAR',
        gateway: data.gateway ?? 'stripe',
      });
      return res;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Payment failed');
    }
  },
);

const paymentsSlice = createSlice({
  name: 'payments',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInvoices.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchInvoices.fulfilled, (state, action) => {
        state.isLoading = false;
        state.invoices = action.payload.invoices;
        state.currentPage = action.payload.currentPage;
        state.lastPage = action.payload.lastPage;
      })
      .addCase(fetchInvoices.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) || 'Failed to fetch invoices';
      })
      .addCase(fetchMoreInvoices.pending, (state) => {
        state.isLoadingMore = true;
        state.error = null;
      })
      .addCase(fetchMoreInvoices.fulfilled, (state, action) => {
        state.isLoadingMore = false;
        const existingIds = new Set(state.invoices.map((inv) => inv.id));
        const newItems = action.payload.invoices.filter((inv) => !existingIds.has(inv.id));
        state.invoices.push(...newItems);
        state.currentPage = action.payload.currentPage;
        state.lastPage = action.payload.lastPage;
      })
      .addCase(fetchMoreInvoices.rejected, (state, action) => {
        state.isLoadingMore = false;
        state.error = (action.payload as string) || 'Failed to fetch more invoices';
      })
      .addCase(fetchPayments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPayments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.payments = action.payload;
      })
      .addCase(fetchPayments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) || 'Failed to fetch payments';
      })
      .addCase(makePayment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(makePayment.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(makePayment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) || 'Payments not supported';
      });
  },
});

export const { clearError } = paymentsSlice.actions;
export default paymentsSlice.reducer;

export const selectInvoices = (state: { payments: PaymentsState }) => state.payments.invoices;
export const selectPayments = (state: { payments: PaymentsState }) => state.payments.payments;
export const selectPaymentsLoading = (state: { payments: PaymentsState }) => state.payments.isLoading;
export const selectPaymentsLoadingMore = (state: { payments: PaymentsState }) => state.payments.isLoadingMore;
export const selectPaymentsCurrentPage = (state: { payments: PaymentsState }) => state.payments.currentPage;
export const selectPaymentsLastPage = (state: { payments: PaymentsState }) => state.payments.lastPage;
export const selectPaymentsError = (state: { payments: PaymentsState }) => state.payments.error;
export const selectPendingInvoices = (state: { payments: PaymentsState }) =>
  state.payments.invoices.filter((inv) => inv.status === 'sent' || inv.status === 'overdue');
