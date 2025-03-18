/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@node_modules/@angular/core/testing';
import { By } from '@node_modules/@angular/platform-browser';
import { DebugElement } from '@node_modules/@angular/core';

import { EditSnagComponent } from './edit-snag.component';

describe('EditSnagComponent', () => {
  let component: EditSnagComponent;
  let fixture: ComponentFixture<EditSnagComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EditSnagComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditSnagComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
