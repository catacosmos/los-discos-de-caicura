let vinilos = [];
const searchInput = document.getElementById("search-input");
const btnBorrarBusqueda = document.getElementById("btn-borrar-busqueda");
const btnToggle = document.getElementById("btn-toggle-filtros");
const panelFiltros = document.getElementById("filtros-panel");
const filterDecada = document.getElementById("filter-decada");
const filterGenero = document.getElementById("filter-genero");
const sortSelect = document.getElementById("sort-select");
const limpiarContainer = document.getElementById("limpiar-container");

function normalizarTexto(texto) {
  return texto
    .toLowerCase() 
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "") 
    .replace(/[^a-z0-9]/g, ""); 
}

async function cargarData() {
  try {
    const response = await fetch("data/vinilos.json?v=ediciones-2026-12");
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    vinilos = await response.json();
    
    vinilos = vinilos.map(v => {
      const anioOrigen = parseInt(v.año_original || v.año) || 0;
      const decadaCalculada = anioOrigen > 0 ? `${Math.floor(anioOrigen / 10) * 10}s` : 'Desconocida';

      return {
        ...v,
        año_original: anioOrigen,
        año_edicion: v.año_edicion === null
          ? null
          : parseInt(v.año_edicion || v["año edición"]) || anioOrigen,
        decada: decadaCalculada
      };
    });

    cargarFiltros();
    aplicarFiltros();
  } catch (e) {
    console.error("Error cargando el JSON:", e);
    document.getElementById("vinilos-container").innerHTML = "<p style='color:red; text-align:center'>Error cargando datos. Revisa la consola (F12).</p>";
  }
}

function mostrarVinilos(lista) {
  const container = document.getElementById("vinilos-container");
  const contador = document.getElementById("contador-vinilos"); 
  container.innerHTML = "";

  if (contador) {
    contador.textContent = `Mostrando ${lista.length} disco${lista.length !== 1 ? 's' : ''}`;
  }

  if (lista.length === 0) {
    container.innerHTML = `
      <div class="no-results">
        <p>No se encontraron vinilos que coincidan...</p>
        <span>¡Prueba con otro filtro o artista!</span>
      </div>
    `;
    return;
  }

  lista.forEach((v) => {
    const div = document.createElement("div");
    div.classList.add("vinilo-card");
    div.onclick = () => abrirModal(v);

    const anioMostrar = v.año_original || "N/A";

    div.innerHTML = `
        <img src="${v.portada}" alt="${v.titulo}" onerror="this.onerror=null; this.src='images/default-vinyl.png';">
        <h3>${v.titulo}</h3>
        <p><strong>${v.artista}</strong></p>
        <p>${anioMostrar}</p>
      `;
    container.appendChild(div);
  });
}

function obtenerLados(v) {
  if (v.lados) return v.lados;
  if (Array.isArray(v.canciones)) return [{ nombre: "", canciones: v.canciones }];

  return Object.entries(v)
    .filter(([clave, canciones]) =>
      Array.isArray(canciones) && /^(?:canciones (?:side|lado) .+|Bonus Track)$/.test(clave)
    )
    .map(([clave, canciones]) => ({
      nombre: clave.replace(/^canciones (?:side|lado) /, "Lado "),
      canciones
    }));
}

function abrirModal(v) {
  const modal = document.getElementById("modal-detalle");
  const content = document.getElementById("modal-body-content");

  const anioOriginal = v.año_original || "N/A";
  const anioEdicion = v.año_edicion || "N/A";
  
  const generoMostrar = Array.isArray(v.genero) ? v.genero.join(", ") : (v.genero || 'N/A');
  const tamanoMostrar = Array.isArray(v.tamano) ? v.tamano.join(", ") : (v.tamano || 'N/A');

  const listaHTML = obtenerLados(v)
    .filter(lado => lado.canciones.length > 0)
    .map(({ nombre, canciones }) => `
      ${nombre ? `<h4 class="side-title">${nombre}</h4>` : ""}
      <ul>${canciones.map(c => `<li>${c}</li>`).join("")}</ul>
    `)
    .join("") || "<p>No hay lista de canciones disponible.</p>";

  content.innerHTML = `
      <div class="modal-grid">
        <div>
          <img src="${v.portada}" alt="Portada de ${v.titulo}" onerror="this.onerror=null; this.src='images/default-vinyl.png';">
          ${v.contraportada ? `<p><a href="${v.contraportada}" target="_blank" rel="noopener">Ver contraportada del vinilo</a></p>` : ""}
        </div>
        <div>
          <h2>${v.titulo}</h2>
          <p><strong>Artista:</strong> ${v.artista}</p>
          <p><strong>Lanzamiento original:</strong> ${anioOriginal}</p>
          <p><strong>Año de esta edición:</strong> ${anioEdicion}</p>
          <p><strong>Género:</strong> ${generoMostrar}</p>
          <p><strong>Tamaño:</strong> ${tamanoMostrar}</p>
          <div class="edition-details"></div>
          <hr>
          <h3>Tracklist:</h3>
          <div class="tracklist-container">
            ${listaHTML}
          </div>
        </div>
      </div>
    `;
  
  const editionDetails = content.querySelector(".edition-details");
  for (const [label, value] of [
    ["Sello", v.sello],
    ["Número de catálogo", v.numero_catalogo],
    ["Código de barras", v.codigo_barras],
    ["Detalles de la edición", v.notas_edicion]
  ]) {
    if (!value) continue;
    const field = document.createElement("p");
    const heading = document.createElement("strong");
    heading.textContent = label + ": ";
    field.append(heading, String(value));
    editionDetails.append(field);
  }

  modal.classList.add("show");
}

document.querySelector(".close-btn").onclick = () => {
  document.getElementById("modal-detalle").classList.remove("show");
}

window.onclick = (event) => {
  const modal = document.getElementById("modal-detalle");
  if (event.target == modal) {
    modal.classList.remove("show");
  }
}

document.addEventListener('keydown', function(event) {
  const modal = document.getElementById("modal-detalle");
  if (event.key === "Escape" && modal.classList.contains("show")) {
    modal.classList.remove("show");
  }
});

function cargarFiltros() {
  const decadas = [...new Set(vinilos.map(v => v.decada))].filter(d => d !== 'Desconocida').sort();
  
  let generosRaw = [];
  vinilos.forEach(v => {
    if (Array.isArray(v.genero)) {
      generosRaw.push(...v.genero);
    } else if (v.genero) {
      generosRaw.push(v.genero);
    }
  });
  const generos = [...new Set(generosRaw)].sort();

  filterDecada.innerHTML = '<option value="">Todas las Décadas</option>';
  decadas.forEach(d => {
    filterDecada.innerHTML += `<option value="${d}">${d}</option>`;
  });

  filterGenero.innerHTML = '<option value="">Todos los Géneros</option>';
  generos.forEach(g => {
    filterGenero.innerHTML += `<option value="${g}">${g}</option>`;
  });

  filterDecada.addEventListener("change", aplicarFiltros);
  filterGenero.addEventListener("change", aplicarFiltros);
  searchInput.addEventListener("input", aplicarFiltros);
  sortSelect.addEventListener("change", aplicarFiltros); 
}

function aplicarFiltros() {
  const decadaSeleccionada = filterDecada.value;
  const generoSeleccionado = filterGenero.value;
  const palabras = searchInput.value.split(/\s+/).map(normalizarTexto).filter(Boolean);
  const sortOption = sortSelect.value;
  const hayFiltrosActivos = decadaSeleccionada !== "" || generoSeleccionado !== "";

  btnBorrarBusqueda.hidden = searchInput.value === "";
  limpiarContainer.hidden = !hayFiltrosActivos;
  btnToggle.classList.toggle("activo", hayFiltrosActivos);

  let filtrados = vinilos.filter(v => {
    const coincideDecada = decadaSeleccionada === "" || v.decada === decadaSeleccionada;
    
    const coincideGenero = generoSeleccionado === "" || 
      (Array.isArray(v.genero) ? v.genero.includes(generoSeleccionado) : v.genero === generoSeleccionado);

    const titulo = normalizarTexto(v.titulo);
    const artista = normalizarTexto(v.artista);
    const coincideTexto = palabras.every(palabra => titulo.includes(palabra) || artista.includes(palabra));

    return coincideDecada && coincideGenero && coincideTexto;
  });

  filtrados.sort((a, b) => {
    if (sortOption === "anio-asc") {
      return (a.año_original || 0) - (b.año_original || 0);
    }
    if (sortOption === "anio-desc") {
      return (b.año_original || 0) - (a.año_original || 0);
    }

    const artistaA = normalizarTexto(a.artista);
    const artistaB = normalizarTexto(b.artista);
    const tituloA = normalizarTexto(a.titulo);
    const tituloB = normalizarTexto(b.titulo);

    return artistaA.localeCompare(artistaB) || tituloA.localeCompare(tituloB);
  });

  mostrarVinilos(filtrados);
}

btnToggle.addEventListener("click", () => {
  panelFiltros.hidden = !panelFiltros.hidden;
  btnToggle.setAttribute("aria-expanded", String(!panelFiltros.hidden));
});

btnBorrarBusqueda.addEventListener("click", () => {
  searchInput.value = "";
  aplicarFiltros();
  searchInput.focus();
});

document.getElementById("btn-limpiar").addEventListener("click", () => {
  const filtroActivo = filterDecada.value ? filterDecada : filterGenero;
  filterDecada.value = "";
  filterGenero.value = "";
  aplicarFiltros();
  filtroActivo.focus();
});

const btnSubir = document.getElementById("btn-subir");
window.addEventListener("scroll", () => {
  if (document.body.scrollTop > 300 || document.documentElement.scrollTop > 300) {
    btnSubir.classList.add("show");
  } else {
    btnSubir.classList.remove("show");
  }
});
btnSubir.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

cargarData();
