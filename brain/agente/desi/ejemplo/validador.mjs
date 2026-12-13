// validador.mjs
// Validador JSON Schema draft 2020-12 (SUBCONJUNTO usado por los contratos de Desi).
// Sin dependencias. Soporta: type (incl. uniones y null), enum, const, required,
// properties, additionalProperties:false, items, minItems/maxItems, minLength/maxLength,
// pattern, oneOf, $ref interno (#/$defs/...), $defs, format (date, uri, lax).
// No pretende cubrir todo el estándar: cubre exactamente lo que estos schemas usan.

const RE_DATE = /^\d{4}-\d{2}-\d{2}$/;
const RE_URI = /^[a-z][a-z0-9+.-]*:\/\/.+/i;

function tipoDe(v) {
  if (v === null) return "null";
  if (Array.isArray(v)) return "array";
  if (Number.isInteger(v)) return "integer";
  return typeof v; // string | number | boolean | object | undefined
}

function coincideTipo(v, t) {
  const actual = tipoDe(v);
  if (t === "number") return actual === "number" || actual === "integer";
  if (t === "integer") return actual === "integer";
  return actual === t;
}

function resolverRef(root, ref) {
  if (!ref.startsWith("#/")) throw new Error(`$ref no soportado: ${ref}`);
  const partes = ref.slice(2).split("/");
  let cur = root;
  for (const p of partes) {
    const key = p.replace(/~1/g, "/").replace(/~0/g, "~");
    cur = cur?.[key];
    if (cur === undefined) throw new Error(`$ref sin destino: ${ref}`);
  }
  return cur;
}

export function validar(dato, schema, root = schema, ruta = "$", errores = []) {
  if (schema === true) return errores;
  if (schema === false) { errores.push(`${ruta}: schema false`); return errores; }

  if (schema.$ref) {
    return validar(dato, resolverRef(root, schema.$ref), root, ruta, errores);
  }

  // oneOf: exactamente uno válido.
  if (schema.oneOf) {
    const okCount = schema.oneOf.filter((sub) => validar(dato, sub, root, ruta, []).length === 0).length;
    if (okCount !== 1) errores.push(`${ruta}: oneOf debe cumplir exactamente 1, cumplió ${okCount}`);
    // seguimos validando otras palabras clave hermanas si existen
  }

  // type (string o array de strings)
  if (schema.type !== undefined) {
    const tipos = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!tipos.some((t) => coincideTipo(dato, t))) {
      errores.push(`${ruta}: tipo esperado ${tipos.join("|")}, recibido ${tipoDe(dato)}`);
      return errores; // sin tipo correcto, no seguimos
    }
  }

  if (schema.const !== undefined && JSON.stringify(dato) !== JSON.stringify(schema.const)) {
    errores.push(`${ruta}: const esperado ${JSON.stringify(schema.const)}`);
  }

  if (schema.enum !== undefined) {
    const ok = schema.enum.some((e) => JSON.stringify(e) === JSON.stringify(dato));
    if (!ok) errores.push(`${ruta}: valor ${JSON.stringify(dato)} no está en enum`);
  }

  const t = tipoDe(dato);

  if (t === "string") {
    if (schema.minLength !== undefined && dato.length < schema.minLength) errores.push(`${ruta}: minLength ${schema.minLength}`);
    if (schema.maxLength !== undefined && dato.length > schema.maxLength) errores.push(`${ruta}: maxLength ${schema.maxLength}`);
    if (schema.pattern !== undefined && !new RegExp(schema.pattern).test(dato)) errores.push(`${ruta}: no cumple pattern ${schema.pattern}`);
    if (schema.format === "date" && !RE_DATE.test(dato)) errores.push(`${ruta}: formato date inválido`);
    if (schema.format === "uri" && !RE_URI.test(dato)) errores.push(`${ruta}: formato uri inválido`);
  }

  if (t === "array") {
    if (schema.minItems !== undefined && dato.length < schema.minItems) errores.push(`${ruta}: minItems ${schema.minItems}`);
    if (schema.maxItems !== undefined && dato.length > schema.maxItems) errores.push(`${ruta}: maxItems ${schema.maxItems}`);
    if (schema.items) dato.forEach((el, i) => validar(el, schema.items, root, `${ruta}[${i}]`, errores));
  }

  if (t === "object") {
    const props = schema.properties ?? {};
    const req = schema.required ?? [];
    for (const r of req) {
      if (!(r in dato)) errores.push(`${ruta}: falta propiedad requerida '${r}'`);
    }
    for (const [k, v] of Object.entries(dato)) {
      if (props[k]) {
        validar(v, props[k], root, `${ruta}.${k}`, errores);
      } else if (schema.additionalProperties === false) {
        errores.push(`${ruta}: propiedad adicional no permitida '${k}'`);
      } else if (schema.additionalProperties && typeof schema.additionalProperties === "object") {
        validar(v, schema.additionalProperties, root, `${ruta}.${k}`, errores);
      }
    }
  }

  return errores;
}

export function esValido(dato, schema) {
  return validar(dato, schema, schema, "$", []).length === 0;
}
