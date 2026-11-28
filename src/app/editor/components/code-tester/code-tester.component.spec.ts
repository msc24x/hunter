import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatSnackBarModule } from '@angular/material/snack-bar';

import { CodeTesterComponent } from './code-tester.component';

describe('CodeTesterComponent', () => {
  let component: CodeTesterComponent;
  let fixture: ComponentFixture<CodeTesterComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ CodeTesterComponent ],
      imports: [HttpClientTestingModule, RouterTestingModule, MatSnackBarModule],
      schemas: [NO_ERRORS_SCHEMA]
    });
    fixture = TestBed.createComponent(CodeTesterComponent);
    component = fixture.componentInstance;
    component.competition_id = 1;
    component.question_id = 1;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
