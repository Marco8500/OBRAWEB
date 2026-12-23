# EVOLVE

Aplicación personal de mejora diaria: nutrición, entrenamiento, cuidado facial, presencia y comunicación.
Producto independiente de OBRAWEB, con marca propia (salvia `#A3E4C1` sobre `#111827`, Plus Jakarta Sans, iconos Lucide).

HTML, CSS y JS sin compilación. Para verla en local:

```sh
python3 -m http.server 8000 --directory evolve
```

Publicada en https://evolve.entraia.workers.dev (Worker `evolve`, aparte del de OBRAWEB). Para subir cambios:

```sh
python3 evolve/publicar.py
```

Se instala como app en móvil y ordenador, y abre sin conexión. Si se añade un archivo, apuntarlo también en `FILES` de `sw.js`.
La web no recibe datos: cada persona los tiene en su navegador. La versión de Claude y la de Cloudflare no comparten datos; se pasan con la copia de Perfil.

## Archivos

| Archivo | Qué hay |
|---|---|
| `js/data.js` | Alimentos, ejercicios, rutinas, retos y guías |
| `js/logic.js` | Plan nutricional, hábitos, rachas y estadísticas |
| `js/store.js` | Guardado: navegador y, dentro de Claude, cuenta privada |
| `js/ui.js` | Tarjetas, hojas, gráficas y calendario |
| `js/views-main.js` | Onboarding, Inicio, Hábitos, Mi evolución, Perfil |
| `js/views-body.js` | Nutrición y Entrenamiento |
| `js/views-self.js` | Cuidado, Presencia, Comunicación |
| `js/app.js` | Navegación, eventos, recordatorios y arranque |

## Reglas que no hay que romper

- Menores de 18: sin calorías, sin déficit y sin gráfica de peso (`minor()` y `hideNum()` en `logic.js`).
- El objetivo de calorías nunca baja del gasto en reposo ni de 1.500 kcal (1.300 en mujeres). Con IMC por debajo de 20 no se aplica déficit.
- Los alimentos de la lista son valores aproximados y se marcan como tales. Los exactos los crea el usuario con la etiqueta.
- La rutina de mandíbula no promete cambios en la cara: se dice en pantalla que no está demostrado.
- «Perder grasa y mantener músculo»: déficit del 18 % y 2,1 g/kg de proteína. No se ofrece a menores de 18.
- En el cuestionario, sexo: solo Hombre o Mujer (decisión de Marco).
- Color de los días: verde desde el 60 % de los hábitos (`OKDAY`), rojo por debajo; hoy nunca sale en rojo.
- Una racha perdona un día suelto.
- Las fotos de la piel solo viven en el dispositivo (IndexedDB). Los audios no se guardan.

## Pendiente

- Supabase (cuentas propias): crear un objeto como `Cloud` en `store.js`; el resto de la app no cambia.
- Avisos con la app cerrada: harían falta notificaciones push con servidor. Mientras tanto, los recordatorios se pasan al calendario con un archivo `.ics`.
- Base de datos de alimentos por código de barras: necesita una API externa.
