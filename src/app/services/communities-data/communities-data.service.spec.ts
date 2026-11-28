import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { CommunitiesDataService } from './communities-data.service';

describe('CommunitiesDataService', () => {
    let service: CommunitiesDataService;

    beforeEach(() => {
        TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
    });
        service = TestBed.inject(CommunitiesDataService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });
});
