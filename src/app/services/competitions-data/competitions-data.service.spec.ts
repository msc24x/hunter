import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { CompetitionsDataService } from './competitions-data.service';

describe('CompetitionsDataService', () => {
  let service: CompetitionsDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
    });
    service = TestBed.inject(CompetitionsDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
