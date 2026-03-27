import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PageContentService } from '../../core/services/page-content.service';
import { ToastService } from '../../core/services/toast.service';
import { LoadingSpinner } from '../../shared/loading-spinner/loading-spinner';

@Component({
  selector: 'app-page-editor',
  imports: [CommonModule, FormsModule, LoadingSpinner],
  templateUrl: './page-editor.html',
  styleUrl: './page-editor.css',
})
export class PageEditor {
  constructor(private _pageContentService: PageContentService, private toast: ToastService) { }

  selectedPage = signal<string>('');
  loading = signal(false);
  saving = signal(false);
  content: Record<string, any> = {};

  pages = [
    { key: 'home', label: 'Home' },
    { key: 'about', label: 'About Us' },
    { key: 'contact', label: 'Contact' },
    { key: 'faq', label: 'FAQs' },
    { key: 'testimonials', label: 'Testimonials' },
  ];

  pageFields: Record<string, { key: string; label: string; type: string; placeholder: string }[]> = {
    home: [
      { key: 'heroTitle', label: 'Hero Title', type: 'text', placeholder: 'Style That Speaks Youth' },
      { key: 'heroSubtitle', label: 'Hero Subtitle', type: 'textarea', placeholder: 'Discover the latest youth fashion trends...' },
      { key: 'heroButtonText', label: 'Hero Button Text', type: 'text', placeholder: 'Shop Now' },
    ],
    about: [
      { key: 'heading', label: 'Page Heading', type: 'text', placeholder: 'About YouthClothes' },
      { key: 'subheading', label: 'Subheading', type: 'textarea', placeholder: 'Our story...' },
      { key: 'story', label: 'Our Story', type: 'textarea', placeholder: 'Founded with a passion for youth fashion...' },
      { key: 'customers', label: 'Happy Customers Stat', type: 'text', placeholder: '10,000+' },
      { key: 'products', label: 'Products Stat', type: 'text', placeholder: '500+' },
      { key: 'years', label: 'Years Stat', type: 'text', placeholder: '5+' },
    ],
    contact: [
      { key: 'heading', label: 'Page Heading', type: 'text', placeholder: 'Contact Us' },
      { key: 'email', label: 'Email Address', type: 'text', placeholder: 'info@youthclothes.com' },
      { key: 'phone', label: 'Phone', type: 'text', placeholder: '+20 100 000 0000' },
      { key: 'address', label: 'Address', type: 'text', placeholder: 'Cairo, Egypt' },
    ],
    faq: [
      { key: 'heading', label: 'Page Heading', type: 'text', placeholder: 'Frequently Asked Questions' },
      { key: 'subheading', label: 'Subheading', type: 'text', placeholder: 'Everything you need to know...' },
    ],
    testimonials: [
      { key: 'heading', label: 'Page Heading', type: 'text', placeholder: 'Customer Reviews' },
      { key: 'subheading', label: 'Subheading', type: 'text', placeholder: 'What our customers say...' },
    ],
  };

  currentFields = signal<any[]>([]);
  getPageLabel(key: string) { return this.pages.find(p => p.key === key)?.label || key; }

  selectPage(key: string) {
    this.selectedPage.set(key);
    this.currentFields.set(this.pageFields[key] || []);
    this.loading.set(true);
    this._pageContentService.getPage(key).subscribe({
      next: res => { this.content = { ...res.data.content.content }; this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  save() {
    this.saving.set(true);
    this._pageContentService.updatePage(this.selectedPage(), this.content).subscribe({
      next: () => { this.toast.show('Page content saved!', 'success'); this.saving.set(false); },
      error: () => this.saving.set(false),
    });
  }
}
