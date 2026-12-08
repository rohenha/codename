import { Component, computed, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { ZardSonnerComponent } from '@/shared/components/sonner/sonner.component';
import { Header } from '@/layout/components/header/header';
import { Footer } from '@/layout/components/footer/footer';
import { ZardSpinnerComponent } from './shared/components/spinner';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ZardSonnerComponent, Header, Footer, ZardSpinnerComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private router = inject(Router);
  isNavigating = computed(() => !!this.router.currentNavigation());
}
