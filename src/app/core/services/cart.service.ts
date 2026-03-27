import { HttpClient } from '@angular/common/http';
import { computed, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Cart, AddToCartDto } from '../interfaces/cart';
import { ApiResponse } from '../interfaces/pagination';
import { v4 as uuidv4 } from 'uuid';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private apiUrl = `${environment.apiUrl}/cart`;

  constructor(private _httpClient: HttpClient) { }


  private _cart = signal<Cart>({ items: [], totalPrice: 0 });
  cart = this._cart.asReadonly();
  itemCount = computed(() => this._cart().items.reduce((s, i) => s + i.quantity, 0));

  get sessionId(): string {
    let id = localStorage.getItem('sessionId');
    if (!id) { id = uuidv4(); localStorage.setItem('sessionId', id); }
    return id;
  }

  private getHeaders() {
    const token = localStorage.getItem('token');
    const headers: Record<string, string> = { 'x-session-id': this.sessionId };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
  }

  loadCart() {
    return this._httpClient.get<ApiResponse<{ cart: Cart }>>(this.apiUrl, { headers: this.getHeaders() }).pipe(
      tap(res => this._cart.set(res.data.cart))
    );
  }

  addItem(dto: AddToCartDto) {
    return this._httpClient.post<ApiResponse<{ cart: Cart }>>(this.apiUrl, dto, {}).pipe(
      tap(res => this._cart.set(res.data.cart))
    );
  }

  updateItem(itemId: string, quantity: number) {
    return this._httpClient.patch<ApiResponse<{ cart: Cart }>>(`${this.apiUrl}/items/${itemId}`, { quantity }, { headers: this.getHeaders() }).pipe(
      tap(res => this._cart.set(res.data.cart))
    );
  }

  removeItem(itemId: string) {
    return this._httpClient.delete<ApiResponse<{ cart: Cart }>>(`${this.apiUrl}/items/${itemId}`, { headers: this.getHeaders() }).pipe(
      tap(res => this._cart.set(res.data.cart))
    );
  }

  clearCart() {
    return this._httpClient.delete<ApiResponse<any>>(this.apiUrl, { headers: this.getHeaders() }).pipe(
      tap(() => this._cart.set({ items: [], totalPrice: 0 }))
    );
  }

  mergeCart() {
    return this._httpClient.post<ApiResponse<{ cart: Cart }>>(`${this.apiUrl}/merge`, { sessionId: this.sessionId }).pipe(
      tap(res => { this._cart.set(res.data.cart); localStorage.removeItem('sessionId'); })
    );
  }
}
