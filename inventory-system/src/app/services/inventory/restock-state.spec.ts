import { TestBed } from '@angular/core/testing';

import { RestockState } from './restock-state';

describe('RestockState', () => {
  let service: RestockState;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RestockState);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
