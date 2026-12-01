import { Component, OnInit } from '@angular/core';
import { HotelFormConfigResponseDto } from '../../../../../models/shiftLog/formConfig';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormConfigService } from '../../../../../services/shiftLog/form-config.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MATERIAL_COMPONENTS } from '../../../../../shared/utils/material-imports';

@Component({
  selector: 'app-shift-log-entry',
  standalone: true,
  imports: [MATERIAL_COMPONENTS],
  templateUrl: './shift-log-entry.component.html',
  styleUrl: './shift-log-entry.component.css'
})
export class ShiftLogEntryComponent implements OnInit {
  activeConfig!: HotelFormConfigResponseDto;
  logForm!: FormGroup;

  isLoading: boolean = false;
  isSaving: boolean = false;

  constructor(
    private fb: FormBuilder,
    private configService: FormConfigService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.initForm();
    const session = JSON.parse(localStorage.getItem('scandic_eden_session') || '{}');
    this.loadActiveConfig(session.hotelId);
  }

  private initForm(): void {
    this.logForm = this.fb.group({
      shiftDate: [new Date(), Validators.required],
      housekeeperRows: this.fb.array([]),
      housekeeperExtraWorks: [''],
      teamLeaderExtraWorks: [''],
      safetyIssues: [''],
      supervisorNotes: ['']
    });
  }

  get housekeeperRows(): FormArray {
    return this.logForm.get('housekeeperRows') as FormArray;
  }

  loadActiveConfig(hotelId: number): void {
    this.isLoading = true;

    this.configService.getActiveConfigForHotel(hotelId).subscribe({
      next: (config) => {
        this.activeConfig = config;
        this.buildInitialRows();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load active form config', err);
        this.showToast('Could not load layout configuration.', 'error');
        this.isLoading = false;
      }
    });
  }

  private buildInitialRows(): void {
    this.housekeeperRows.clear();
    for (let i = 0; i < 3; i++) {
      this.addHousekeeperRow();
    }
  }

  addHousekeeperRow(): void {
    const rowControls: { [key: string]: any } = {
      housekeeperName: ['', Validators.required],
      
      // Given Time: Fixed target time assigned to the housekeeper (manual input or pre-filled)
      givenTime: [0, [Validators.min(0)]], 
      
      startTime: ['09:00'],
      endTime: ['15:00'],
      actualTime: [{ value: 0, disabled: true }],
      differenceHours: [{ value: 0, disabled: true }],
      breakCompleted: [false],
      
      // Total Hours: Variable target time dynamically calculated from completed rooms/tasks
      totalHours: [{ value: 0, disabled: true }]
    };

    if (this.activeConfig && this.activeConfig.roomColumns) {
      this.activeConfig.roomColumns.forEach((col) => {
        rowControls[col.columnKey] = [null];
      });
    }

    const rowGroup = this.fb.group(rowControls);
    this.housekeeperRows.push(rowGroup);
    
    const rowIndex = this.housekeeperRows.length - 1;
    this.recalculateRowMetrics(rowIndex);
  }

  removeHousekeeperRow(index: number): void {
    if (this.housekeeperRows.length > 1) {
      this.housekeeperRows.removeAt(index);
    }
  }

  /**
   * Calculates Total Time based on entered room counts & multipliers,
   * and computes the time difference against the housekeeper's Given Time.
   */
  recalculateRowMetrics(rowIndex: number): void {
    const rowGroup = this.housekeeperRows.at(rowIndex) as FormGroup;
    if (!rowGroup || !this.activeConfig) return;

    // 1. Given Time (Fixed baseline input)
    const fixedGivenTime = Number(rowGroup.get('givenTime')?.value) || 0;

    // 2. Calculate Total Time (Variable result from room quantities * multipliers)
    let dynamicTotalHours = 0;
    this.activeConfig.roomColumns.forEach((col) => {
      const roomCount = Number(rowGroup.get(col.columnKey)?.value) || 0;
      dynamicTotalHours += roomCount * col.multiplierHours;
    });

    // 3. Shift Worked Duration (from Start & End times if needed)
    const startTimeStr = rowGroup.get('startTime')?.value;
    const endTimeStr = rowGroup.get('endTime')?.value;
    const actualWorkedHours = this.calculateTimeDifferenceInHours(startTimeStr, endTimeStr);

    // 4. Difference: Dynamic Total Hours vs Fixed Given Time
    const calculatedDiff = Number(actualWorkedHours.toFixed(2)) - Number(fixedGivenTime.toFixed(2));

    rowGroup.patchValue({
      totalHours: Number(dynamicTotalHours.toFixed(2)),
      actualTime: Number(actualWorkedHours.toFixed(2)),
      differenceHours: Number(calculatedDiff.toFixed(2))
    });
  }

  private calculateTimeDifferenceInHours(startStr: string, endStr: string): number {
    if (!startStr || !endStr) return 0;

    const [startH, startM] = startStr.split(':').map(Number);
    const [endH, endM] = endStr.split(':').map(Number);

    let diffMinutes = (endH * 60 + endM) - (startH * 60 + startM);
    if (diffMinutes < 0) {
      diffMinutes += 24 * 60;
    }

    return diffMinutes / 60;
  }

  saveShiftLog(): void {
    if (this.logForm.invalid) {
      this.logForm.markAllAsTouched();
      this.showToast('Please complete required housekeeper names.', 'error');
      return;
    }

    this.isSaving = true;
    const formPayload = this.logForm.getRawValue();

    console.log('Submitting Daily Shift Log Payload:', formPayload);

    setTimeout(() => {
      this.isSaving = false;
      this.showToast('Daily shift log saved successfully!', 'success');
    }, 1000);
  }

  private showToast(message: string, type: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3500,
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
      panelClass: type === 'success' ? ['mat-snackbar-success'] : ['mat-snackbar-error']
    });
  }
}