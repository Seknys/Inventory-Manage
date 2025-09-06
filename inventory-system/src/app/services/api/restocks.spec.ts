import { TestBed } from '@angular/core/testing';

import { Restocks } from './restocks';

describe('Restocks', () => {
  let service: Restocks;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Restocks);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
