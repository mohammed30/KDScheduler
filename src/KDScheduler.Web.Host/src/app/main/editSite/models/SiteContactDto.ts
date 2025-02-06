export class SiteContactDto  {
  id!: number;
  siteID!: number;
  fullName!: string | undefined;
  position!: string | undefined;
  fax!: string | undefined;
  notes!: string | undefined;
  telephone!: string | undefined;
  deleted!: boolean;
  email!: string | undefined;}