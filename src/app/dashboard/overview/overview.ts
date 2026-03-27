import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../core/services/order.service';
import { LoadingSpinner } from '../../shared/loading-spinner/loading-spinner';

@Component({
  selector: 'app-overview',
  imports: [CommonModule, RouterLink, LoadingSpinner],
  templateUrl: './overview.html',
  styleUrl: './overview.css',
})
export class Overview {

  constructor(private _orderService: OrderService) { }

  loading = signal(true);
  statCards = signal<any[]>([]);

  quickLinks = [
    { label: 'Add Product', path: '/dashboard/products', icon: '👕', iconBg: 'bg-blue-50', desc: 'Create a new product listing' },
    { label: 'Manage Orders', path: '/dashboard/orders', icon: '📦', iconBg: 'bg-yellow-50', desc: 'View & update order statuses' },
    { label: 'View Reports', path: '/dashboard/reports', icon: '📈', iconBg: 'bg-green-50', desc: 'Sales reports by date range' },
    { label: 'Edit Pages', path: '/dashboard/pages', icon: '✏️', iconBg: 'bg-purple-50', desc: 'Update website content' },
  ];

  ngOnInit() {
    this._orderService.getStats().subscribe({
      next: res => {
        const s = res.data as any;
        this.statCards.set([
          { label: 'Total Orders', value: s.totalOrders, icon: '📦', iconBg: 'bg-blue-50', change: null },
          { label: 'Pending Orders', value: s.pendingOrders, icon: '⏳', iconBg: 'bg-yellow-50', change: null },
          { label: 'Delivered', value: s.deliveredOrders, icon: '✅', iconBg: 'bg-green-50', change: null },
          { label: 'Total Revenue', value: 'EGP ' + (s.totalRevenue || 0).toLocaleString(), icon: '💰', iconBg: 'bg-emerald-50', change: null },
          { label: 'Out of Stock', value: s.outOfStock, icon: '⚠️', iconBg: 'bg-red-50', change: null },
          { label: 'Customers', value: s.totalUsers, icon: '👥', iconBg: 'bg-indigo-50', change: null },
        ]);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
