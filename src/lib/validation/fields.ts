import { z } from "zod";
import { es } from "zod/locales";

import { fromDateInput, fromDateTimeInput } from "@/lib/dates";

z.config(es());

/**
 * Building blocks for form schemas. HTML inputs hold strings, so each one takes the string of
 * an input and returns the value that the API expects.
 */

const REQUIRED = "Campo obligatorio";

const requiredString = z.string().trim().min(1, REQUIRED);

/** An empty control removes the value: the API expects `null`, or an empty string for texts. */
const nullable = <T>(schema: z.ZodType<T, string>) =>
  z.union([z.literal("").transform(() => null), schema]);

const emptyOr = (schema: z.ZodType<string, string>) => z.union([z.literal(""), schema]);

export const text = (options: { min?: number; max: number }) =>
  requiredString.min(options.min ?? 1).max(options.max);

export const optionalText = (options: { min?: number; max: number }) =>
  z
    .string()
    .trim()
    .pipe(emptyOr(text(options)));

export const integer = ({ min = 0, max }: { min?: number; max: number }) =>
  requiredString.transform(Number).pipe(z.int("Debe ser un número entero").min(min).max(max));

export const optionalInteger = (range: { min?: number; max: number }) => nullable(integer(range));

/** ID of a related entity, chosen in a select. */
export const reference = z
  .string()
  .min(1, "Selecciona una opción")
  .transform(Number)
  .pipe(z.int().positive());

/** The API accepts only http(s) URLs. */
export const url = z.url({
  protocol: /^https?$/,
  error: "Introduce una URL que empiece por http:// o https://",
});

export const optionalUrl = emptyOr(url);

export const date = z.iso.date(REQUIRED).transform(fromDateInput);

export const optionalDate = nullable(date);

export const dateTime = z.iso
  .datetime({ local: true, offset: false, error: REQUIRED })
  .transform(fromDateTimeInput);

export const countryCode = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{2}$/, "Usa el código ISO de dos letras, por ejemplo ES");

export const optionalCountryCode = emptyOr(countryCode);

/** One of a fixed list of values, chosen in a select. */
export const choice = <const T extends readonly string[]>(values: T) =>
  z.enum(values, "Selecciona una opción");
