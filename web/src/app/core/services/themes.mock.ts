import { vi } from 'vitest';
import { ThemesService } from '@/core/services/themes-service';

export function mockThemeService() {
  return {
    getOptions: vi.fn(),
  } as unknown as ThemesService;
}
