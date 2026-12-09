import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { provideRouter } from '@angular/router';
// import { By } from '@angular/platform-browser';
// import { ZardButtonComponent } from '@/shared/components/button';

describe('App', () => {
    let fixture: ComponentFixture<App>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(App);
  });

  it('should create the app', () => {
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render app', async () => {
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement
    expect(el.querySelector('header')).toBeTruthy()
    expect(el.querySelector('footer')).toBeTruthy()
    // const compiled = fixture.nativeElement as HTMLElement;
    // expect(compiled.querySelector('h1')?.textContent).toContain('Codename');
  });

  // it('should render a Zard button linking to API health', async () => {
  //   const fixture = TestBed.createComponent(App);
  //   await fixture.whenStable();
  //   const button = fixture.debugElement.query(By.directive(ZardButtonComponent));
  //   expect(button).toBeTruthy();
  //   expect(button.nativeElement.getAttribute('href')).toBe('/api/health');
  //   expect(button.nativeElement.textContent).toContain('Check API health');
  // });
});
