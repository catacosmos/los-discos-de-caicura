# Los discos de caicura (Caicura's Vinyls)

This project is a website to help my dad organize his vinyl collection. It’s basically a digital catalog where he (and our friends and family) can easily keep track of every record he owns, search through his collection, and avoid buying duplicates when he's out shopping.

## Agregar un disco

Busca en internet la portada frontal de la misma edición del vinilo. Usa las fotos de la colección solo como referencia y las contraportadas exclusivamente para verificar las canciones y su orden por lado. La ficha muestra el artista, el lanzamiento original, el año de esta edición, el género, el tamaño y las canciones.

Guarda la portada en `images/` y agrega una entrada a la lista en [`data/vinilos.json`](data/vinilos.json). Usa la ruta relativa de la portada y un nombre de género que ya figure en el catálogo, como `Funk/Soul`. Para varios géneros, usa una lista como `["Rock", "Pop"]`.

```json
{
  "titulo": "Título del disco",
  "artista": "Nombre del artista",
  "año_original": 1980,
  "año_edicion": 2019,
  "genero": "Rock",
  "tamano": "12 pulgadas",
  "portada": "images/mi-disco.jpg",
  "lados": [
    { "nombre": "Lado A", "canciones": ["Primera canción", "Segunda canción"] },
    { "nombre": "Lado B", "canciones": ["Tercera canción"] }
  ]
}
```

Agrega los lados en el orden en que aparecen en el disco. Para una pista extra, agrega un grupo con `"nombre": "Pista extra"`. Si todavía no tienes la lista de canciones, usa `"lados": []`.
