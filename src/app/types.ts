export type Resource = { id: number; name: string; kind: "room" | "item" };
export type FormState = { message: string };

export type Reservation = {
  id: number;
  resource_id: number;
  user_id: string;
  starts_at: string;
  ends_at: string;
};
