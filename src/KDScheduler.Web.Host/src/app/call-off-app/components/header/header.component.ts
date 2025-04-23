import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
  @Input() callOffId: string = '';
  @Input() callOffTitle: string = '';
  @Input() total: number = 0;
} 