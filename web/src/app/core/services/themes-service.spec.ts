import { TestBed } from '@angular/core/testing';

import { ThemesService } from './themes-service';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ThemeOption } from '@/core/models/themes.model';
import { environment } from '@env/environment';

describe('ThemesService', () => {
  let service: ThemesService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(ThemesService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    // Vérifie qu'aucune requête HTTP n'est restée en attente
    httpTesting.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get options array', () => {
    const themesMock = {
      data: [
        { label: 'Sport', id: 'sport' },
        { label: 'Histoire', id: 'history' },
      ]
    };
    service.getOptions().subscribe((themes: ThemeOption[]) => {
      expect(themes).not.toBe(null);
      expect(JSON.stringify(themes)).toEqual(JSON.stringify(themesMock.data));
    });

    const req = httpTesting.expectOne(`${environment.apiUrl}themes/options`);
    expect(req.request.method).toBe('GET');
    req.flush(themesMock);
  });
});
