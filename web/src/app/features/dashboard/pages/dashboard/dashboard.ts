import { AuthService } from '@/core/services/auth-service';
import { Component, inject } from '@angular/core';
import { PartiesList } from '@/features/profile/components/parties-list/parties-list';

@Component({
  selector: 'app-dashboard',
  imports: [PartiesList],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  authService = inject(AuthService)
}
