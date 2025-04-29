import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEditExtraComponent } from './add-edit-extra.component';

describe('AddEditExtraComponent', () => {
  let component: AddEditExtraComponent;
  let fixture: ComponentFixture<AddEditExtraComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddEditExtraComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddEditExtraComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
