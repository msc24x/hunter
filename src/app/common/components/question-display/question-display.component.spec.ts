import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { QuestionDisplayComponent } from './question-display.component';

describe('QuestionDisplayComponent', () => {
  let component: QuestionDisplayComponent;
  let fixture: ComponentFixture<QuestionDisplayComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ QuestionDisplayComponent ],
      imports: [HttpClientTestingModule, RouterTestingModule],
      schemas: [NO_ERRORS_SCHEMA]
    });
    fixture = TestBed.createComponent(QuestionDisplayComponent);
    component = fixture.componentInstance;
    component.questionInfo = {
      id: 1,
      competition_id: 1,
      title: 'Question',
      type: 0,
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
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
