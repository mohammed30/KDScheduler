import { Injector, ElementRef, Component, ViewChild, OnInit, AfterViewInit } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { UrlHelper } from '@shared/helpers/UrlHelper';
import { ThemesLayoutBaseComponent } from '@app/shared/layout/themes/themes-layout-base.component';
import { AppConsts } from '@shared/AppConsts';
import { DateTimeService } from '@app/shared/common/timing/date-time.service';
import { SchedulerUtilitiesService } from '@app/main/schedule/services/scheduler-utilities.service';
import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';
import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';

@Component({
  templateUrl: './theme8-layout.component.html',
  selector: 'theme8-layout',
  providers: [SchedulerUtilitiesService, schedulerQueryService, schedulerCommandService],
  animations: [appModuleAnimation()],
})
export class Theme8LayoutComponent extends ThemesLayoutBaseComponent implements OnInit, AfterViewInit {
  @ViewChild('ktHeader', { static: true }) ktHeader: ElementRef;
  isFullScreenMode: boolean;
  remoteServiceBaseUrl: string = AppConsts.remoteServiceBaseUrl;

  constructor(injector: Injector, _dateTimeService: DateTimeService, _schedulerUtilities: SchedulerUtilitiesService) {
    super(injector, _dateTimeService);
    _schedulerUtilities.isFullScreen$.subscribe((isFullScreen) => {
      this.isFullScreenMode = isFullScreen;
    });
  }

  ngOnInit() {
    this.installationMode = UrlHelper.isInstallUrl(location.href);
  }

  ngAfterViewInit(): void {}
}
