# Plan de la tienda Romance

## Objetivo
Que una consultora/revendedora abra un enlace, vea las piezas disponibles, seleccione producto, talla, color y cantidad, arme su sacola y envíe el pedido por WhatsApp. No es una tienda para clientas finales y no muestra precios.

## Fuente de productos
- Planilla Google Sheets: **Estoque**.
- Columnas actuales: `Nome`, `P`, `M`, `G`, `GG`, `EGG`, `U`.
- Pestañas encontradas el 22/12/2026: `01/12` (28 productos), `08/12` (19) y `21/12` (17).
- Hay 57 nombres únicos entre las tres pestañas y 7 nombres repetidos.
- Decisión de Ibrahim el 22/12/2026: combinar las tres pestañas. Los productos repetidos se unen por nombre y se suman sus cantidades por talla.

## Reglas de tallas
- Mostrar solo tallas con cantidad mayor que cero en Estoque.
- La clienta debe seleccionar una talla antes de agregar a la sacola.
- `U` se muestra como **Tamanho único**.
- La cantidad pedida no debe superar el stock registrado para esa talla.
- En la tienda pública se recomienda mostrar disponibilidad, no la cantidad exacta de stock.

## Flujo de compra
1. Clienta busca o filtra por categoría.
2. Abre el producto y ve foto, nombre y referencia si existe.
3. Selecciona talla obligatoria, color si está cargado y cantidad.
4. Agrega una o varias piezas a la sacola.
5. Completa nombre, ciudad y observaciones.
6. Envía todo por WhatsApp en un solo mensaje.
7. Mary/Ibrahim confirman disponibilidad, color, entrega y condiciones en la conversación.

## Datos que faltan en Estoque
- Foto de cada producto.
- Categoría.
- Referencia/código.
- Colores disponibles.
- Descripción breve.
- Estado visible/oculto para retirar productos sin borrarlos.

## Actualización recomendada
La tienda pública no debe leer directamente una planilla privada. El flujo seguro es:
1. Zero lee **Estoque**.
2. Genera el catálogo público sin exponer cantidades exactas.
3. Sube la actualización a GitHub.
4. GitHub Pages publica la nueva versión.

Esto puede hacerse manualmente cuando cambie el stock o programarse después de validar el proceso.

## Decisiones pendientes
- Acceso: decisión de Ibrahim el 22/12/2026, enlace único compartido solo con consultoras, sin código ni enlaces personales por ahora.
- Precios: decisión de Ibrahim el 22/12/2026, no mostrar precios porque el acceso es solo para consultoras que van a revender.
- ¿Pedir color en la tienda o combinarlo por WhatsApp?
- Número exacto de WhatsApp para pedidos.
- Fuente de fotos de productos.

## Fotos
- La última hoja de Estoque corresponde a la última carga y es la que se muestra en el enlace de Sacola Virtual enviado por Ibrahim.
- Ibrahim tiene algunas fotos en una carpeta que puede compartir.
- Objetivo: importar automáticamente las fotos del enlace de Sacola Virtual para los productos coincidentes, en lugar de descargarlas una por una.
- Las fotos importadas se guardan como asignaciones persistentes para que una nueva sincronización de Estoque no las pierda.
