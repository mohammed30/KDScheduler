/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { EditCallOffComponent } from './edit-call-off.component';

describe('EditCallOffComponent', () => {
  let component: EditCallOffComponent;
  let fixture: ComponentFixture<EditCallOffComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EditCallOffComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditCallOffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
