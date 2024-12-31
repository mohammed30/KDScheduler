/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@node_modules/@angular/core/testing';
import { By } from '@node_modules/@angular/platform-browser';
import { DebugElement } from '@node_modules/@angular/core';

import { EditOrAddSnagCalloffComponent } from './edit-or-add-snag-calloff.component';

describe('EditOrAddSnagCalloffComponent', () => {
  let component: EditOrAddSnagCalloffComponent;
  let fixture: ComponentFixture<EditOrAddSnagCalloffComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EditOrAddSnagCalloffComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditOrAddSnagCalloffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
