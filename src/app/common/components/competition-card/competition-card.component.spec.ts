import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import {
    IsLiveStatusPipe,
    PluralizePipe,
    PrettyDate,
    PrettyDuration,
    TimeAgo,
} from 'src/app/common/pipes/userInfoPipe';

import { CompetitionCardComponent } from './competition-card.component';

describe('CompetitionCardComponent', () => {
  let component: CompetitionCardComponent;
  let fixture: ComponentFixture<CompetitionCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ CompetitionCardComponent, IsLiveStatusPipe, PluralizePipe, PrettyDate, PrettyDuration, TimeAgo ],
      imports: [HttpClientTestingModule, RouterTestingModule],
      schemas: [NO_ERRORS_SCHEMA]
    });
    fixture = TestBed.createComponent(CompetitionCardComponent);
    component = fixture.componentInstance;
    component.com = {
      id: 1,
      host_user_id: 1,
      title: 'Contest',
      hidden_scoreboard: false,
      randomize_questions: false,
      visibility: 'PUBLIC',
      description: '',
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
      scheduled_at: null,
      scheduled_end_at: null,
      time_limit: null,
      rating: 0,
      practice: false,
      _count: { questions: 0 },
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
