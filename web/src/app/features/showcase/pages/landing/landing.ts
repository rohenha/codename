import { AuthService } from '@/core/services/auth-service';
import { ZardButtonComponent } from '@/shared/components/button';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router'

@Component({
  selector: 'app-landing',
  imports: [ZardButtonComponent, RouterLink],
  templateUrl: './landing.html',
  styleUrl: './landing.css',
})
export class Landing {
  authService = inject(AuthService)
}
