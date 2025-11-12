import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiMode } from './ai-mode';

describe('AiMode', () => {
  let component: AiMode;
  let fixture: ComponentFixture<AiMode>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AiMode]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AiMode);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
