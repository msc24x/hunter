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

import { EditorComponent } from './editor.component';

describe('EditorComponent', () => {
  let component: EditorComponent;
  let bottomAppBar: HTMLElement;
  let fixture: ComponentFixture<EditorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EditorComponent, IsLiveStatusPipe, PluralizePipe, PrettyDate, PrettyDuration, TimeAgo ],
      imports: [HttpClientTestingModule, RouterTestingModule, MatSnackBarModule],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [DatePipe]
    })
    .compileComponents();
  });

  beforeEach(() => {
    bottomAppBar = document.createElement('bottom-app-bar');
    document.body.appendChild(bottomAppBar);
    fixture = TestBed.createComponent(EditorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
