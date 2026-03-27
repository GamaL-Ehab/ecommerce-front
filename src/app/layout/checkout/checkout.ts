import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';
import { OrderService } from '../../core/services/order.service';

@Component({
  selector: 'app-checkout',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout {

  constructor(public _authService: AuthService, public _cartService: CartService, private _orderService: OrderService, private _toastService: ToastService, private router: Router) { }

  private fb = inject(FormBuilder);

  submitting = signal(false);

  form = this.fb.group({
    guestName: [''],
    guestPhone: [''],
    phone: ['', [Validators.required, Validators.pattern(/^01[0-9]{9}$/)]],
    shippingAddress: ['', [Validators.required, Validators.minLength(10)]],
  });

  ngOnInit() {
    if (!this._authService.isLoggedIn()) {
      this.form.get('guestName')?.setValidators([Validators.required, Validators.minLength(2)]);
      this.form.get('guestPhone')?.setValidators([Validators.required, Validators.pattern(/^01[0-9]{9}$/)]);
      this.form.updateValueAndValidity();
    } else {
      const user = this._authService.currentUser();
      if (user?.phone) this.form.patchValue({ phone: user.phone });
      if (user?.address) this.form.patchValue({ shippingAddress: user.address });
    }
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c && c.invalid && c.touched);
  }

  placeOrder() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitting.set(true);
    const v = this.form.value;
    const dto: any = { phone: v.phone!, shippingAddress: v.shippingAddress! };
    if (!this._authService.isLoggedIn()) {
      dto.sessionId = this._cartService.sessionId;
      dto.guestInfo = { name: v.guestName!, phone: v.guestPhone!, address: v.shippingAddress! };
    }
    this._orderService.createOrder(dto).subscribe({
      next: res => {
        this._toastService.show('Order placed successfully! 🎉', 'success');
        this.submitting.set(false);
        this.router.navigate(this._authService.isLoggedIn() ? ['/orders', res.data.order._id] : ['/']);
      },
      error: () => this.submitting.set(false),
    });
  }
}
