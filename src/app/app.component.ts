import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent {
  email = '';
  submitted = false;
  error = false;

  // Repeated once so the marquee can loop seamlessly.
  marqueeItems = [
    'NEW PORTFOLIO DROPPING SOON',
    'STAY TUNED',
    'SILVA RISHOCK',
  ];

  year = new Date().getFullYear();

  notify(): void {
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim());
    if (!valid) {
      this.error = true;
      this.submitted = false;
      return;
    }
    this.error = false;
    this.submitted = true;
  }

  reset(): void {
    this.submitted = false;
    this.error = false;
    this.email = '';
  }
}
