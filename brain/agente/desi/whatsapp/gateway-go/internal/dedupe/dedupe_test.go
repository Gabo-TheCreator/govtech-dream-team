package dedupe

import (
	"path/filepath"
	"testing"
)

func TestDedupeBasicoEnMemoria(t *testing.T) {
	s, err := Nuevo(Opciones{})
	if err != nil {
		t.Fatal(err)
	}
	if s.YaVisto("a") {
		t.Fatal("primera vez no debía ser visto")
	}
	if !s.YaVisto("a") {
		t.Fatal("segunda vez debía ser duplicado")
	}
	if s.YaVisto("") { // sin id no se deduplica
		t.Fatal("id vacío no debe contarse como visto")
	}
}

func TestDedupeSobreviveReinicio(t *testing.T) {
	ruta := filepath.Join(t.TempDir(), "dedupe.log")

	// Instancia 1: registra un id y "muere".
	s1, err := Nuevo(Opciones{Ruta: ruta})
	if err != nil {
		t.Fatal(err)
	}
	if s1.YaVisto("wamid.PERSIST") {
		t.Fatal("primera vez no debía ser visto")
	}
	if err := s1.Cerrar(); err != nil {
		t.Fatal(err)
	}

	// Instancia 2: simula REINICIO leyendo el mismo archivo del volumen.
	s2, err := Nuevo(Opciones{Ruta: ruta})
	if err != nil {
		t.Fatal(err)
	}
	defer s2.Cerrar()
	if !s2.YaVisto("wamid.PERSIST") {
		t.Fatal("tras reinicio, el id previo debía seguir marcado como visto")
	}
	if s2.YaVisto("wamid.NUEVO") {
		t.Fatal("un id nuevo no debía estar visto tras reinicio")
	}
}

func TestDedupeLRUCapacidad(t *testing.T) {
	s, err := Nuevo(Opciones{Capacidad: 2})
	if err != nil {
		t.Fatal(err)
	}
	s.YaVisto("a")
	s.YaVisto("b")
	s.YaVisto("c") // expulsa "a" (más viejo)
	if s.Tamano() != 2 {
		t.Fatalf("capacidad LRU debía mantener 2, tiene %d", s.Tamano())
	}
	if s.YaVisto("a") {
		t.Fatal("'a' fue expulsado por LRU, no debería contar como visto")
	}
}
