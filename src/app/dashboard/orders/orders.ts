import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { Order } from '../../core/interfaces/order';
import { OrderService } from '../../core/services/order.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmModal } from '../../shared/confirm-modal/confirm-modal';
import { LoadingSpinner } from '../../shared/loading-spinner/loading-spinner';
import { OrderStatusBadge } from '../../shared/order-status-badge/order-status-badge';
import { Pagination } from '../../shared/pagination/pagination';

const ALL_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'rejected', 'cancelled_by_admin', 'cancelled_by_customer'];

@Component({
  selector: 'app-orders',
  imports: [CommonModule, FormsModule, OrderStatusBadge, LoadingSpinner, Pagination, ConfirmModal],
  templateUrl: './orders.html',
  styleUrl: './orders.css',
})
export class Orders {
  constructor(private _orderService: OrderService, private toast: ToastService) { }
  uploadsUrl = environment.uploadsUrl;

  orders = signal<Order[]>([]);
  loading = signal(true);
  currentPage = signal(1);
  totalPages = signal(1);
  totalResults = signal(0);
  filterStatus = '';
  startDate = '';
  endDate = '';
  detailModalOpen = signal(false);
  selectedOrder = signal<Order | null>(null);
  allStatuses = ALL_STATUSES;

  statusLabels: Record<string, string> = {
    pending: 'Pending', confirmed: 'Confirmed', shipped: 'Shipped',
    delivered: 'Delivered', rejected: 'Rejected',
    cancelled_by_admin: 'Cancelled (Admin)', cancelled_by_customer: 'Cancelled',
  };

  statusLabel(s: string) { return this.statusLabels[s] || s; }

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    const f: any = { page: this.currentPage(), limit: 10 };
    if (this.filterStatus) f.status = this.filterStatus;
    if (this.startDate) f.startDate = this.startDate;
    if (this.endDate) f.endDate = this.endDate;
    this._orderService.getAll(f).subscribe({
      next: res => {
        this.orders.set(res.data.orders);
        this.totalResults.set(res.totalResults);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onPageChange(p: number) { this.currentPage.set(p); this.load(); }
  clearFilters() { this.filterStatus = ''; this.startDate = ''; this.endDate = ''; this.load(); }

  onStatusChange(e: Event, order: Order) {
    const status = (e.target as HTMLSelectElement).value;
    if (status === order.status) return;
    this._orderService.updateStatus(order._id, status).subscribe({
      next: res => {
        this.toast.show(`Order status updated to "${this.statusLabel(status)}"`, 'success');
        const idx = this.orders().findIndex(o => o._id === order._id);
        if (idx > -1) {
          const updated = [...this.orders()];
          updated[idx] = res.data.order;
          this.orders.set(updated);
        }
      },
    });
  }

  viewOrder(order: Order) { this.selectedOrder.set(order); this.detailModalOpen.set(true); }

  getCustomerName(order: Order): string {
    if (order.customer && typeof order.customer === 'object') return (order.customer as any).name;
    if (order.guestInfo?.name) return order.guestInfo.name + ' (Guest)';
    return 'Guest';
  }
}
