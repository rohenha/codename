import { AuthService } from '@/core/services/auth-service';
import { ZardButtonComponent } from '@/shared/components/button';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router'
import { PartiesList } from '@/features/profile/components/parties-list/parties-list';

@Component({
  selector: 'app-landing',
  imports: [ZardButtonComponent, RouterLink, PartiesList],
  templateUrl: './landing.html',
  styleUrl: './landing.css',
})
export class Landing {
  authService = inject(AuthService)
}
