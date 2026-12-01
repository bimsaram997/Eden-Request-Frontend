export interface MasterRoomColumnDto {
  id: number;
  columnKey: string;
  defaultLabel: string;
  defaultMultiplierHours: number;
  defaultMinutesLabel: string;
  category: string;
  inputType: string;
  isActive: boolean;
}

export interface ConfiguredRoomColumnInputDto {
  masterRoomColumnId: number;
  columnKey: string;
  label: string;
  multiplierHours: number;
  minutesLabel?: string;
  category: string;
  inputType: string;
  displayOrder: number;
}

export interface ConfiguredRoomColumnOutputDto {
  id: number;
  masterRoomColumnId: number;
  columnKey: string;
  label: string;
  multiplierHours: number;
  minutesLabel?: string;
  category: string;
  inputType: string;
  displayOrder: number;
}

export interface SaveHotelFormConfigDto {
  hotelId: number;
  configName: string;
  enableOverheadTasks: boolean;
  enableHousekeeperExtraWorks: boolean;
  enableTeamLeaderExtraWorks: boolean;
  enableSupervisorPanel: boolean;
  enableSafetyIssues: boolean;
  showStartEndTimes: boolean;
  showExtraWorkHours: boolean;
  showTimeUsedActual: boolean;
  showDifferenceHours: boolean;
  showBreakToggle: boolean;
  showGivenTime: boolean;
  roomColumns: ConfiguredRoomColumnInputDto[];
}

export interface HotelFormConfigResponseDto {
  id: number;
  hotelId: number;
  configName: string;
  isActive: boolean;
  enableOverheadTasks: boolean;
  enableHousekeeperExtraWorks: boolean;
  enableTeamLeaderExtraWorks: boolean;
  enableSupervisorPanel: boolean;
  enableSafetyIssues: boolean;
  showStartEndTimes: boolean;
  showExtraWorkHours: boolean;
  showTimeUsedActual: boolean;
  showDifferenceHours: boolean;
  showBreakToggle: boolean;
  showGivenTime: boolean;
  roomColumns: ConfiguredRoomColumnOutputDto[];
}