import { Component } from '@angular/core';
import { FormConfigService } from '../../../../../services/shiftLog/form-config.service';
import { Router } from '@angular/router';
import { HotelService } from '../../../../../services/shiftLog/hotel.service';
import { AbstractControl, FormArray, FormBuilder, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { HotelResponseDto } from '../../../../../models/shiftLog/hotels';
import { HotelFormConfigResponseDto, MasterRoomColumnDto, SaveHotelFormConfigDto } from '../../../../../models/shiftLog/formConfig';
import { MATERIAL_COMPONENTS } from '../../../../../shared/utils/material-imports';
import { MatSelectChange } from '@angular/material/select';

@Component({
  selector: 'app-form-configurator',
  standalone: true,
  imports: [MATERIAL_COMPONENTS],
  templateUrl: './form-configurator.component.html',
  styleUrl: './form-configurator.component.css'
})
export class FormConfiguratorComponent {
hotels: HotelResponseDto[] = [];
  masterCatalog: MasterRoomColumnDto[] = [];
  
  isLoading: boolean = false;
  isSaving: boolean = false;
  successMessage: string = '';

  configForm!: FormGroup;
  employeeDetails: any;
  isTeamLeaderUser!: boolean;
  hotelId: any;

  constructor(
    private fb: FormBuilder,
    private configService: FormConfigService,
    private router: Router,
    private hotelService: HotelService
  ) {}

  ngOnInit(): void {
    this.buildForm();
    this.getSessionDetails();
    this.initData();
  }

  getSessionDetails() {
     const session = JSON.parse(localStorage.getItem('scandic_eden_session') || '{}');
     this.hotelId = session.hotelId;
     this.isTeamLeaderUser = (session.role || session.userRole) === 'TeamLeader';
     if(this.isTeamLeaderUser) {
       this.configForm.patchValue({ selectedHotelId: session.hotelId });
     }
    
  }

  // Initialize Reactive Form Hierarchy
  private buildForm(): void {
    this.configForm = this.fb.group({
      selectedHotelId: [0, Validators.required],
      configName: [ Validators.required],
      
      // Section Toggles
      enableOverheadTasks: [false],
      enableHousekeeperExtraWorks: [true],
      enableTeamLeaderExtraWorks: [true],
      enableSupervisorPanel: [false],
      enableSafetyIssues: [true],

      // Time Metric Column Toggles
      showStartEndTimes: [true],
      showExtraWorkHours: [false],
      showTimeUsedActual: [false],
      showDifferenceHours: [false],
      showBreakToggle: [false],
      showGivenTime: [true], // <--- Added Given Time Toggle

      // Dynamic Columns Array
      roomColumns: this.fb.array([], minSelectedColumnsValidator(3))
    });
  }

  // Helper Getter for FormArray
  get roomColumnsArray(): FormArray {
    return this.configForm.get('roomColumns') as FormArray;
  }

private createColumnFormGroup(col?: any, order: number = 1): FormGroup {
  const hours = col?.multiplierHours ?? 0;
  const minutesLabel = col?.minutesLabel || (hours > 0 ? `${Math.round(hours * 60)}min` : '');

  return this.fb.group({
    masterRoomColumnId: [col?.masterRoomColumnId ?? 0, Validators.required],
    columnKey: [col?.columnKey ?? '', Validators.required],
    label: [col?.label ?? '', Validators.required],
    multiplierHours: [hours, [Validators.required, Validators.min(0)]],
    minutesLabel: [minutesLabel],
    // ADD THESE TWO CONTROLS:
    category: [col?.category ?? ''],
    inputType: [col?.inputType ?? ''],
    displayOrder: [col?.displayOrder ?? order]
  });
}

  private initData(): void {
    this.isLoading = true;

    this.hotelService.getAllHotels().subscribe({
      next: (hotelList) => {
        this.hotels = hotelList;
       
        this.loadMasterCatalog(this.hotelId);
      },
      error: (err) => {
        console.error('Failed to load hotels', err);
        this.isLoading = false;
      }
    });
  }

  private loadMasterCatalog(hotelId: number): void {
    this.configService.getMasterCatalog(hotelId).subscribe({
      next: (catalog) => {
        this.masterCatalog = catalog;
        const currentHotelId = this.configForm.get('selectedHotelId')?.value;
        if (currentHotelId > 0) {
          this.loadHotelConfig(currentHotelId);
        } else {
          this.isLoading = false;
        }
      },
      error: (err) => {
        console.error('Failed to load master catalog', err);
        this.isLoading = false;
      }
    });
  }

  onHotelChange(event: MatSelectChange): void {
    const selectedHotelId = event.value;
    this.configForm.patchValue({ selectedHotelId: selectedHotelId });
    this.loadMasterCatalog(selectedHotelId);
    this.loadHotelConfig(selectedHotelId);
  }

  private loadHotelConfig(hotelId: number): void {
    this.isLoading = true;
    this.successMessage = '';

    this.configService.getActiveConfigForHotel(hotelId).subscribe({
      next: (activeConfig) => {
        this.populateForm(activeConfig);
        this.isLoading = false;
      },
      error: () => {
        this.resetFormForHotel(hotelId);
        this.isLoading = false;
      }
    });
  }

private populateForm(config: HotelFormConfigResponseDto): void {
  this.roomColumnsArray.clear();

  if (config) {
    this.configForm.patchValue({
      selectedHotelId: config.hotelId,
      configName: config.configName || 'Daily Housekeeping Log',
      enableOverheadTasks: config.enableOverheadTasks,
      enableHousekeeperExtraWorks: config.enableHousekeeperExtraWorks,
      enableTeamLeaderExtraWorks: config.enableTeamLeaderExtraWorks,
      enableSupervisorPanel: config.enableSupervisorPanel,
      enableSafetyIssues: config.enableSafetyIssues,
      showStartEndTimes: config.showStartEndTimes,
      showExtraWorkHours: config.showExtraWorkHours,
      showTimeUsedActual: config.showTimeUsedActual,
      showDifferenceHours: config.showDifferenceHours,
      showBreakToggle: config.showBreakToggle
    });

    config.roomColumns.forEach((col, idx) => {
      const masterMatch = this.masterCatalog.find(m => m.id === col.masterRoomColumnId);
      
      const columnData = {
        ...col,
        category: col.category || masterMatch?.category || '',
        inputType: col.inputType || masterMatch?.inputType || ''
      };

      this.roomColumnsArray.push(this.createColumnFormGroup(columnData, idx + 1));
    });

    this.roomColumnsArray.updateValueAndValidity(); // <-- Ensures valid state after load
  }
}

  private resetFormForHotel(hotelId: number): void {
    this.roomColumnsArray.clear();
    this.configForm.patchValue({
      selectedHotelId: hotelId,
      configName: 'Daily Housekeeping Log',
      enableOverheadTasks: false,
      enableHousekeeperExtraWorks: true,
      enableTeamLeaderExtraWorks: true,
      enableSupervisorPanel: false,
      enableSafetyIssues: true,
      showStartEndTimes: true,
      showExtraWorkHours: false,
      showTimeUsedActual: false,
      showDifferenceHours: false,
      showBreakToggle: false
    });
  }

  isMasterSelected(masterId: number): boolean {
    return this.roomColumnsArray.controls.some(
      ctrl => ctrl.get('masterRoomColumnId')?.value === masterId
    );
  }

toggleMasterColumn(master: MasterRoomColumnDto): void {
  const existingIndex = this.roomColumnsArray.controls.findIndex(
    ctrl => ctrl.get('masterRoomColumnId')?.value === master.id
  );

  if (existingIndex > -1) {
    this.roomColumnsArray.removeAt(existingIndex);
  } else {
    const newGroup = this.createColumnFormGroup({
      masterRoomColumnId: master.id,
      columnKey: master.columnKey,
      label: master.defaultLabel,
      multiplierHours: master.defaultMultiplierHours,
      minutesLabel: master.defaultMinutesLabel,
      category: master.category,
      inputType: master.inputType
    }, this.roomColumnsArray.length + 1);

    this.roomColumnsArray.push(newGroup);
  }
  this.reindexOrders();
  this.roomColumnsArray.updateValueAndValidity(); // <-- Updates form validity
}

removeColumn(index: number): void {
  this.roomColumnsArray.removeAt(index);
  this.reindexOrders();
  this.roomColumnsArray.updateValueAndValidity(); // <-- Updates form validity
}

  moveColumn(index: number, direction: 'up' | 'down'): void {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= this.roomColumnsArray.length) return;

    const currentGroup = this.roomColumnsArray.at(index);
    this.roomColumnsArray.removeAt(index);
    this.roomColumnsArray.insert(newIndex, currentGroup);

    this.reindexOrders();
  }

  reindexOrders(): void {
    this.roomColumnsArray.controls.forEach((ctrl, idx) => {
      ctrl.patchValue({ displayOrder: idx + 1 });
    });
  }

  onHoursInputChange(index: number): void {
    const group = this.roomColumnsArray.at(index) as FormGroup;
    const hours = group.get('multiplierHours')?.value || 0;
    
    if (hours > 0) {
      const minutes = Math.round(hours * 60);
      group.patchValue({ minutesLabel: `${minutes}min` });
    } else {
      group.patchValue({ minutesLabel: '' });
    }
  }

  saveConfiguration(): void {
    if (this.configForm.invalid) {
      this.configForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    this.successMessage = '';

    const rawValue = this.configForm.getRawValue();
    const payload: SaveHotelFormConfigDto = {
      hotelId: rawValue.selectedHotelId,
      configName: rawValue.configName,
      enableOverheadTasks: rawValue.enableOverheadTasks,
      enableHousekeeperExtraWorks: rawValue.enableHousekeeperExtraWorks,
      enableTeamLeaderExtraWorks: rawValue.enableTeamLeaderExtraWorks,
      enableSupervisorPanel: rawValue.enableSupervisorPanel,
      enableSafetyIssues: rawValue.enableSafetyIssues,
      showStartEndTimes: rawValue.showStartEndTimes,
      showExtraWorkHours: rawValue.showExtraWorkHours,
      showTimeUsedActual: rawValue.showTimeUsedActual,
      showDifferenceHours: rawValue.showDifferenceHours,
      showBreakToggle: rawValue.showBreakToggle,
      showGivenTime: rawValue.showGivenTime,
      roomColumns: rawValue.roomColumns
    };

    this.configService.saveHotelFormConfig(payload).subscribe({
      next: () => {
        this.isSaving = false;
        this.successMessage = 'Form configuration saved successfully!';
        this.loadFormConfig(payload.hotelId); 
        setTimeout(() => this.successMessage = '', 4000);
      },
      error: (err) => {
        console.error('Failed to save config', err);
        this.isSaving = false;
      }
    });
  }

  loadFormConfig(hotelId: number): void {
    this.isLoading = true;
    this.successMessage = '';

    this.configService.getActiveConfigForHotel(hotelId).subscribe({
      next: (activeConfig) => {
        this.populateForm(activeConfig);
        this.isLoading = false;
      },
      error: () => {
        this.resetFormForHotel(hotelId);
        this.isLoading = false;
      }
    });
  }
}
export function minSelectedColumnsValidator(min: number): ValidatorFn {
  return (control: AbstractControl) => {
    if (control instanceof FormArray && control.length < min) {
      return { minColumnsRequired: { required: min, actual: control.length } };
    }
    return null;
  };
}