import { Component, input } from '@angular/core';

@Component({
  selector: 'app-login-badge',
  imports: [],
  templateUrl: './login-badge.html',
  styleUrl: './login-badge.css',
})
export class LoginBadge {
  active = input(false)
}
