import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DatePipe } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import {
    IsLiveStatusPipe,
    PluralizePipe,
    PrettyDate,
    PrettyDuration,
    TimeAgo,
} from 'src/app/common/pipes/userInfoPipe';

import { InsightsComponent } from './insights.component';

describe('InsightsComponent', () => {
  let component: InsightsComponent;
  let bottomAppBar: HTMLElement;
  let fixture: ComponentFixture<InsightsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ InsightsComponent, IsLiveStatusPipe, PluralizePipe, PrettyDate, PrettyDuration, TimeAgo ],
      imports: [HttpClientTestingModule, RouterTestingModule, MatSnackBarModule],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [DatePipe]
    });
    bottomAppBar = document.createElement('bottom-app-bar');
    document.body.appendChild(bottomAppBar);
    fixture = TestBed.createComponent(InsightsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
