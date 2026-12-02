export interface IEvent {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface IEventOrganizer {
  id: number;
  name: string;
  email: string;
}

export interface IEventWithOrganizer {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  organizer: IEventOrganizer;
  created_at: Date;
  updated_at: Date;
}

export interface IEventWithOrganizerRow extends IEvent {
  org_id: number;
  org_name: string;
  org_email: string;
}

export interface ICreateEventInput {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

export type IUpdateEventInput = Partial<ICreateEventInput>;

export interface IUpdateEventDbFields extends IUpdateEventInput {
  available_seats?: number;
}
