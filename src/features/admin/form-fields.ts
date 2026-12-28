import type { z } from "zod";

/** Raw values of the HTML inputs. The schema of each entity converts them for the API. */
export type FormValues = Record<string, string | boolean>;

export type FormSchema = z.ZodType<unknown, FormValues>;

export interface SelectOption {
  value: string;
  label: string;
}

interface BaseField {
  name: string;
  label: string;
  description?: string;
  /** Takes the full width of the form instead of one column. */
  wide?: boolean;
}

export type FormField = BaseField &
  (
    | { type: "text" | "email" | "url" | "date" | "datetime-local" | "color" | "textarea" }
    | { type: "number"; min?: number; max?: number }
    | { type: "select"; options: readonly SelectOption[]; placeholder?: string }
    | { type: "switch" }
  );

/** Turns a record of labels into the options of a select. */
export function toOptions(labels: Record<string, string>): SelectOption[] {
  return Object.entries(labels).map(([value, label]) => ({ value, label }));
}
