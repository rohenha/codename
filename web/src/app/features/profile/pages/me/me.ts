import { AuthService } from '@/core/services/auth-service';
import { Component, inject } from '@angular/core';
import { ZardButtonComponent } from '@/shared/components/button';
import { ProfileService } from '@/features/profile/profile-service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-me',
  imports: [ZardButtonComponent, RouterLink],
  templateUrl: './me.html',
  styleUrl: './me.css',
})
export class Me {
  authService = inject(AuthService)
  profileService = inject(ProfileService)
}
