// dedupe.mjs
// Idempotencia por message ID de WhatsApp. NO CONECTADO / referencia. Sin red, sin DB.
// Meta reintrega el MISMO evento (mismo id) si no recibe 200 a tiempo; sin dedupe,
// Desi procesaría dos veces el mismo mensaje. Aquí: un set en memoria con ventana de
// capacidad (LRU simple) para no crecer sin límite. En prod, Freddy respalda esto con
// un store compartido (p. ej. Redis con TTL) para que sirva entre instancias; esta
// versión en memoria es solo para desarrollo/una instancia.

export function crearDedupe({ capacidad = 10000 } = {}) {
  // Map mantiene orden de inserción: el primero es el más viejo -> LRU por capacidad.
  const vistos = new Map();

  return {
    // Devuelve true si ya se había visto (duplicado). Si es nuevo, lo registra y devuelve false.
    yaVisto(id) {
      if (id == null || id === "") return false; // sin id no se puede deduplicar; que pase.
      if (vistos.has(id)) {
        // refresca como "reciente"
        vistos.delete(id);
        vistos.set(id, Date.now());
        return true;
      }
      vistos.set(id, Date.now());
      if (vistos.size > capacidad) {
        const masViejo = vistos.keys().next().value;
        vistos.delete(masViejo);
      }
      return false;
    },
    tamano() {
      return vistos.size;
    },
  };
}
