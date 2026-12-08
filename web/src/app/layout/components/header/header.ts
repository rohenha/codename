import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ZardButtonComponent } from '@/shared/components/button';
import { AuthService } from '@/core/services/auth-service';
import { ZardAvatarComponent } from '@/shared/components/avatar';

@Component({
  selector: 'app-header',
  imports: [RouterLink, ZardButtonComponent, ZardAvatarComponent],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  authService = inject(AuthService)

  // logout() {
  //   this.authService.logout().subscribe({
  //     next: () => {
  //       this.sonner.success('Logout success')
  //       this.router.navigateByUrl('/')
  //     }
  //   })
  // }
}
