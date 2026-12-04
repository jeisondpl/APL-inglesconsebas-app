# Traspaso al Mac: primera build de iOS (IPA para Sebas)

> Escrito el 2026-12-04 desde la máquina Windows para la sesión de Claude Code que se abra en el Mac.
> Al terminar, actualiza este archivo (o bórralo) y quita los «Pendiente sin Mac» de `CLAUDE.md`,
> `README.md` y `docs/`.

## Objetivo

Compilar la app en iOS por primera vez y hacer llegar una build instalable al iPhone de Sebastián.
Hasta hoy la app solo se ha compilado y probado en Android (builds 1 a 5 por Firebase App
Distribution). En iOS **nunca** se ha hecho `pod install` ni se ha compilado: los cambios nativos de
iOS (splash, fuentes, `SceneDelegate`, permisos de `Info.plist`) están escritos pero sin probar.

## Estado al 2026-12-04

- **Rama**: `chore/ios-mac`. Sale de `fix/hallazgos-moto-g77`, que tiene 2 commits que aún no están en
  `main`: `cfc6504` (un PIN incorrecto ya no cierra la app) y `e9de203` (ignorar credenciales de
  Firebase). Compila desde esta rama, no desde `main`.
- **Backend**: la app va contra la copia de Leap en el VPS, `https://api-sebas.alojateconlivic.com/api`.
  No usar producción (Hostinger de Sebas). Ahí corre el seed de prueba: `yggodguz`/`2905` (admin),
  `meli`/`1111` (profe), `ana`/`1234` (estudiante).
- **Cuenta de Apple**: **sin definir**. La tarjeta APP-01 del tablero #4 (D-U-N-S y Apple Developer de
  INGLÉS CON SEBAS S.A.S.) seguía pendiente el 30-nov. Es lo primero que hay que preguntar (paso 0).
- **Push en iOS**: no hay `GoogleService-Info.plist` ni clave APNs. La app arranca igual, sin push
  (`FirebasePushAdapter` responde `no_disponible`). La primera build va sin push.
- **Google Sign-In**: sin client IDs el botón no aparece. No hay nada que hacer para la primera build.

## Paso 0 · Preguntar al usuario con qué cuenta de Apple se firma

| Ruta | Necesita | Cómo le llega a Sebas |
|---|---|---|
| **A. TestFlight** (recomendada) | Apple Developer de pago (USD 99/año) y la app creada en App Store Connect | Sebas instala TestFlight y acepta la invitación por correo. Como usuario de App Store Connect (tester interno) no hay revisión; como tester externo, la primera build pasa la revisión beta (≈ 1 día). |
| **B. Ad Hoc + Firebase App Distribution** | Cuenta de pago y el UDID del iPhone de Sebas en el perfil | Igual que en Android (grupo `sebastian`): Sebas registra su iPhone desde la invitación, se recompila con su UDID y luego instala. Son dos vueltas. |
| **C. Apple ID gratis** | Nada | **No se puede enviar a Sebas.** Solo se instala por cable en un iPhone conectado a este Mac y caduca a los 7 días. Sirve para probar. |

**El bundle ID `com.inglesconsebas.app` es permanente y debe quedar en la cuenta de la S.A.S.** Un
identificador registrado en un equipo de Apple queda bloqueado para los demás equipos. Si se firma con
otra cuenta (la personal de Jeison o un Apple ID gratis), **no registres `com.inglesconsebas.app`**:
usa un sufijo solo para pruebas, por ejemplo `com.inglesconsebas.app.pruebas`, pasado como argumento a
`xcodebuild` (`PRODUCT_BUNDLE_IDENTIFIER=…`) y sin commitearlo. Confírmalo antes con el usuario.

## Paso 1 · Preparar el Mac

- **Xcode**: la versión que pidan las release notes de React Native 0.88.1. Abrirlo una vez, aceptar la
  licencia e instalar la plataforma iOS y un simulador.
- **Node ≥ 22.11**, **Ruby** con `bundler` (el `Gemfile` fija CocoaPods) y Watchman (opcional).
- **GitHub**: el repo es de `jeisondpl`. `gh auth login` con esa cuenta. El cambio de cuenta que se
  hace en Windows (`apartamentoslivic-ai` ↔ `jeisondpl`) no aplica aquí, salvo que el Mac tenga otra
  cuenta activa.
- Si Node viene de nvm o fnm, crear `ios/.xcode.env.local` (ignorado por git) con
  `export NODE_BINARY=$(command -v node)`; si no, la fase «Bundle React Native code» no encuentra Node.

```
git clone https://jeisondpl@github.com/jeisondpl/APL-inglesconsebas-app.git
cd APL-inglesconsebas-app
git checkout chore/ios-mac
npm ci
```

## Paso 2 · Crear `.env` (está en `.gitignore`)

`react-native-config` lee `.env` también en iOS. Crear `.env` en la raíz con este contenido (es el
`.env.demo` de Windows; no tiene secretos):

```
API_URL=https://api-sebas.alojateconlivic.com/api
APP_ENV=dev
GOOGLE_WEB_CLIENT_ID=
GOOGLE_IOS_CLIENT_ID=
GOOGLE_SIMULADO_CORREO=
WEB_URL=
```

`GOOGLE_SIMULADO_CORREO` debe quedar vacío en la build para Sebas.

## Paso 3 · Pods

```
cd ios
bundle install
bundle exec pod install
```

- Es la primera vez: espera errores. El más probable es **React Native Firebase**, cuya documentación
  pide en el `Podfile` `use_frameworks! :linkage => :static` y `$RNFirebaseAsStaticFramework = true`.
  Hoy el `Podfile` solo activa frameworks con la variable `USE_FRAMEWORKS`. Si hace falta, déjalo fijo
  en el `Podfile` y comprueba que reanimated, worklets, nitro-sound y el resto siguen compilando.
- Si un pod exige un `IPHONEOS_DEPLOYMENT_TARGET` mayor que 15.1, súbelo y anótalo aquí.
- Commitea `ios/Podfile.lock` (y el `Podfile` si cambió). `ios/Pods/` está ignorado.

## Paso 4 · Compilar y probar en el simulador

`npm run ios`, o abrir `ios/InglesConSebas.xcworkspace` (nunca el `.xcodeproj`).

Lo que nunca se ha visto en iOS y hay que revisar:

- el splash (`BootSplash.storyboard`) y que se oculta al cargar la navegación;
- las fuentes Nohemi y DM Sans (si salen las del sistema, revisa `UIAppFonts` y que el archivo se
  llame como su nombre PostScript);
- en el `project.pbxproj`, las referencias de las fuentes que `react-native-asset` dejó con
  `fileEncoding = undefined` (pendiente de F1-01b): normalizarlas en Xcode;
- login con usuario y PIN contra el VPS, y que la sesión sobrevive a cerrar y abrir (Keychain);
- Face ID (simulador: Features → Face ID → Enrolled);
- chat con foto (cámara o galería) y nota de voz (micrófono, `react-native-nitro-sound`);
- animaciones de reanimated (onboarding, teclado del PIN) y el tema claro y oscuro.

Si algo de esto falla, arréglalo con un commit por cambio antes de firmar.

## Paso 5 · Firmar y generar la IPA

- Xcode → target `InglesConSebas` → Signing & Capabilities → Team, con firma automática. Si es la cuenta
  de la S.A.S., commitea su `DEVELOPMENT_TEAM` en el proyecto (el Team ID no es secreto).
- `MARKETING_VERSION` = la versión de `package.json` (0.1.0). Sube `CURRENT_PROJECT_VERSION` en cada
  subida: TestFlight rechaza un número de build repetido.
- Lo más simple es Xcode → Product → Archive → Organizer → **Distribute App**. Por línea de comandos:

```
cd ios
xcodebuild -workspace InglesConSebas.xcworkspace -scheme InglesConSebas -configuration Release \
  -destination 'generic/platform=iOS' -archivePath build/InglesConSebas.xcarchive \
  DEVELOPMENT_TEAM=<TEAM_ID> -allowProvisioningUpdates archive
xcodebuild -exportArchive -archivePath build/InglesConSebas.xcarchive \
  -exportOptionsPlist ExportOptions.plist -exportPath ../dist/ios -allowProvisioningUpdates
```

  `ExportOptions.plist` lleva `method` (`app-store-connect` para la ruta A, `release-testing` para la
  B; en Xcode antiguos, `ad-hoc`), `teamID` y `signingStyle` = `automatic`.
- **Ruta A**: Organizer → TestFlight & App Store (o la app Transporter con el `.ipa`). Luego, en App
  Store Connect → TestFlight, añadir a Sebas como tester.
- **Ruta B**: registrar la app iOS en el proyecto de Firebase `ingles-con-sebas-platform` y subir el
  `.ipa` a App Distribution, grupo `sebastian`.

`*.ipa`, `build/` y `dist/` ya están en `.gitignore`.

## Paso 6 · Cerrar

- Commits pequeños, Conventional Commits en español (commitlint: líneas del cuerpo de ≤ 100
  caracteres). Por ejemplo `chore(ios): pod install y Podfile.lock`.
- Actualizar los «Pendiente sin Mac» de `CLAUDE.md`, `README.md` y `docs/DISTRIBUCION.md` (sección iOS)
  con lo que se hizo y lo que quedó.
- Push y PR solo con el OK del usuario.
- Tablero #4 (MCP `apl-tareas`, si está configurado en el Mac; si no, se hace desde Windows): comentar
  en **H-S2** la build de iOS y cómo le llegó a Sebas, y en **APP-01** el estado de la cuenta de Apple.
- Mensaje a Sebas (lo envía Jeison): cómo instalar según la ruta (TestFlight o invitación de Firebase)
  y con qué usuario entrar.

## Después (no bloquea la primera IPA)

- **Push en iOS**: app iOS en Firebase → `ios/GoogleService-Info.plist` (ignorado por git); capacidades
  Push Notifications y Background Modes › Remote notifications; clave APNs `.p8` subida a Firebase;
  `FirebaseApp.configure()` en `AppDelegate.swift` solo si existe el plist, para que sin él siga
  arrancando. Ver `docs/NOTIFICACIONES.md`.
- **Google Sign-In**: `GOOGLE_IOS_CLIENT_ID` y su URL scheme (el client ID invertido) en `Info.plist`.
- **CI**: un workflow en `macos-latest` que suba a TestFlight, como `android-distribuir.yml`.
