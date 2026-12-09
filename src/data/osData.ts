export interface OsFamilyEntry {
  id: 'android' | 'ios' | 'windows' | 'macos' | 'linux' | 'other';
  name: string;
  tagline: string;
  overview: string;
  architectures: string[];
  versions: {
    version: string;
    releaseYear: string;
    status: 'Vigente' | 'Mantenimiento' | 'Fin de soporte (EOL)';
    notes: string;
  }[];
  skinsOrEditions: {
    name: string;
    vendor: string;
    details: string;
  }[];
  diagnosticsAndRecovery: {
    title: string;
    procedure: string;
    caution?: string;
  }[];
  commonErrors: {
    code: string;
    meaning: string;
    firstCheck: string;
  }[];
  officialDocs: string[];
}

export const OS_LIBRARY_DATA: OsFamilyEntry[] = [
  {
    id: 'android',
    name: 'Android',
    tagline: 'Sistema operativo móvil basado en kernel Linux y proyecto AOSP',
    overview:
      'Plataforma dominante en telefonía, tablets, televisores y sistemas embebidos. Incluye particiones A/B (Seamless Updates), Project Treble (separación vendor/system) y verificación de arranque AVB 2.0.',
    architectures: ['ARM64-v8a (AArch64)', 'ARMv7 (armeabi-v7a en equipos antiguos)', 'x86_64 (emuladores/ChromeOS)'],
    versions: [
      { version: 'Android 15 (API 35)', releaseYear: '2024', status: 'Vigente', notes: 'Soporte mejorado de páginas de 16 KB, Private Space y gestión energética adaptativa.' },
      { version: 'Android 14 (API 34)', releaseYear: '2023', status: 'Vigente', notes: 'Bloqueo de apps antiguas (< API 23), mejoras en salud de batería y Ultra HDR.' },
      { version: 'Android 13 (API 33)', releaseYear: '2022', status: 'Mantenimiento', notes: 'Permisos granulares multimedia, Material You extendido.' },
      { version: 'Android 12 (API 31/32)', releaseYear: '2021', status: 'Mantenimiento', notes: 'Generic Kernel Image (GKI) y rediseño Material You.' },
      { version: 'Android 10 / 11', releaseYear: '2019–2020', status: 'Fin de soporte (EOL)', notes: 'Particiones dinámicas (super partition) introducidas en Android 10.' },
      { version: 'Android 8 Oreo / 9 Pie', releaseYear: '2017–2018', status: 'Fin de soporte (EOL)', notes: 'Inicio de Project Treble (Android 8).' },
    ],
    skinsOrEditions: [
      { name: 'One UI (5.x / 6.x / 7)', vendor: 'Samsung', details: 'Requiere Odin / Samsung Smart Switch; verificación Knox y binario de bootloader (SW REV) que impide downgrade.' },
      { name: 'HyperOS / MIUI', vendor: 'Xiaomi / Redmi / POCO', details: 'Fastboot / Mi Flash; bootloader bloqueado por defecto; cuenta Mi requerida en modo EDL autorizado.' },
      { name: 'ColorOS / OxygenOS / Realme UI', vendor: 'OPPO / OnePlus / Realme', details: 'Unificados en base de código común; recuperación mediante OTA local o servicio autorizado MSM/Oplus.' },
      { name: 'MyUX / Hello UI', vendor: 'Motorola', details: 'Cercano a AOSP; herramienta oficial Rescue and Smart Assistant (RSA) / Software Fix.' },
      { name: 'MagicOS / EMUI', vendor: 'Honor / Huawei', details: 'Huawei HiSuite para restauración oficial; variantes sin GMS en equipos Huawei posteriores a 2019.' },
    ],
    diagnosticsAndRecovery: [
      {
        title: 'Diagnóstico por ADB y Logcat',
        procedure: 'Conectar con Depuración USB autorizada: verificar estado con `adb devices`, capturar errores de arranque o cierres de apps con `adb logcat -b crash` y verificar particiones/propiedades con `adb shell getprop`.',
      },
      {
        title: 'Modo Recovery / Fastboot / Download',
        procedure: 'Diferenciar entre fallo de sistema (/system /super), corrupción de /userdata (bootloop tras logo) o daño físico de memoria UFS/eMMC (fallos de montaje en Recovery).',
        caution: 'No intentar flashear firmware sin verificar el código exacto de modelo, región y versión binaria de bootloader.',
      },
    ],
    commonErrors: [
      { code: 'dm-verity corruption', meaning: 'Integridad criptográfica de partición del sistema alterada o memoria flash con sectores dañados.', firstCheck: 'Verificar si hubo actualización interrumpida o fallo de lectura en eMMC/UFS.' },
      { code: 'Error 9008 (Qualcomm EDL)', meaning: 'Dispositivo atrapado en Emergency Download Mode sin cargar bootloader primario.', firstCheck: 'Comprobar consumo de corriente, integridad de memoria UFS/eMMC o PMIC antes de asumir fallo solo de software.' },
      { code: 'FRP Lock', meaning: 'Factory Reset Protection activo por cuenta de Google tras borrado desde Recovery.', firstCheck: 'Solicitar credenciales legítimas al propietario del equipo.' },
    ],
    officialDocs: ['source.android.com (AOSP Architecture)', 'developer.android.com (ADB & Fastboot)'],
  },
  {
    id: 'ios',
    name: 'iOS / iPadOS',
    tagline: 'Sistema operativo propietario de Apple con Secure Enclave y firma criptográfica',
    overview:
      'Sistema fuertemente acoplado al hardware mediante Secure Enclave (SEP), verificación criptográfica de componentes emparejados (Face ID, Touch ID, batería, pantalla según versión) y restauración exclusivamente con firmware firmado (IPSW).',
    architectures: ['ARM64 / ARM64e (Apple Silicon serie A y M)'],
    versions: [
      { version: 'iOS 18', releaseYear: '2024', status: 'Vigente', notes: 'Compatible desde iPhone XR / XS / SE 2.ª gen en adelante. Incluye Asistente de Reparación para calibración de piezas.' },
      { version: 'iOS 17', releaseYear: '2023', status: 'Mantenimiento', notes: 'Compatible desde iPhone XR / XS en adelante.' },
      { version: 'iOS 16', releaseYear: '2022', status: 'Fin de soporte (EOL)', notes: 'Última versión para iPhone 8, 8 Plus y iPhone X.' },
      { version: 'iOS 15', releaseYear: '2021', status: 'Fin de soporte (EOL)', notes: 'Última versión para iPhone 6s, SE 1.ª gen y iPhone 7.' },
    ],
    skinsOrEditions: [
      { name: 'iOS', vendor: 'Apple iPhone', details: 'Emparejamiento de módulos críticos (TrueDepth/Face ID, sensor ALS, batería).' },
      { name: 'iPadOS', vendor: 'Apple iPad', details: 'Adaptado a pantallas grandes, soporte Thunderbolt/USB-C y Stage Manager en chips M1/M2/M4.' },
    ],
    diagnosticsAndRecovery: [
      {
        title: 'Panic Logs (registros kernel panic)',
        procedure: 'Revisar Ajustes > Privacidad y seguridad > Análisis y mejoras > Datos de análisis buscando archivos `panic-full-*.ips`. Los códigos como `Missing sensor` (I2C/SMC) o `watchdog timeout` orientan hacia flex de carga, sensor de proximidad o líneas de alimentación.',
      },
      {
        title: 'Modo Recuperación vs. Modo DFU',
        procedure: 'Modo Recovery carga iBoot para actualizar sin borrar si es posible; Modo DFU (Device Firmware Upgrade) interactúa con SecureROM sin cargar iBoot ni iOS para restauración limpia.',
        caution: 'La restauración en DFU borra todos los datos del usuario; no es recuperable si el cliente no tiene respaldo previo.',
      },
    ],
    commonErrors: [
      { code: 'Error 4013 / 4014 (Finder / Apple Devices)', meaning: 'Fallo de comunicación USB durante restauración o reinicio de placa antes de montar NAND.', firstCheck: 'Probar cable original/puerto directo, desconectar flex de auricular/Face ID (frecuente corto en línea I2C) o diagnosticar NAND/CPU.' },
      { code: 'Error 9', meaning: 'Desconexión inesperada durante escritura en memoria NAND o pérdida de alimentación.', firstCheck: 'Revisar estado de batería, línea de alimentación de NAND o integridad del cable USB.' },
      { code: 'Error 53 / 56 (histórico)', meaning: 'Fallo de verificación de Secure Enclave / NFC / Touch ID.', firstCheck: 'Verificar integridad del flex del botón Home o módulo NFC.' },
    ],
    officialDocs: ['support.apple.com (iOS & iPadOS Compatibility)', 'Apple Platform Security Guide'],
  },
  {
    id: 'windows',
    name: 'Microsoft Windows',
    tagline: 'Familia de sistemas operativos para PC x86_64 y ARM64 (Windows 7, 8, 10 y 11)',
    overview:
      'Entorno estándar en PCs empresariales y domésticas. Desde Windows 11 exige arranque UEFI, Secure Boot y TPM 2.0 en configuraciones oficiales.',
    architectures: ['x86_64 (AMD64)', 'ARM64 (Snapdragon X / SQ)', 'x86 32-bit (solo hasta Windows 10)'],
    versions: [
      { version: 'Windows 11 (21H2 – 24H2)', releaseYear: '2021–2024', status: 'Vigente', notes: 'Requiere UEFI, Secure Boot, TPM 2.0 y CPU soportada (Intel Gen 8+ / AMD Ryzen 2000+ / ARM64).' },
      { version: 'Windows 10 (22H2)', releaseYear: '2015–2022', status: 'Mantenimiento', notes: 'Soporte general finaliza en octubre de 2025 (salvo ediciones LTSC/ESU).' },
      { version: 'Windows 8 / 8.1', releaseYear: '2012–2013', status: 'Fin de soporte (EOL)', notes: 'Fin de soporte extendido en enero de 2023. Introdujo arranque rápido híbrido y soporte nativo UEFI.' },
      { version: 'Windows 7 (SP1)', releaseYear: '2009', status: 'Fin de soporte (EOL)', notes: 'Fin de soporte en enero de 2020. Sin soporte nativo NVMe ni USB 3.0 sin controladores inyectados.' },
    ],
    skinsOrEditions: [
      { name: 'Home / Pro / Enterprise / Education', vendor: 'Microsoft', details: 'Pro añade BitLocker, unión a dominio, Hyper-V y Políticas de Grupo (GPO).' },
      { name: 'LTSC (Long-Term Servicing Channel)', vendor: 'Microsoft', details: 'Diseñada para equipos industriales, médicos y quioscos con estabilidad prolongada.' },
    ],
    diagnosticsAndRecovery: [
      {
        title: 'Verificación de integridad del sistema y almacenamiento',
        procedure: 'Ejecutar en terminal con privilegios elevados: `sfc /scannow` y `DISM /Online /Cleanup-Image /RestoreHealth`. Verificar estado SMART del SSD/HDD antes de reinstalar.',
      },
      {
        title: 'Reparación de arranque UEFI (BCD)',
        procedure: 'Desde WinRE: identificar partición EFI (`diskpart` -> `list vol`) y reconstruir registros con `bcdboot C:\\Windows /s S: /f UEFI`.',
        caution: 'Si la unidad está cifrada con BitLocker, se requiere obligatoriamente la clave de recuperación de 48 dígitos antes de modificar arranque o BIOS.',
      },
    ],
    commonErrors: [
      { code: 'INACCESSIBLE_BOOT_DEVICE (BSOD)', meaning: 'El kernel no puede acceder a la partición del sistema durante el arranque.', firstCheck: 'Revisar modo SATA/NVMe en BIOS (AHCI vs RAID/VMD), salud del SSD o corrupción de controlador.' },
      { code: 'WHEA_UNCORRECTABLE_ERROR', meaning: 'Error de hardware reportado por el procesador, memoria, bus PCIe o VRM.', firstCheck: 'Revisar temperaturas, perfiles XMP/overclock, SSD NVMe y estabilidad de fuente.' },
      { code: 'CRITICAL_PROCESS_DIED', meaning: 'Fallo crítico en proceso esencial de Windows o archivo del sistema ilegible.', firstCheck: 'Comprobar sectores del disco y ejecutar SFC/DISM offline.' },
    ],
    officialDocs: ['learn.microsoft.com/windows-hardware', 'Windows Release Health'],
  },
  {
    id: 'macos',
    name: 'macOS',
    tagline: 'Sistema operativo Darwin/XNU para Mac Intel y Apple Silicon',
    overview:
      'Basado en kernel híbrido XNU y subsistema UNIX BSD. En Apple Silicon (M1–M4), el firmware iBoot, la recuperación macOS Recovery y la activación residen integrados con almacenamiento SSD soldado.',
    architectures: ['Apple Silicon (ARM64)', 'Intel x86_64 (modelos hasta 2020)'],
    versions: [
      { version: 'macOS 15 Sequoia', releaseYear: '2024', status: 'Vigente', notes: 'Soporte para Apple Silicon y últimos Intel con chip T2.' },
      { version: 'macOS 14 Sonoma', releaseYear: '2023', status: 'Vigente', notes: 'Soporte de seguridad activo.' },
      { version: 'macOS 13 Ventura', releaseYear: '2022', status: 'Mantenimiento', notes: 'Reestructuración de Ajustes del Sistema.' },
      { version: 'macOS 12 Monterey / 11 Big Sur', releaseYear: '2020–2021', status: 'Fin de soporte (EOL)', notes: 'Transición inicial a Apple Silicon (M1).' },
    ],
    skinsOrEditions: [
      { name: 'macOS Apple Silicon', vendor: 'Apple', details: 'Botón de encendido mantenido para Startup Options; modo DFU mediante Apple Configurator para revivir/restaurar firmware SOC/iBoot.' },
      { name: 'macOS Intel (T2 / Legacy)', vendor: 'Apple', details: 'Restablecimiento de SMC y NVRAM aplicable solo a equipos Intel.' },
    ],
    diagnosticsAndRecovery: [
      {
        title: 'Apple Diagnostics y Apple Configurator (Revive / Restore)',
        procedure: 'En Mac con fallo de puente T2 o Apple Silicon sin video pero detectado por USB-C, usar otro Mac con Apple Configurator en puerto DFU designado: "Revive" repara firmware sin borrar datos; "Restore" borra todo.',
        caution: 'Comprobar siempre cuál es el puerto USB-C designado como DFU según el modelo exacto AXXXX.',
      },
    ],
    commonErrors: [
      { code: 'Carpeta con signo de interrogación', meaning: 'No se encuentra volumen de arranque válido.', firstCheck: 'Verificar en Utilidad de Discos si el SSD es detectado (en Intel puede ser fallo de flex o SSD; en Apple Silicon fallo de alimentación NAND).' },
      { code: 'Signo de exclamación en círculo (Apple Silicon)', meaning: 'Fallo de integridad de firmware SOC / iBoot.', firstCheck: 'Intentar Revive vía Apple Configurator desde puerto DFU.' },
    ],
    officialDocs: ['support.apple.com/guide/apple-configurator-mac', 'Apple Platform Security'],
  },
  {
    id: 'linux',
    name: 'GNU/Linux',
    tagline: 'Sistemas de kernel monolítico modular para servidores, estaciones y embebidos',
    overview:
      'Base de infraestructura empresarial, estaciones de ingeniería y dispositivos embebidos (routers, Smart TV, consolas portátiles). Diagnóstico altamente transparente mediante logs de kernel y herramientas de sistema.',
    architectures: ['x86_64', 'ARM64 / ARMhf', 'RISC-V'],
    versions: [
      { version: 'Kernel 6.12 LTS / 6.6 LTS', releaseYear: '2023–2024', status: 'Vigente', notes: 'Ramas de soporte extendido usadas en Debian, Ubuntu LTS y sistemas embebidos.' },
      { version: 'Ubuntu 24.04 LTS / 22.04 LTS', releaseYear: '2022–2024', status: 'Vigente', notes: 'Amplia compatibilidad de hardware y soporte de actualizaciones de firmware LVFS.' },
      { version: 'Debian 12 Bookworm', releaseYear: '2023', status: 'Vigente', notes: 'Estabilidad estándar con firmware non-free integrado en instalador.' },
    ],
    skinsOrEditions: [
      { name: 'Distribuciones Desktop (Ubuntu, Fedora, Debian, Arch)', vendor: 'Comunidad / Canonical / Red Hat', details: 'Uso de systemd, journalctl, NetworkManager y PipeWire.' },
      { name: 'Linux Embebido (Buildroot / Yocto / OpenWrt)', vendor: 'Varios OEM', details: 'Presente en equipos de red, audio conectado, Smart TV y sistemas industriales.' },
    ],
    diagnosticsAndRecovery: [
      {
        title: 'Inspección de hardware y bus PCI/USB',
        procedure: 'Usar `dmesg -T --level=err,warn` para errores de hardware/kernel, `lspci -nnk` y `lsusb` para detectar controladores sin driver o desconexiones físicas de bus, y `smartctl -a /dev/nvme0n1` para salud de almacenamiento.',
      },
    ],
    commonErrors: [
      { code: 'I/O error, dev nvme0n1 / sda', meaning: 'Fallo de lectura/escritura físico o de bus hacia la unidad de almacenamiento.', firstCheck: 'Revisar temperatura, conector M.2/SATA y valores SMART antes de intentar fsck.' },
      { code: 'Kernel Panic - not syncing: VFS', meaning: 'No se pudo montar el sistema de archivos raíz o initramfs corrupto.', firstCheck: 'Arrancar desde Live USB para inspeccionar particiones y regenerar initramfs/GRUB.' },
    ],
    officialDocs: ['kernel.org/doc', 'wiki.archlinux.org', 'fwupd.org'],
  },
  {
    id: 'other',
    name: 'Otros sistemas relevantes',
    tagline: 'ChromeOS, RTOS embebidos y firmwares de consolas/Smart TV',
    overview:
      'Incluye ChromeOS (Chromebooks con verificación criptográfica y ChromeOS Flex), sistemas de Smart TV (webOS, Tizen, Google TV), WatchOS/WearOS y RTOS en microcontroladores.',
    architectures: ['x86_64', 'ARM64', 'ARM Cortex-M / Xtensa (RTOS)'],
    versions: [
      { version: 'ChromeOS (canal estable)', releaseYear: 'Continuo', status: 'Vigente', notes: 'Cada Chromebook tiene fecha AUE (Auto Update Expiration) documentada por Google.' },
      { version: 'Tizen OS / webOS', releaseYear: 'Continuo', status: 'Vigente', notes: 'Sistemas Linux propietarios en Smart TV Samsung y LG.' },
    ],
    skinsOrEditions: [
      { name: 'FreeRTOS / Zephyr RTOS', vendor: 'Código abierto', details: 'Común en periféricos, controladores embebidos, cargadores inteligentes y wearables.' },
    ],
    diagnosticsAndRecovery: [
      {
        title: 'Recuperación de ChromeOS',
        procedure: 'Combinación Esc + Refresh + Power para entrar en modo de recuperación y restaurar mediante memoria USB creada con Chromebook Recovery Utility.',
      },
    ],
    commonErrors: [
      { code: 'Chrome OS is missing or damaged', meaning: 'Fallo de verificación de arranque o daño en almacenamiento eMMC.', firstCheck: 'Pulsar Tab en la pantalla de error para leer el `recovery_reason` exacto.' },
    ],
    officialDocs: ['support.google.com/chromebook', 'zephyrproject.org'],
  },
];
