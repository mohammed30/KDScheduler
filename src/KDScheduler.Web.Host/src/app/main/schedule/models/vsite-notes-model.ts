export class VSiteNotesModel {
  staff: string;
  id: number | null;
  siteId: number | null;
  notes: string;
  staffId: number | null;
  date: string | null;
  deleted: boolean;
  callRef: number;
  important: boolean | null;
  isHovered: boolean = false;
  expireDate: Date;
}
