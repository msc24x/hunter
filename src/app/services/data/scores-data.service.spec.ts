import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { ScoresDataService } from './scores-data.service';

describe('ScoresDataService', () => {
  let service: ScoresDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
    });
    service = TestBed.inject(ScoresDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
