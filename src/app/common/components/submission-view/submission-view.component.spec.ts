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

import { SubmissionViewComponent } from './submission-view.component';

describe('SubmissionViewComponent', () => {
  let component: SubmissionViewComponent;
  let fixture: ComponentFixture<SubmissionViewComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ SubmissionViewComponent, IsLiveStatusPipe, PluralizePipe, PrettyDate, PrettyDuration, TimeAgo ],
      imports: [HttpClientTestingModule, RouterTestingModule],
      schemas: [NO_ERRORS_SCHEMA]
    });
    fixture = TestBed.createComponent(SubmissionViewComponent);
    component = fixture.componentInstance;
    component.questionSelectedInfo = {
      id: 1,
      competition_id: 1,
      title: 'Question',
      type: 2,
      position: 1,
      statement: 'Statement',
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
      sample_cases: '',
      sample_sols: '',
      points: 1,
      neg_points: 0,
    };
    component.viewSubmissionResult = {
      id: 1,
      user_id: 1,
      user_name: 'Test User',
      user_avatar_url: '',
      user_rank: 1,
      result: 0,
      accepted: false,
      submission: 'answer',
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
