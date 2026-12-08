# KC2026 · Gallery Live (V3)
## Instalación en XAMPP
Extrae la carpeta showroom-live en C:\xampp\htdocs\kc2026. Abre http://localhost/kc2026/showroom-live/
Se mantienen intactos los 6 configuradores y sus GLB originales. Three.js 0.172.0 se carga mediante el CDN que ya usa el proyecto; el decodificador Draco se encuentra en ../ev3/jsm/libs/draco/gltf/.
## Controles
- Intro: recorrido de cámara calculado en WebGL.
- Selecciona cualquier automóvil desde la lista o tocando su geometría/hotspot; acercamiento directo vía pasillo central.
- Caminar: WASD, flechas o botones; arrastra para cambiar el ángulo visual.
- Vista de vehículo: arrastra para orbitar, rueda para acercarte, giro 360° y vista frontal.
- Vista general y recepción; alta calidad / modo ligero.
- Configurar vehículo abre el showroom individual original.
## Modelos
Se conservaron los GLB auténticos con un trim: EV3 017GTL, EV4 328, EV5 GTL002, EV9 H860, PV5 ZT654 y Seltos XLine. Se podaron nodos y materiales inutilizados, simplificó geometría con meshoptimizer y se exportó Draco. Las texturas principales se conservan hasta 1024px, detalles secundarios de EV5 (frenos, tornillos, etc.) hasta 256px. El techo y pintura del EV4 son Yacht Blue. Se conservan mapas y PBR; la iluminación de exposición es independiente de cada configurador. El showroom no permite abrir puertas o cambiar trims: esas funciones permanecen en sus configuradores.
## Validación
El tamaño de los archivos se registra en assets/manifest.json. Los modelos fueron procesados con glTF Transform 4.3.0 y la sintaxis JS fue comprobada. La comprobación visual en navegador del entorno temporal quedó bloqueada por un timeout de conexión; revisar visualmente en XAMPP antes de usar en producción. La simplificación es con pérdida y puede disminuir detalles a distancia extrema.
