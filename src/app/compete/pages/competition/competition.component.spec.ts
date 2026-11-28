import { ComponentFixture, TestBed } from '@angular/core/testing';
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

import { CompetitionComponent } from './competition.component';

describe('CompetitionComponent', () => {
  let component: CompetitionComponent;
  let bottomAppBar: HTMLElement;
  let fixture: ComponentFixture<CompetitionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CompetitionComponent, IsLiveStatusPipe, PluralizePipe, PrettyDate, PrettyDuration, TimeAgo ],
      imports: [HttpClientTestingModule, RouterTestingModule, MatSnackBarModule],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();
  });

  beforeEach(() => {
    bottomAppBar = document.createElement('bottom-app-bar');
    document.body.appendChild(bottomAppBar);
    fixture = TestBed.createComponent(CompetitionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
