import { Component } from '@angular/core';

@Component({
  selector: 'app-faq',
  imports: [],
  templateUrl: './faq.html',
  styleUrl: './faq.css',
})
export class Faq {
  openFaq: number | null = null;
  faqs = [
    { q: 'What is the payment method?', a: 'We only accept Cash on Delivery (COD). You pay when you receive your order at your doorstep.' },
    { q: 'Can I return or exchange items?', a: 'Yes! We offer easy returns within 14 days of delivery. Items must be unworn and in original condition.' },
    { q: 'How long does delivery take?', a: 'Standard delivery takes 3–7 business days depending on your location.' },
    { q: 'Can I track my order?', a: 'Yes! Sign in to your account to view real-time order status updates.' },
    { q: 'Do I need an account to shop?', a: 'No! You can add items to cart and checkout as a guest. However, creating an account lets you track orders.' },
    { q: 'What sizes do you offer?', a: 'We offer a wide range of sizes from XS to 3XL across all our product lines.' },
    { q: 'How do I cancel my order?', a: 'Orders can be cancelled as long as they are still in "Pending" status. Go to My Orders to cancel.' },
  ];
  toggleFaq(i: number) { this.openFaq = this.openFaq === i ? null : i; }
}
