import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SummaryAnalytics } from './summary-analytics';

describe('SummaryAnalytics', () => {
  let component: SummaryAnalytics;
  let fixture: ComponentFixture<SummaryAnalytics>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SummaryAnalytics]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SummaryAnalytics);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
