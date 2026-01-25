# Instrukcje deweloperskie - Odbiory Offline

## Szybki start

### Uruchomienie aplikacji na telefonie

1. **Otwórz Terminal** i wpisz:
```bash
cd ~/Desktop/claude/apkaodbiory/app && npx expo start
```

2. **Na iPhone:**
   - Otwórz aplikację **Aparat**
   - Skieruj na **kod QR** wyświetlony w terminalu
   - Kliknij powiadomienie - otworzy się Expo Go

3. **Upewnij się**, że telefon jest w tej samej sieci WiFi co komputer

### Zatrzymanie serwera
- Naciśnij `Ctrl+C` w terminalu

### Skróty klawiszowe w terminalu Expo
- `c` - pokaż ponownie kod QR
- `r` - reload aplikacji
- `m` - menu deweloperskie
- `j` - debugger

---

## Co działa (przetestowane)

### Tworzenie odbioru
- Formularz z nazwą i adresem
- Wybór rzutu lokalu (obraz)
- Klawiatura nie zakrywa formularza
- Przycisk "Utwórz odbiór" zawsze widoczny

### Ekran rzutu lokalu (floor-plan)
- **Nawigacja:** przyciski X (zamknij) i "Gotowe" w nagłówku
- **Zoom:** przyciski +/- w pasku narzędzi oraz pinch dwoma palcami
- **Przesuwanie:** działa po powiększeniu (scale > 1x)
- **Dodawanie usterek:** przytrzymaj palec 0.6s w miejscu - wibracja potwierdza
- **Reset:** przycisk resetuje zoom i pozycję
- **Ograniczenia:** obraz nie ucieka poza obszar, zoom 1x-4x

### Tworzenie usterki
- Formularz z opisem
- Dodawanie zdjęć z aparatu lub galerii
- Pozycja markera zapisywana z rzutu
- Klawiatura nie zakrywa formularza

---

## Struktura projektu

```
app/
├── app/                    # Ekrany (expo-router)
│   ├── (tabs)/            # Główne taby (lista, sync, ustawienia)
│   ├── reception/         # Ekrany odbiorów
│   │   ├── new.tsx        # Nowy odbiór
│   │   └── [id].tsx       # Szczegóły odbioru
│   ├── defect/            # Ekrany usterek
│   │   ├── new.tsx        # Nowa usterka
│   │   └── [id].tsx       # Szczegóły usterki
│   └── floor-plan/        # Rzut lokalu z markerami
│       └── [id].tsx
├── src/
│   ├── components/        # Komponenty UI
│   ├── stores/            # Zustand stores (stan aplikacji)
│   ├── database/          # SQLite queries
│   ├── services/          # Serwisy (pliki, sync)
│   ├── hooks/             # Custom hooks
│   ├── constants/         # Kolory, spacing
│   └── utils/             # Pomocnicze funkcje
└── package.json
```

---

## Najważniejsze pliki

| Plik | Opis |
|------|------|
| `app/_layout.tsx` | Główny layout, konfiguracja Stack |
| `app/floor-plan/[id].tsx` | Rzut z gestami (zoom, pan, long press) |
| `src/stores/receptionStore.ts` | Stan odbiorów |
| `src/stores/defectStore.ts` | Stan usterek |
| `src/database/queries.ts` | Operacje na bazie SQLite |
| `src/services/fileService.ts` | Obsługa zdjęć i plików |
| `src/utils/uuid.ts` | Generowanie ID (expo-crypto) |

---

## Rozwiązane problemy

### 1. crypto.getRandomValues() not supported
- **Przyczyna:** Biblioteka `uuid` nie działa w React Native
- **Rozwiązanie:** Zamieniono na `expo-crypto` w `src/utils/uuid.ts`
- **Kod:**
  ```typescript
  import * as Crypto from 'expo-crypto';
  export const generateId = (): string => Crypto.randomUUID();
  ```

### 2. Klawiatura zakrywa formularz
- **Przyczyna:** `position: absolute` na przycisku zapisu
- **Rozwiązanie:** Dodano `KeyboardAvoidingView` i przeniesiono przycisk do ScrollView
- **Pliki:** `reception/new.tsx`, `defect/new.tsx`

### 3. Brak nawigacji na ekranie rzutu
- **Przyczyna:** Brak przycisków zamknięcia
- **Rozwiązanie:** Dodano nagłówek z X i "Gotowe", footer z "Zakończ"

### 4. Gesty na rzucie nie działały
- **Przyczyna:** react-native-reanimated/worklets konflikt wersji z Expo Go
- **Rozwiązanie:** Usunięto reanimated, użyto wbudowanego `Animated` API z React Native + `PanResponder`

### 5. Przesuwanie zbyt szybkie, obraz uciekał
- **Rozwiązanie:**
  - Dodano `PAN_SPEED = 0.6` (60% prędkości)
  - Dodano `clampTranslation()` ograniczającą ruch do granic

### 6. Przypadkowe dodawanie usterek przy tapnięciu
- **Rozwiązanie:** Zmieniono na long press (600ms) z wibracją jako potwierdzenie

---

## Testowanie

### Na prawdziwym urządzeniu (zalecane)
```bash
cd app && npx expo start
# Zeskanuj QR aparatem
```

### W przeglądarce (ograniczone)
```bash
cd app && npx expo start --web
```

### Na emulatorze Android (wymaga Android Studio)
```bash
cd app && npx expo start --android
```

### Na symulatorze iOS (wymaga pełnego Xcode)
```bash
cd app && npx expo start --ios
```

---

## Częste problemy

### Expo Go nie widzi serwera
- Sprawdź czy telefon jest w tej samej sieci WiFi
- Użyj tunelu: `npx expo start --tunnel` (wymaga @expo/ngrok)

### Błąd przy instalacji pakietów
Użyj flagi:
```bash
npm install PAKIET --legacy-peer-deps
```

### Aplikacja się nie odświeża
- Potrząśnij telefonem i wybierz "Reload"
- Lub naciśnij `r` w terminalu

### Metro bundler error / cache issues
```bash
cd app && rm -rf node_modules .expo && npm install --legacy-peer-deps && npx expo start --clear
```

---

## Przydatne komendy

```bash
# Instalacja zależności
cd app && npm install --legacy-peer-deps

# Uruchomienie serwera
npx expo start

# Czyszczenie cache
npx expo start --clear

# Pełny reset
rm -rf node_modules .expo && npm install --legacy-peer-deps && npx expo start --clear

# Sprawdzenie wersji pakietów
npx expo-doctor
```

---

## Zależności kluczowe

| Pakiet | Wersja | Opis |
|--------|--------|------|
| expo | ~54.0.31 | Framework |
| expo-crypto | ~15.0.8 | UUID generation |
| expo-sqlite | ~16.0.10 | Lokalna baza danych |
| expo-image-picker | ~17.0.10 | Wybór zdjęć |
| react-native-gesture-handler | ~2.28.0 | Gesty (tylko GestureHandlerRootView) |
| zustand | ^5.0.10 | State management |

**Uwaga:** Nie używamy `react-native-reanimated` ani `react-native-worklets` - powodują konflikty z Expo Go.
