# Plan: Aplikacja do dokumentowania usterek (React Native + Expo)

## Podsumowanie wymagań
- **Framework**: Expo (React Native)
- **Platformy**: iOS i Android
- **Tryb offline**: Pełna funkcjonalność bez internetu
- **Synchronizacja**: Manualna, gdy dostępny internet
- **Logowanie**: Brak (na razie)
- **Struktura danych**: Odbiory → Usterki
- **Dane usterki**: Zdjęcia, lokalizacja na rzucie, krótki opis

---

## Architektura aplikacji

### Stack technologiczny
- **Expo SDK 52+** - framework React Native
- **expo-sqlite** - lokalna baza danych SQLite (offline-first)
- **expo-file-system** - przechowywanie zdjęć lokalnie
- **expo-camera** - robienie zdjęć
- **expo-image-picker** - wybór zdjęć z galerii
- **expo-document-picker** - wgrywanie rzutów (PDF/obrazy)
- **@react-native-community/netinfo** - wykrywanie stanu sieci
- **react-native-pdf** lub **expo-print** - wyświetlanie PDF
- **react-native-gesture-handler** - zaznaczanie punktów na rzucie
- **zustand** - zarządzanie stanem aplikacji

### Struktura katalogów
```
src/
├── app/                    # Expo Router (nawigacja)
│   ├── (tabs)/            # Tab navigation
│   │   ├── index.tsx      # Lista odbiorów
│   │   ├── sync.tsx       # Ekran synchronizacji
│   │   └── settings.tsx   # Ustawienia
│   ├── reception/
│   │   ├── [id].tsx       # Szczegóły odbioru
│   │   └── new.tsx        # Nowy odbiór
│   ├── defect/
│   │   ├── [id].tsx       # Szczegóły usterki
│   │   └── new.tsx        # Nowa usterka
│   └── floor-plan/
│       └── [id].tsx       # Zaznaczanie na rzucie
├── components/
│   ├── ui/                # Podstawowe komponenty UI
│   ├── ReceptionCard.tsx  # Karta odbioru
│   ├── DefectCard.tsx     # Karta usterki
│   ├── FloorPlanMarker.tsx # Marker na rzucie
│   ├── FloorPlanViewer.tsx # Widok rzutu z markerami
│   ├── CameraCapture.tsx  # Komponent aparatu
│   └── SyncStatus.tsx     # Status synchronizacji
├── database/
│   ├── schema.ts          # Schemat bazy SQLite
│   ├── migrations.ts      # Migracje bazy
│   └── queries.ts         # Zapytania do bazy
├── stores/
│   ├── receptionStore.ts  # Stan odbiorów
│   ├── defectStore.ts     # Stan usterek
│   └── syncStore.ts       # Stan synchronizacji
├── services/
│   ├── fileService.ts     # Obsługa plików (zdjęcia, rzuty)
│   ├── syncService.ts     # Logika synchronizacji (przygotowana na CRM)
│   └── networkService.ts  # Monitorowanie sieci
├── hooks/
│   ├── useDatabase.ts     # Hook do bazy danych
│   ├── useNetworkStatus.ts # Hook stanu sieci
│   └── useSync.ts         # Hook synchronizacji
├── types/
│   └── index.ts           # Typy TypeScript
└── utils/
    ├── uuid.ts            # Generowanie UUID
    └── date.ts            # Formatowanie dat
```

---

## Model danych (SQLite)

### Tabela: receptions (odbiory)
```sql
CREATE TABLE receptions (
  id TEXT PRIMARY KEY,           -- UUID
  name TEXT NOT NULL,            -- Nazwa odbioru (np. "Mieszkanie 15A")
  address TEXT,                  -- Adres
  floor_plan_uri TEXT,           -- Ścieżka do pliku rzutu
  created_at INTEGER NOT NULL,   -- Timestamp utworzenia
  updated_at INTEGER NOT NULL,   -- Timestamp modyfikacji
  sync_status TEXT DEFAULT 'pending', -- pending | synced | error
  remote_id TEXT                 -- ID z CRM po synchronizacji
);
```

### Tabela: defects (usterki)
```sql
CREATE TABLE defects (
  id TEXT PRIMARY KEY,           -- UUID
  reception_id TEXT NOT NULL,    -- FK do odbioru
  description TEXT,              -- Opis usterki
  marker_x REAL,                 -- Pozycja X na rzucie (0-1)
  marker_y REAL,                 -- Pozycja Y na rzucie (0-1)
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  sync_status TEXT DEFAULT 'pending',
  remote_id TEXT,
  FOREIGN KEY (reception_id) REFERENCES receptions(id)
);
```

### Tabela: photos (zdjęcia)
```sql
CREATE TABLE photos (
  id TEXT PRIMARY KEY,           -- UUID
  defect_id TEXT NOT NULL,       -- FK do usterki
  uri TEXT NOT NULL,             -- Lokalna ścieżka do zdjęcia
  created_at INTEGER NOT NULL,
  sync_status TEXT DEFAULT 'pending',
  remote_id TEXT,
  FOREIGN KEY (defect_id) REFERENCES defects(id)
);
```

### Tabela: sync_queue (kolejka synchronizacji)
```sql
CREATE TABLE sync_queue (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,     -- reception | defect | photo
  entity_id TEXT NOT NULL,
  action TEXT NOT NULL,          -- create | update | delete
  created_at INTEGER NOT NULL,
  attempts INTEGER DEFAULT 0,
  last_error TEXT
);
```

---

## Główne ekrany i przepływ

### 1. Lista odbiorów (główny ekran)
- Lista wszystkich odbiorów z liczbą usterek
- FAB do tworzenia nowego odbioru
- Ikona statusu synchronizacji przy każdym odbiorze
- Wyszukiwanie/filtrowanie

### 2. Nowy odbiór
- Formularz: nazwa, adres
- Wgrywanie rzutu (PDF lub obraz) z urządzenia
- Zapis lokalny do SQLite

### 3. Szczegóły odbioru
- Informacje o odbiorze
- Miniatura rzutu z zaznaczonymi usterkami
- Lista usterek z miniaturami zdjęć
- Przycisk do dodania nowej usterki

### 4. Widok rzutu (zaznaczanie usterek)
- Pełnoekranowy widok rzutu
- Zoom i pan
- Istniejące markery usterek (klikalne)
- Długie przytrzymanie = nowa usterka w tym miejscu

### 5. Nowa usterka
- Automatycznie wypełniona pozycja z rzutu
- Pole opisu
- Przycisk do robienia zdjęć (aparat)
- Przycisk do wyboru z galerii
- Podgląd dodanych zdjęć

### 6. Ekran synchronizacji
- Status połączenia z internetem
- Liczba elementów do synchronizacji
- Przycisk "Synchronizuj teraz"
- Historia synchronizacji
- Szczegóły błędów (jeśli są)

---

## Implementacja offline-first

### Przepływ danych
1. Wszystkie operacje zapisują dane lokalnie do SQLite
2. Każda zmiana dodaje wpis do `sync_queue`
3. Zdjęcia zapisywane w `FileSystem.documentDirectory`
4. Przy synchronizacji:
   - Sprawdź połączenie z internetem
   - Pobierz elementy z `sync_queue`
   - Wyślij do CRM (endpoint do zdefiniowania)
   - Po sukcesie: usuń z kolejki, zaktualizuj `sync_status`
   - Przy błędzie: zwiększ `attempts`, zapisz `last_error`

### Przechowywanie zdjęć
```
documentDirectory/
└── defect_photos/
    └── {defect_id}/
        ├── {photo_id}_original.jpg
        └── {photo_id}_thumbnail.jpg
```

---

## Komendy inicjalizacji

```bash
# 1. Utworzenie projektu Expo
npx create-expo-app@latest defect-tracker --template tabs

# 2. Instalacja zależności
cd defect-tracker
npx expo install expo-sqlite expo-file-system expo-camera expo-image-picker \
  expo-document-picker @react-native-community/netinfo \
  react-native-gesture-handler react-native-reanimated \
  react-native-pdf react-native-blob-util

npm install zustand uuid
npm install -D @types/uuid
```

---

## Etapy implementacji

### Etap 1: Podstawy projektu
- [ ] Inicjalizacja projektu Expo (komenda powyżej)
- [ ] Struktura katalogów src/
- [ ] Konfiguracja Expo Router (już w template)
- [ ] Schemat SQLite + inicjalizacja bazy

### Etap 2: Moduł odbiorów
- [ ] Model danych odbiorów
- [ ] Ekran listy odbiorów
- [ ] Formularz nowego odbioru
- [ ] Wgrywanie rzutów (document picker)
- [ ] Szczegóły odbioru

### Etap 3: Widok rzutu
- [ ] Komponent wyświetlający rzut (obraz/PDF)
- [ ] Zoom i pan gesturami
- [ ] Dodawanie markerów (długie przytrzymanie)
- [ ] Wyświetlanie istniejących markerów

### Etap 4: Moduł usterek
- [ ] Model danych usterek
- [ ] Formularz nowej usterki
- [ ] Integracja z aparatem
- [ ] Wybór zdjęć z galerii
- [ ] Przechowywanie zdjęć lokalnie
- [ ] Lista usterek w odbiorze

### Etap 5: Synchronizacja
- [ ] Monitorowanie stanu sieci
- [ ] Kolejka synchronizacji
- [ ] Ekran synchronizacji z UI
- [ ] Stub API (przygotowany na CRM)
- [ ] Obsługa błędów i retry

### Etap 6: Polish
- [ ] Stylowanie UI
- [ ] Loading states
- [ ] Error handling
- [ ] Testy podstawowe

---

## Pliki do utworzenia (kluczowe)

1. `app.json` - konfiguracja Expo
2. `src/database/schema.ts` - schemat SQLite
3. `src/database/queries.ts` - operacje CRUD
4. `src/stores/receptionStore.ts` - stan odbiorów
5. `src/stores/defectStore.ts` - stan usterek
6. `src/components/FloorPlanViewer.tsx` - widok rzutu
7. `src/services/fileService.ts` - obsługa plików
8. `src/services/syncService.ts` - synchronizacja

---

## Weryfikacja

### Uruchomienie
```bash
cd defect-tracker
npx expo start
# Skanuj QR kod aplikacją Expo Go (Android) lub kamerą (iOS)
```

### Testy manualne
1. **Offline**: Tryb samolotowy → dodaj odbiór → dodaj usterkę ze zdjęciem → zamknij/otwórz apkę
2. **Rzuty**: Wgraj PDF i obraz → sprawdź zoom/pan → dodaj marker
3. **Sync**: Włącz internet → sprawdź licznik w zakładce synchronizacji

### Type check
```bash
npx tsc --noEmit
```
