/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { CallOffColorComponent } from './call-off-color.component';

describe('CallOffColorComponent', () => {
  let component: CallOffColorComponent;
  let fixture: ComponentFixture<CallOffColorComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CallOffColorComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CallOffColorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
