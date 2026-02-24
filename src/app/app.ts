import { Component, signal, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { OrderService } from './services/order.service';
import { Order } from './models/order.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, FormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private orderService = inject(OrderService);

  protected readonly orders = signal<Order[]>([]);
  protected readonly isSubmitting = signal(false);

  newOrder: Order = {
    productName: '',
    quantity: 1,
    totalPrice: 0,
    orderStatus: 'Placed'
  };

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.orderService.getOrders().subscribe({
      next: (data) => this.orders.set(data),
      error: (err) => console.error('Error loading orders', err)
    });
  }

  addOrder() {
    if (!this.newOrder.productName || this.newOrder.quantity <= 0) return;

    this.isSubmitting.set(true);
    this.orderService.createOrder(this.newOrder).subscribe({
      next: () => {
        this.loadOrders();
        this.resetForm();
        this.isSubmitting.set(false);
      },
      error: (err) => {
        console.error('Error adding order', err);
        this.isSubmitting.set(false);
      }
    });
  }

  deleteOrder(id?: number) {
    if (id === undefined) return;

    if (confirm('Are you sure you want to delete this order?')) {
      this.orderService.deleteOrder(id).subscribe({
        next: () => this.loadOrders(),
        error: (err) => console.error('Error deleting order', err)
      });
    }
  }

  private resetForm() {
    this.newOrder = {
      productName: '',
      quantity: 1,
      totalPrice: 0,
      orderStatus: 'Placed'
    };
  }
}
