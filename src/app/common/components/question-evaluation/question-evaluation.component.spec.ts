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

import { QuestionEvaluationComponent } from './question-evaluation.component';

describe('QuestionEvaluationComponent', () => {
  let component: QuestionEvaluationComponent;
  let fixture: ComponentFixture<QuestionEvaluationComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ QuestionEvaluationComponent, IsLiveStatusPipe, PluralizePipe, PrettyDate, PrettyDuration, TimeAgo ],
      imports: [HttpClientTestingModule, RouterTestingModule],
      schemas: [NO_ERRORS_SCHEMA]
    });
    fixture = TestBed.createComponent(QuestionEvaluationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
