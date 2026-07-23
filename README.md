# Juego de la Multiplicación Educativo

Aplicación educativa de multiplicaciones convertida a escritorio con Electron, lista para instalar en Windows.

Repositorio GitHub: https://github.com/nasa-cell/juego-de-la-multiplicaci-n

## Contenido

- `index.html`: juego principal con selección de tablas, ejercicios y desglose visual.
- `styles.css`: estilos globales del juego.
- `script.js`: lógica del juego, generación de preguntas y navegación entre vistas.
- `juego-avanzada/`: variante avanzada con ejercicios adicionales y navegación propia.
- `main.js`: configuración principal de Electron.
- `preload.js`: seguridad y acceso seguro a APIs del sistema.
- `release/`: instaladores y ejecutables generados para Windows.

## Cómo usar

1. Abre `index.html` en un navegador web.
2. Ingresa tu nombre y selecciona una o más tablas de multiplicar.
3. Resuelve los ejercicios siguiendo el desglose visual.
4. Usa el botón `Volver` para regresar a la pantalla anterior.

## Instalar en PC

Opción rápida:
- Descarga el instalador desde este enlace: https://drive.google.com/file/d/1b8eQUTEhl2uzCoL_BcXoyQi_OUJqar4S/view?usp=drive_link
- También puedes abrir el repositorio en GitHub y usar los archivos de la carpeta `release`.

Pasos:
1. Descarga el archivo de instalación:
   - `Juego de Multiplicación Educativo-Setup-1.0.0.exe`
   - o el ejecutable portable `Juego de Multiplicación Educativo-Portable-1.0.0.exe`
2. Ejecútalo como administrador si tu sistema lo solicita.
3. Sigue los pasos del asistente para completar la instalación.
4. El programa quedará disponible en el escritorio y en el menú Inicio.

## Ejecutar desde código

Requisitos:
- Node.js 18 o superior
- npm

Pasos:
1. Abre una terminal en la carpeta del proyecto.
2. Ejecuta:
   ```bash
   npm install
   npm start
   ```
3. La aplicación se abrirá en ventana de escritorio.

## Crear instalador

Para volver a generar los archivos de instalación:

```bash
npm run dist
```

## Desarrollo

- Edita `styles.css` para cambiar el aspecto visual.
- Modifica `script.js` para ajustar la generación de preguntas, puntuación y comportamiento.
- Agrega nuevos ejercicios o pantallas dentro de `juego-avanzada/`.

## Notas

- El proyecto está pensado para usarse como una aplicación estática sin servidor.
- La música se carga desde el archivo `fondo de musica .mp3`.
- El proyecto funciona sin conexión y conserva la lógica original del juego.
- No se modificó el contenido ni el diseño del juego original.

## Requisitos

- Navegador moderno con soporte para HTML5 y JavaScript.
