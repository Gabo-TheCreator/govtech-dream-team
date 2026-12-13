// Package dedupe implementa idempotencia por message id de WhatsApp que
// SOBREVIVE a un reinicio del proceso.
//
// Meta reintrega el MISMO evento (mismo wamid) si no recibe 200 a tiempo. Sin
// dedupe, Desi procesaría dos veces. La versión Node de referencia usa un Map en
// memoria (se pierde al reiniciar); aquí persistimos a disco (append-only log en
// un volumen montado) para el prototipo de UN solo contenedor.
//
// PROD: un único contenedor con disco local NO basta para varias instancias. En
// producción esto debe ser un store compartido con TTL (Redis/DynamoDB) para que
// la idempotencia valga entre réplicas. Ver README.
package dedupe

import (
	"bufio"
	"os"
	"sync"
)

// Store es un dedupe persistente y seguro para concurrencia.
type Store struct {
	mu        sync.Mutex
	vistos    map[string]struct{}
	orden     []string // para LRU por capacidad
	capacidad int
	ruta      string   // archivo de persistencia; "" = solo memoria
	f         *os.File // handle de append
}

// Opciones configura el Store.
type Opciones struct {
	Capacidad int    // máximo de ids en memoria (LRU). 0 => 100000.
	Ruta      string // archivo en el volumen persistente. "" => solo memoria.
}

// Nuevo crea el Store. Si Ruta != "", carga los ids previos del disco (sobrevive
// reinicio) y deja el archivo abierto en modo append para nuevos ids.
func Nuevo(opt Opciones) (*Store, error) {
	cap := opt.Capacidad
	if cap <= 0 {
		cap = 100000
	}
	s := &Store{
		vistos:    make(map[string]struct{}),
		capacidad: cap,
		ruta:      opt.Ruta,
	}
	if opt.Ruta == "" {
		return s, nil
	}
	// Cargar estado previo (si el archivo existe).
	if existente, err := os.Open(opt.Ruta); err == nil {
		sc := bufio.NewScanner(existente)
		sc.Buffer(make([]byte, 0, 64*1024), 1024*1024)
		for sc.Scan() {
			id := sc.Text()
			if id == "" {
				continue
			}
			if _, ok := s.vistos[id]; !ok {
				s.vistos[id] = struct{}{}
				s.orden = append(s.orden, id)
			}
		}
		existente.Close()
	} else if !os.IsNotExist(err) {
		return nil, err
	}
	// Abrir para append.
	f, err := os.OpenFile(opt.Ruta, os.O_CREATE|os.O_WRONLY|os.O_APPEND, 0o600)
	if err != nil {
		return nil, err
	}
	s.f = f
	s.recortar()
	return s, nil
}

// YaVisto devuelve true si el id ya se había registrado (duplicado). Si es nuevo
// lo registra (en memoria y en disco) y devuelve false. Sin id => no se puede
// deduplicar, pasa como nuevo pero NO se persiste.
func (s *Store) YaVisto(id string) bool {
	if id == "" {
		return false
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, ok := s.vistos[id]; ok {
		return true
	}
	s.vistos[id] = struct{}{}
	s.orden = append(s.orden, id)
	if s.f != nil {
		// fsync por escritura es caro; para el prototipo basta escribir la línea.
		// El riesgo es perder los últimos ids si el host cae en seco; documentado.
		_, _ = s.f.WriteString(id + "\n")
	}
	s.recortar()
	return false
}

// Tamano expone el número de ids en memoria (observabilidad/tests).
func (s *Store) Tamano() int {
	s.mu.Lock()
	defer s.mu.Unlock()
	return len(s.vistos)
}

// Cerrar libera el handle de archivo.
func (s *Store) Cerrar() error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.f != nil {
		err := s.f.Close()
		s.f = nil
		return err
	}
	return nil
}

// recortar mantiene la capacidad LRU en memoria. No reescribe el archivo (append
// only); una compactación periódica quedaría para prod. Debe llamarse con lock.
func (s *Store) recortar() {
	for len(s.orden) > s.capacidad {
		viejo := s.orden[0]
		s.orden = s.orden[1:]
		delete(s.vistos, viejo)
	}
}
