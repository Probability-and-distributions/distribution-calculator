import type { DistributionId, DistributionInfo } from "@calc/core";
// shortcut: el esquema vive junto a las fórmulas y su código entra al bundle sin usarse.
// Si pesa, se pide a los equipos separar el esquema. Ver docs/diseno-web.md.
import { distributions } from "@calc/distributions";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import type { ZodType } from "zod";
import { Knob } from "../knob/Knob.tsx";
import { sanitize } from "./sanitize.ts";
import "./params.css";

type Params = Record<string, number>;
type PropertySchema = {
  title?: string;
  type?: string;
  minimum?: number;
  maximum?: number;
  exclusiveMinimum?: number;
};

// Los esquemas no traen valor por defecto. Valores confirmados al revisar el plan del front.
export const INITIAL_PARAMS: Record<DistributionId, Params> = {
  uniform: { a: 0, b: 1 },
  normal: { mu: 0, sigma: 1 },
  exponential: { lambda: 1 },
  gamma: { alpha: 2, theta: 1 },
};

type ParamsPanelProps = {
  info: DistributionInfo;
  serverErrors: Record<string, string>;
  onValid: (params: Params, dragging: boolean) => void;
};

export function ParamsPanel({ info, serverErrors, onValid }: ParamsPanelProps) {
  const properties = (info.parameters as { properties: Record<string, PropertySchema> }).properties;
  const names = Object.keys(properties);
  // Los cuatro esquemas tienen formas distintas. Aquí basta saber que validan números por nombre.
  const schema = distributions[info.id].paramsSchema as ZodType<Params, Params>;
  const { register, setValue, watch, trigger, getValues, setError, formState } = useForm<Params>({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: INITIAL_PARAMS[info.id],
  });
  const lastMoved = useRef<string | undefined>(undefined);
  const values = watch();

  const lastSent = useRef("");
  // Copia los valores y no repite un envío igual: la inercia de la perilla emite en cada cuadro.
  const submit = async (dragging: boolean) => {
    if (!(await trigger())) return;
    const params = { ...getValues() };
    const key = JSON.stringify([params, dragging]);
    if (key === lastSent.current) return;
    lastSent.current = key;
    onValid(params, dragging);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: solo al montar, con los valores iniciales.
  useEffect(() => {
    submit(false);
  }, []);

  useEffect(() => {
    for (const [name, message] of Object.entries(serverErrors)) setError(name, { message });
  }, [serverErrors, setError]);

  // Un error en un campo con un número válido viene de una regla entre campos, como a < b.
  // Ese error se muestra en el campo que la persona movió.
  const isCrossField = (name: string) =>
    formState.errors[name] !== undefined && Number.isFinite(values[name]);
  const messageFor = (name: string): string | undefined => {
    const moved = lastMoved.current;
    if (name === moved) {
      const other = names.find((n) => n !== name && isCrossField(n));
      return formState.errors[name]?.message ?? (other && formState.errors[other]?.message);
    }
    if (moved && isCrossField(name)) return undefined;
    return formState.errors[name]?.message;
  };

  return (
    <fieldset className="params">
      <legend className="sr-only">Parámetros</legend>
      {names.map((name) => {
        const prop = properties[name] ?? {};
        const integer = prop.type === "integer";
        const title = prop.title ?? name;
        const message = messageFor(name);
        // Un parámetro sin mínimo en el esquema admite negativos.
        const rules = {
          negative: prop.minimum === undefined && prop.exclusiveMinimum === undefined,
          integer,
        };
        const field = register(name, {
          valueAsNumber: true,
          onChange: () => {
            lastMoved.current = name;
            submit(false);
          },
        });
        return (
          <div key={name} className="param">
            <Knob
              label={title}
              value={Number.isFinite(values[name]) ? (values[name] ?? 0) : 0}
              step={integer ? 1 : 0.1}
              {...(prop.minimum !== undefined &&
                prop.maximum !== undefined && { min: prop.minimum, max: prop.maximum })}
              onChange={(value, dragging) => {
                lastMoved.current = name;
                setValue(name, value);
                submit(dragging);
              }}
            />
            <div className="param-field">
              <label htmlFor={`${name}-input`}>{title}</label>
              <input
                id={`${name}-input`}
                className="num"
                type="text"
                inputMode={integer ? "numeric" : "decimal"}
                autoComplete="off"
                aria-invalid={message !== undefined}
                aria-describedby={message ? `${name}-error` : undefined}
                {...field}
                onChange={(event) => {
                  event.target.value = sanitize(event.target.value, rules);
                  return field.onChange(event);
                }}
              />
              {message && (
                <p id={`${name}-error`} className="param-error" role="alert">
                  {message}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </fieldset>
  );
}
