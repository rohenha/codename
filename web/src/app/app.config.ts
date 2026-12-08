import { ApplicationConfig, importProvidersFrom, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { routes } from './app.routes';
import { provideZard } from '@/shared/core/provider/providezard';
import { AuthService } from '@/core/services/auth-service';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from '@/core/interceptors/auth-interceptor';
import { NgIconsModule } from '@ng-icons/core';
import { lucideUser, lucideUserStar } from '@ng-icons/lucide';
import { errorInterceptor } from '@/core/interceptors/error-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideAppInitializer(async () => firstValueFrom(inject(AuthService).loadCurrentUser())),
    provideHttpClient(withInterceptors([authInterceptor,errorInterceptor])),
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideZard(),
    importProvidersFrom(NgIconsModule.withIcons({ lucideUserStar, lucideUser }))
  ]
};
