// 1. Configuración de conexión y WhatsApp
const URL_API = "https://script.google.com/macros/s/AKfycbxQ5XnJ81qF-GYzdHcl6GYG8FNX1Wj4l3fGw7b9Ymu8IAtRwnx7z56Dsw8-d_4lV7RsRg/exec";
const NUMERO_WHATSAPP = "84267372";
const TELEFONO_WA_COMPLETO = `506${NUMERO_WHATSAPP}`;

// 2. Hero Editorial Rotativo (pausa al pasar el cursor)
(function () {
  const heroSlider = document.getElementById("heroSlider");
  if (!heroSlider) return;

  const slides = heroSlider.querySelectorAll(".hero-slide");
  const dots = heroSlider.querySelectorAll(".hero-dot");
  if (!slides.length) return;

  let indiceActual = 0;
  let intervaloHero = null;

  function mostrarSlide(nuevoIndice) {
    slides.forEach((slide, i) => {
      const esActiva = i === nuevoIndice;
      slide.classList.toggle("activa", esActiva);
      slide.setAttribute("aria-hidden", String(!esActiva));
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle("activa", i === nuevoIndice);
    });
    indiceActual = nuevoIndice;
  }

  function iniciarRotacion() {
    detenerRotacion();
    intervaloHero = setInterval(() => {
      const siguiente = (indiceActual + 1) % slides.length;
      mostrarSlide(siguiente);
    }, 8000);
  }

  function detenerRotacion() {
    if (intervaloHero) {
      clearInterval(intervaloHero);
      intervaloHero = null;
    }
  }

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const idx = Number(dot.dataset.slide);
      if (!Number.isNaN(idx)) {
        mostrarSlide(idx);
        iniciarRotacion();
      }
    });
  });

  heroSlider.addEventListener("mouseenter", detenerRotacion);
  heroSlider.addEventListener("mouseleave", iniciarRotacion);

  iniciarRotacion();
})();

// 3. Función para llevar un producto elegido al formulario de pedidos
function seleccionarProducto(nombreProducto, precioBase, porcionesSugeridas, imagenUrl = "") {
  // Auto-corrige si llegan invertidos (porciones en 2do parámetro y precio en 3ro)
  if (
    typeof precioBase === "string" &&
    /porci[oó]n/i.test(precioBase) &&
    (!porcionesSugeridas || /₡|^\d/.test(String(porcionesSugeridas).trim()))
  ) {
    const temp = precioBase;
    precioBase = porcionesSugeridas || "";
    porcionesSugeridas = temp;
  }

  const selectProducto = document.getElementById("producto");
  const inputMonto = document.getElementById("monto_estimado");
  const inputDetalles = document.getElementById("detalles");

  if (!selectProducto) {
    const params = new URLSearchParams();
    if (nombreProducto) params.set("producto", nombreProducto);
    if (precioBase) params.set("precio", precioBase);
    if (porcionesSugeridas) params.set("porciones", porcionesSugeridas);
    if (imagenUrl) params.set("img", imagenUrl);
    window.location.href = `pedidos.html?${params.toString()}`;
    return;
  }

  if (imagenUrl) {
    imagenPersonalizadaActiva = imagenUrl;
  }

  // Detectar si viene con un detalle entre paréntesis, ej: "Queque Personalizado (Boda)"
  let productoBase = nombreProducto || "";
  let detalleEstilo = "";
  const matchEstilo = productoBase.match(/^(.+?)\s*\((.+)\)$/);

  if (matchEstilo) {
    productoBase = matchEstilo[1].trim();
    detalleEstilo = matchEstilo[2].trim();
  }

  const opcionesDisponibles = Array.from(selectProducto.options).map((opt) => opt.value);
  let valorFinalSelect = nombreProducto;

  if (opcionesDisponibles.includes(nombreProducto)) {
    valorFinalSelect = nombreProducto;
  } else if (opcionesDisponibles.includes(productoBase)) {
    valorFinalSelect = productoBase;
  } else if (nombreProducto) {
    const nuevaOpcion = new Option(nombreProducto, nombreProducto);
    if (porcionesSugeridas) nuevaOpcion.setAttribute("data-porciones", porcionesSugeridas);
    if (precioBase) nuevaOpcion.setAttribute("data-precio", precioBase);
    selectProducto.add(nuevaOpcion);
    valorFinalSelect = nombreProducto;
  }

  if (valorFinalSelect) {
    selectProducto.value = valorFinalSelect;
  }

  selectProducto.dispatchEvent(new Event("change"));

  if (inputMonto) {
    inputMonto.value = precioBase || "Por definir";
  }

  if (detalleEstilo && inputDetalles && !inputDetalles.value.trim()) {
    inputDetalles.value = `Estilo / ocasión: ${detalleEstilo}. Relleno deseado: `;
  }

  actualizarResumenProducto(
    nombreProducto,
    porcionesSugeridas || (detalleEstilo ? `Estilo: ${detalleEstilo}` : ""),
    precioBase || ""
  );

  const seccionPedidos = document.getElementById("pedidos") || document.getElementById("formularioPedido");
  if (seccionPedidos) {
    seccionPedidos.scrollIntoView({ behavior: "smooth" });
  }
}

// 4. Auto-ajustar porciones, monto y mostrar opciones de color/decoración si es Queque
const selectProductoEl = document.getElementById("producto");
const opcionesQuequeEl = document.getElementById("opciones-queque");
const panelPersonalizadoEl = document.getElementById("panel-personalizado");
const radiosDecoracion = document.querySelectorAll('input[name="tipo_decoracion"]');
const botonesColor = document.querySelectorAll(".color-btn");
const inputColorSeleccionado = document.getElementById("color_seleccionado");
const inputColorOtro = document.getElementById("color_otro");
const textoColorElegido = document.getElementById("color-elegido-texto");
const inputFechaEl = document.getElementById("fecha");
const avisoFechaEl = document.getElementById("aviso-fecha");
const IMAGENES_PEDIDO = {
  "Queque Mini": "img/catalogo/qmin.webp",
  "Queque Pequeño": "img/catalogo/qpeq.webp",
  "Queque Mediano": "img/catalogo/qmed.webp",
  "Queque Grande": "img/catalogo/qgrd.webp",
  "Queque 20": "img/catalogo/q20.webp",
  "Queque 24": "img/catalogo/q24.webp",
  "Queque 28": "img/catalogo/q28.webp",
  "Queque 32": "img/catalogo/q32.webp",
  "Queque Especiales": "img/catalogo/especiales.webp",
  "Queque Personalizado": "img/personalizados/personalizados.webp",
  "Arrollado": "img/catalogo/arro.webp",
  "Flan de coco": "img/catalogo/flanc.webp",
  "Torta de Tres Leches": "img/catalogo/torta3l.webp",
  "Torta de 3 Leches": "img/catalogo/torta3l.webp",
  "Torta Fría": "img/catalogo/tortafria.webp",
  "Queque de Chocolate": "img/catalogo/tortachoc.webp"
};

const PRECIOS_RELLENOS = {
  "Leche condensada":           { mini: 0,   mediano: 0,    grande: 0 },
  "Leche Condensada Adicional": { mini: 125, mediano: 750,  grande: 1500 },
  "Jalea de fresa":             { mini: 675, mediano: 1250, grande: 2500 },
  "Jalea de piña":              { mini: 675, mediano: 1250, grande: 2500 },
  "Leche condensada con coco":  { mini: 350, mediano: 700,  grande: 1395 },
  "Leche condensada con higos": { mini: 625, mediano: 1250, grande: 2495 },
  "Sin relleno":                { mini: 0,   mediano: 0,    grande: 0 }
};

function obtenerCategoriaTamanoWeb(nombreQueque) {
  const n = (nombreQueque || "").toLowerCase();
  if (n.includes("mini")) return "mini";
  if (n.includes("pequeño") || n.includes("mediano")) return "mediano";
  return "grande"; // Grande, 20, 24, 28, 32 y Queque de Chocolate
}

function obtenerInfoRellenoWeb() {
  const deco = document.querySelector('input[name="tipo_decoracion"]:checked')?.value || "Tradicional";
  if (deco !== "Personalizado") {
    return { nombre: "Leche condensada", costo: 0 };
  }

  const nombre = document.getElementById("relleno")?.value || "Leche condensada";
  const tarifa = PRECIOS_RELLENOS[nombre];
  if (!tarifa) return { nombre, costo: 0 };

  // Si usó la calculadora de varios pisos, suma el relleno de cada piso
  const prodVal = document.getElementById("producto")?.value || "";
  if (
    (prodVal === "Queque mayor a 20 porciones" || prodVal.toLowerCase().includes("personalizado")) &&
    window.resultadoPedidoEspecial &&
    !window.resultadoPedidoEspecial.excedeMaximo &&
    Array.isArray(window.resultadoPedidoEspecial.pisos)
  ) {
    const costo = window.resultadoPedidoEspecial.pisos.reduce(
      (sum, piso) => sum + (tarifa[obtenerCategoriaTamanoWeb(piso.nombre)] || 0),
      0
    );
    return { nombre, costo };
  }

  const costo = tarifa[obtenerCategoriaTamanoWeb(prodVal)] || 0;
  return { nombre, costo };
}

let tecnicaPersonalizadaActiva = "";
let imagenPersonalizadaActiva = "";

function detectarTecnicaDesdeTexto(texto = "") {
  const t = String(texto).toLowerCase();
  if (t.includes("hoja de arroz") || t.includes("lámina") || t.includes("lamina")) {
    return "Hoja de arroz";
  }
  if (t.includes("topper")) return "Toppers";
  if (t.includes("flor")) return "Flores";
  if (t.includes("lambeth")) return "Estilo Lambeth";
  if (t.includes("mano alzada") || t.includes("dibujo")) return "Dibujo a mano alzada";
  return "";
}

function sincronizarOpcionesTecnica(tecnica) {
  if (!tecnica) return;

  const radioPersonalizado = document.querySelector('input[name="tipo_decoracion"][value="Personalizado"]');
  if (radioPersonalizado && !radioPersonalizado.checked) {
    radioPersonalizado.checked = true;
    radioPersonalizado.dispatchEvent(new Event("change", { bubbles: true }));
  }

  const checkboxes = document.querySelectorAll('#panel-personalizado input[type="checkbox"], input[type="checkbox"][name*="decoracion"], input[type="checkbox"][name*="tecnica"]');
  checkboxes.forEach((chk) => {
    const etiqueta = (chk.value || chk.parentElement?.textContent || "").trim().toLowerCase();
    if (etiqueta.includes(tecnica.toLowerCase())) {
      chk.checked = true;
      chk.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });

  const requiereImagenWa = ["Hoja de arroz", "Toppers", "Dibujo a mano alzada"].includes(tecnica);
  if (requiereImagenWa) {
    const selectWa = document.querySelector('select[name*="whatsapp"], select[id*="whatsapp"], select[id*="referencia"]');
    if (selectWa) {
      const opcionSi = Array.from(selectWa.options).find((opt) =>
        /^(s[íi]|yes)/i.test(opt.value.trim()) || /^(s[íi]|yes)/i.test(opt.textContent.trim())
      );
      if (opcionSi) {
        selectWa.value = opcionSi.value;
        selectWa.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
  }
}

function actualizarResumenProducto(nombreValor, porcionesTexto, precioTexto = "") {
  const nombreEl = document.getElementById("resumen-producto-nombre");
  const metaEl = document.getElementById("resumen-producto-meta");
  const imgEl = document.getElementById("resumen-producto-img");
  const selectProducto = document.getElementById("producto");
  if (!nombreEl || !metaEl || !imgEl) return;

  if (!nombreValor) {
    nombreEl.textContent = "Aún no has elegido un queque";
    metaEl.textContent = "Selecciona una opción de la lista o cambia de producto cuando gustes.";
    imgEl.src = "img/default.webp";
    imgEl.alt = "Vista previa del queque seleccionado";
    return;
  }

  const nombreLower = nombreValor.toLowerCase();
  const esPersonalizado = Boolean(
    selectProducto && selectProducto.value.toLowerCase().includes("personalizado")
  );

  // Mantiene "Queque Personalizado" en el título cuando la calculadora devuelve un tamaño base
  const tituloMostrar =
    esPersonalizado && !nombreLower.includes("personalizado")
      ? `Queque Personalizado · ${nombreValor}`
      : nombreValor;

  nombreEl.textContent = tituloMostrar;

  const partesMeta = [];
  if (porcionesTexto && porcionesTexto !== "Por definir") {
    partesMeta.push(`Porciones / referencia: ${porcionesTexto}`);
  }

  const precioLimpio = String(precioTexto || "").trim();
  if (precioLimpio && precioLimpio.toLowerCase() !== "por definir") {
    const precioMostrar = /^\d+(\.\d+)?$/.test(precioLimpio)
      ? `₡${Number(precioLimpio).toLocaleString("es-CR")}`
      : precioLimpio;
    partesMeta.push(esPersonalizado ? `Base: ${precioMostrar} (a cotizar)` : `Precio: ${precioMostrar}`);
  }

  metaEl.textContent = partesMeta.length
    ? partesMeta.join(" · ")
    : "Listo para completar relleno, fecha y detalles.";

  if (nombreLower.includes("piso")) {
    imgEl.src = "img/personalizados/dospisos.webp";

    const radioPersonalizado = document.querySelector('input[name="tipo_decoracion"][value="Personalizado"]');
    if (radioPersonalizado && !radioPersonalizado.checked) {
      radioPersonalizado.checked = true;
      radioPersonalizado.dispatchEvent(new Event("change", { bubbles: true }));
    }
  } else if (esPersonalizado) {
    imgEl.src =
      imagenPersonalizadaActiva ||
      IMAGENES_PEDIDO["Queque Personalizado"] ||
      "img/personalizados/personalizados.webp";
  } else {
    const claveCoincidente = Object.keys(IMAGENES_PEDIDO).find((clave) =>
      nombreLower.includes(clave.toLowerCase())
    );
    imgEl.src = claveCoincidente ? IMAGENES_PEDIDO[claveCoincidente] : "img/default.webp";
  }

  imgEl.onerror = () => {
    imgEl.onerror = null;
    imgEl.src = "img/default.webp";
  };

  imgEl.alt = `Imagen de ${tituloMostrar}`;

  const tecnicaDetectada = detectarTecnicaDesdeTexto(nombreValor);
  if (tecnicaDetectada) {
    tecnicaPersonalizadaActiva = tecnicaDetectada;
  }
  if (tecnicaPersonalizadaActiva) {
    sincronizarOpcionesTecnica(tecnicaPersonalizadaActiva);
  }
}

const PRODUCTOS_48H = [
  "Queque Personalizado",
  "Queque Grande",
  "Queque 20",
  "Queque 24",
  "Queque 28",
  "Queque 32"
];

function formatearFechaLocal(fecha) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${fecha.getFullYear()}-${pad(fecha.getMonth() + 1)}-${pad(fecha.getDate())}T${pad(fecha.getHours())}:${pad(fecha.getMinutes())}`;
}

function requiere48Horas() {
  if (!selectProductoEl) return false;
  const prod = selectProductoEl.value || "";
  const prodMin = prod.toLowerCase();
  const esQueque = prodMin.includes("queque");
  const deco = document.querySelector('input[name="tipo_decoracion"]:checked')?.value;
  const esTamano48h =
    PRODUCTOS_48H.includes(prod) ||
    prodMin.includes("pisos") ||
    prodMin.includes("mayor a 20");
  return esTamano48h || (esQueque && deco === "Personalizado");
}

function actualizarMinimoFecha() {
  if (!inputFechaEl) return;

  const ahora = new Date();
  const exige48h = requiere48Horas();
  const fechaMinima = exige48h
    ? new Date(ahora.getTime() + 48 * 60 * 60 * 1000)
    : ahora;

  const minFormateado = formatearFechaLocal(fechaMinima);
  inputFechaEl.min = minFormateado;

  if (avisoFechaEl) {
    avisoFechaEl.classList.toggle("oculto", !exige48h);
  }

  if (inputFechaEl.value && inputFechaEl.value < minFormateado) {
    inputFechaEl.value = "";
  }
}

function actualizarPanelPersonalizado() {
  if (!panelPersonalizadoEl) return;
  const seleccionado = document.querySelector('input[name="tipo_decoracion"]:checked');
  const esPersonalizado = Boolean(seleccionado && seleccionado.value === "Personalizado");
  const notaTradicionalEl = document.getElementById("relleno-tradicional-nota");

  if (esPersonalizado) {
    panelPersonalizadoEl.classList.remove("oculto");
    if (notaTradicionalEl) notaTradicionalEl.classList.add("oculto");
  } else {
    panelPersonalizadoEl.classList.add("oculto");
    if (notaTradicionalEl) notaTradicionalEl.classList.remove("oculto");
    const rellenoEl = document.getElementById("relleno");
    if (rellenoEl) rellenoEl.value = "Leche condensada";
  }
  actualizarMinimoFecha();
}

if (radiosDecoracion.length) {
  radiosDecoracion.forEach((radio) => {
    radio.addEventListener("change", actualizarPanelPersonalizado);
  });
}

if (botonesColor.length) {
  botonesColor.forEach((btn) => {
    btn.addEventListener("click", () => {
      botonesColor.forEach((b) => b.classList.remove("activo"));
      btn.classList.add("activo");

      const color = btn.dataset.color;
      if (inputColorSeleccionado) {
        inputColorSeleccionado.value = color;
      }

      if (textoColorElegido) {
        textoColorElegido.innerHTML =
          color === "Otro"
            ? 'Color seleccionado: <strong>Personalizado (escríbelo abajo)</strong>'
            : `Color seleccionado: <strong>${color}</strong>`;
      }

      if (inputColorOtro) {
        if (color === "Otro") {
          inputColorOtro.classList.remove("oculto");
          inputColorOtro.focus();
        } else {
          inputColorOtro.classList.add("oculto");
          inputColorOtro.value = "";
        }
      }
    });
  });
}

if (selectProductoEl) {
  selectProductoEl.addEventListener("change", function () {
    const opcionSeleccionada = this.options[this.selectedIndex];
    if (!opcionSeleccionada) return;

    const precioBase = opcionSeleccionada.getAttribute("data-precio");
    const inputMonto = document.getElementById("monto_estimado");

    if (inputMonto) {
      inputMonto.value = precioBase || "Por definir";
    }

    actualizarResumenProducto(
      this.value,
      opcionSeleccionada.getAttribute("data-porciones") || "",
      precioBase || ""
    );

    if (!(this.value || "").toLowerCase().includes("personalizado")) {
      tecnicaPersonalizadaActiva = "";
      imagenPersonalizadaActiva = "";
    }

    const panelPorcionesPedido = document.getElementById("panel-porciones-pedido");
    if (panelPorcionesPedido) {
      const valorLower = (this.value || "").toLowerCase();
      const mostrarCalculadora =
        this.value === "Queque mayor a 20 porciones" ||
        valorLower.includes("personalizado");

      panelPorcionesPedido.classList.toggle("oculto", !mostrarCalculadora);

      if (mostrarCalculadora && window.resultadoPedidoEspecial && !window.resultadoPedidoEspecial.excedeMaximo) {
        if (inputMonto) inputMonto.value = String(window.resultadoPedidoEspecial.precio);
        actualizarResumenProducto(
          window.resultadoPedidoEspecial.nombre,
          `${window.resultadoPedidoEspecial.porciones} porciones`,
          String(window.resultadoPedidoEspecial.precio)
        );
      }
    }

    if (opcionesQuequeEl) {
      const esQueque = this.value.toLowerCase().includes("queque");
      if (esQueque) {
        opcionesQuequeEl.classList.remove("oculto");
        if (this.value.startsWith("Queque Personalizado")) {
          const radioPers = document.querySelector('input[name="tipo_decoracion"][value="Personalizado"]');
          if (radioPers) radioPers.checked = true;
        } else {
          const radioTrad = document.querySelector('input[name="tipo_decoracion"][value="Tradicional"]');
          if (radioTrad) radioTrad.checked = true;
        }
        actualizarPanelPersonalizado();
      } else {
        opcionesQuequeEl.classList.add("oculto");
      }
    }

    actualizarMinimoFecha();
  });

  const urlParams = new URLSearchParams(window.location.search);
  const prodParam = urlParams.get("producto");
  if (prodParam) {
    seleccionarProducto(
      prodParam,
      urlParams.get("precio") || "Por definir",
      urlParams.get("porciones") || "",
      urlParams.get("img") || ""
    );
  }
}

actualizarMinimoFecha();

// 5. Ventana Modal de Detalles del Catálogo (clic y teclado)
(function () {
  const modal = document.getElementById("modal-detalle");
  if (!modal) return;

  const cerrarBtn = document.getElementById("modal-cerrar");
  const ordenarBtn = document.getElementById("btn-modal-ordenar");
  const mediaEl = document.getElementById("modal-media");
  const tituloEl = document.getElementById("modal-titulo");
  const precioEl = document.getElementById("modal-precio");
  const porcionesEl = document.getElementById("modal-porciones");
  const descEl = document.getElementById("modal-descripcion");

  let datosSeleccionados = {
    producto: "",
    precioNum: "Por definir",
    porcionesNum: ""
  };

  function abrirModal(btn) {
    const tarjetaPadre = btn.closest(".card, .catalogo-card, .esp-tarjeta");
    const selectorBase = tarjetaPadre ? tarjetaPadre.querySelector("#base-queque-personalizado") : null;

    let productoFinal = btn.dataset.producto || btn.dataset.titulo || "";
    let tituloFinal = btn.dataset.titulo || btn.dataset.producto || "";
    let porcionesTextoFinal = btn.dataset.porciones || "";
    let porcionesNumFinal = btn.dataset.porcionesNum || porcionesTextoFinal;
    let precioTextoFinal = btn.dataset.precio || btn.dataset.precioNum || "Por definir";
    let precioNumFinal = btn.dataset.precioNum || btn.dataset.precio || "Por definir";

    if (selectorBase && selectorBase.value) {
      const optBase = selectorBase.options[selectorBase.selectedIndex];
      const baseNombre = selectorBase.value;
      const basePorc = optBase ? optBase.getAttribute("data-porciones") : "";
      const basePrecio = optBase ? optBase.getAttribute("data-precio") : "";

      productoFinal = `Queque Personalizado (${baseNombre})`;
      tituloFinal = `Queques Personalizados · ${baseNombre}`;
      if (basePorc) {
        porcionesTextoFinal = `${basePorc} porciones (base ${baseNombre})`;
        porcionesNumFinal = basePorc;
      }
      if (basePrecio) {
        precioTextoFinal = basePrecio;
        precioNumFinal = basePrecio;
      }
    }

    datosSeleccionados = {
      producto: productoFinal,
      precioNum: precioNumFinal,
      porcionesNum: porcionesNumFinal
    };

    if (tituloEl) tituloEl.textContent = tituloFinal;
    if (precioEl) precioEl.textContent = precioTextoFinal;
    if (porcionesEl) porcionesEl.textContent = porcionesTextoFinal;
    if (descEl) {
      const ingredientesBase = btn.dataset.descripcion || "";
      const rellenoExtra = btn.dataset.relleno ? ` Relleno: ${btn.dataset.relleno}.` : "";
      descEl.textContent = `${ingredientesBase}${rellenoExtra}`.trim();
    }

    if (mediaEl) {
      const imgTarjeta = btn.querySelector("img") || tarjetaPadre?.querySelector("img");
      const rutaImagen = imgTarjeta?.getAttribute("src") || btn.dataset.imagen || "";

      if (rutaImagen) {
        mediaEl.innerHTML = `<img src="${rutaImagen}" alt="${tituloFinal || "Producto"}" onerror="this.onerror=null;this.src='img/default.webp';">`;
      } else {
        mediaEl.innerHTML = `<span>${tituloFinal || "Especialidad"}</span>`;
      }
    }

    modal.classList.add("activo");
    modal.setAttribute("aria-hidden", "false");
    if (cerrarBtn) cerrarBtn.focus();
  }

  document.querySelectorAll(".btn-ver-detalle").forEach((btn) => {
    btn.addEventListener("click", () => abrirModal(btn));
    btn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        abrirModal(btn);
      }
    });
  });

  function cerrarModal() {
    modal.classList.remove("activo");
    modal.setAttribute("aria-hidden", "true");
  }

  if (cerrarBtn) cerrarBtn.addEventListener("click", cerrarModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) cerrarModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("activo")) {
      cerrarModal();
    }
  });

  if (ordenarBtn) {
    ordenarBtn.addEventListener("click", () => {
      cerrarModal();
      if (datosSeleccionados.producto) {
        seleccionarProducto(
          datosSeleccionados.producto,
          datosSeleccionados.precioNum,
          datosSeleccionados.porcionesNum
        );
      }
    });
  }
})();

// 6. Envío del formulario a la pestaña "Pedidos" + Redirección a WhatsApp

const formularioPedidoEl = document.getElementById("formularioPedido");
if (formularioPedidoEl) {
  formularioPedidoEl.addEventListener("submit", async function (e) {
    e.preventDefault();

    const btn = document.getElementById("btnEnviar");
    if (btn) {
      btn.innerText = "Registrando pedido...";
      btn.disabled = true;
    }

    let urlWhatsApp = "";

    try {
      const idPedido = "P-" + Math.floor(1000 + Math.random() * 9000);
      let tipoProducto = document.getElementById("producto")?.value || "";
      let porcionesCalculadas = "";

      if (tipoProducto === "Queque mayor a 20 porciones") {
        if (!window.resultadoPedidoEspecial || window.resultadoPedidoEspecial.excedeMaximo) {
          alert("Ingresa una cantidad válida de porciones (hasta 105) o usa el botón de WhatsApp para cotizar tu evento grande.");
          document.getElementById("calc-porciones-ped")?.focus();
          return;
        }
        tipoProducto = window.resultadoPedidoEspecial.nombre;
        porcionesCalculadas = `${window.resultadoPedidoEspecial.porciones} porciones`;
      }

      if (
        tipoProducto.toLowerCase().includes("personalizado") &&
        window.resultadoPedidoEspecial &&
        !window.resultadoPedidoEspecial.excedeMaximo
      ) {
        tipoProducto = `${tipoProducto} · ${window.resultadoPedidoEspecial.nombre}`;
        porcionesCalculadas = `${window.resultadoPedidoEspecial.porciones} porciones`;
      }

      const { nombre: rellenoSeleccionado, costo: costoRelleno } = obtenerInfoRellenoWeb();
      const esQueque = tipoProducto.toLowerCase().includes("queque");

      const partesDetalles = [];
      let notaImagenWhatsApp = "";

      if (esQueque) {
        const tipoDeco = document.querySelector('input[name="tipo_decoracion"]:checked')?.value || "Tradicional";
        partesDetalles.push(`Decoración: ${tipoDeco}`);

        if (tipoDeco === "Personalizado") {
          partesDetalles.push(
            costoRelleno > 0
              ? `Relleno: ${rellenoSeleccionado} (+₡${costoRelleno.toLocaleString("es-CR")})`
              : `Relleno: ${rellenoSeleccionado}`
          );
        }

        let colorElegido = inputColorSeleccionado?.value || "";
        if (colorElegido === "Otro") {
          colorElegido = inputColorOtro?.value.trim() || "";
        }
        if (colorElegido) partesDetalles.push(`Color: ${colorElegido}`);

        if (tipoDeco === "Personalizado") {
          const extrasMarcados = Array.from(document.querySelectorAll('input[name="extras_queque"]:checked'))
            .map((cb) => cb.value);
          if (extrasMarcados.length > 0) {
            partesDetalles.push(`Técnicas: ${extrasMarcados.join(", ")}`);
          }
          const opcionImagen = document.getElementById("imagen_whatsapp")?.value || "No";
          if (opcionImagen !== "No") {
            partesDetalles.push(`Imagen: ${opcionImagen}`);
            notaImagenWhatsApp = `\n📎 *Imagen:* ${opcionImagen} (la adjunto a continuación).`;
          }
        }
      }

      const detallesUsuario = document.getElementById("detalles")?.value.trim() || "";
      if (detallesUsuario) partesDetalles.push(`Notas: ${detallesUsuario}`);
      const detallesCompletos = partesDetalles.join("\n") || "Sin detalles adicionales";

      const opcionActual = selectProductoEl?.options[selectProductoEl.selectedIndex];
      const porcionesRef = porcionesCalculadas || (opcionActual ? (opcionActual.getAttribute("data-porciones") || "N/A") : "N/A");

      // Calcular monto total sumando el relleno si el precio base es numérico
      const montoBaseRaw = document.getElementById("monto_estimado")?.value || "Por definir";
      const montoBaseNum = Number(String(montoBaseRaw).replace(/[^\d.]/g, ""));
      const montoFinal = Number.isFinite(montoBaseNum) && montoBaseNum > 0
        ? montoBaseNum + costoRelleno
        : "Por definir";

      const datosPedido = {
        accion: "nuevo_pedido",
        id_pedido: idPedido,
        nombre_cliente: document.getElementById("nombre")?.value.trim() || "",
        telefono: document.getElementById("telefono")?.value.trim() || "",
        fecha_entrega: inputFechaEl?.value || "",
        tipo_producto: tipoProducto,
        relleno: rellenoSeleccionado,
        detalles_producto: detallesCompletos,
        porciones: porcionesRef,
        metodo_entrega: document.getElementById("entrega")?.value || "",
        monto_total: montoFinal,
        estado_pago: "Pendiente (Web)",
        adelanto: 0,
        saldo: typeof montoFinal === "number" ? montoFinal : 0
      };

      const fechaLegible = datosPedido.fecha_entrega.replace("T", " a las ");
      const textoRellenoWa = costoRelleno > 0
        ? `${rellenoSeleccionado} (+₡${costoRelleno.toLocaleString("es-CR")})`
        : rellenoSeleccionado;
      const textoMontoWa = typeof montoFinal === "number"
        ? `₡${montoFinal.toLocaleString("es-CR")} (base + relleno)`
        : "Por definir";

      const mensajeWhatsApp =
        `¡Hola Pastelería Las Esmeraldas! 🎂 Acabo de registrar mi pedido en la página web:\n\n` +
        `📌 *Orden:* ${datosPedido.id_pedido}\n` +
        `👤 *Cliente:* ${datosPedido.nombre_cliente}\n` +
        `📞 *Teléfono:* ${datosPedido.telefono}\n` +
        `🍰 *Producto:* ${datosPedido.tipo_producto}\n` +
        `🍯 *Relleno:* ${textoRellenoWa}\n` +
        `💰 *Estimado:* ${textoMontoWa}\n` +
        `📅 *Entrega:* ${fechaLegible}\n` +
        `🚚 *Modalidad:* ${datosPedido.metodo_entrega}\n` +
        `📝 *Detalles:*\n${detallesCompletos}${notaImagenWhatsApp}\n\n` +
        `Quedo atento(a) para confirmar el monto final y realizar el adelanto por SINPE Móvil.`;

      urlWhatsApp = `https://wa.me/${TELEFONO_WA_COMPLETO}?text=${encodeURIComponent(mensajeWhatsApp)}`;

      await fetch(URL_API, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(datosPedido)
      });

      alert(`¡Gracias ${datosPedido.nombre_cliente}! Tu pedido (${idPedido}) quedó agendado. Ahora se abrirá WhatsApp para confirmar los detalles.`);

      formularioPedidoEl.reset();
      const rellenoEl = document.getElementById("relleno");
      if (rellenoEl) rellenoEl.value = "Leche condensada";
      const montoEl = document.getElementById("monto_estimado");
      if (montoEl) montoEl.value = "Por definir";
      if (opcionesQuequeEl) opcionesQuequeEl.classList.add("oculto");
      if (panelPersonalizadoEl) panelPersonalizadoEl.classList.add("oculto");
      if (inputColorSeleccionado) inputColorSeleccionado.value = "";
      if (inputColorOtro) inputColorOtro.classList.add("oculto");
      if (textoColorElegido) {
        textoColorElegido.innerHTML = 'Color seleccionado: <strong>Sin seleccionar</strong>';
      }
      botonesColor.forEach((b) => b.classList.remove("activo"));
      window.resultadoPedidoEspecial = null;
      document.getElementById("panel-porciones-pedido")?.classList.add("oculto");
      document.getElementById("calc-resultado-ped")?.classList.add("oculto");
      document.getElementById("calc-manual-wrap-ped")?.classList.add("oculto");
      actualizarResumenProducto("", "");

      window.location.href = urlWhatsApp;
    } catch (error) {
      console.error("Error al registrar pedido:", error);
      if (urlWhatsApp) {
        alert("Hubo un inconveniente al registrar en el sistema, pero te redirigiremos a WhatsApp para atender tu pedido.");
        window.location.href = urlWhatsApp;
      } else {
        alert("Ocurrió un error al procesar el formulario. Revisa los datos e intenta de nuevo.");
      }
    } finally {
      if (btn) {
        btn.innerText = "Registrar Pedido";
        btn.disabled = false;
      }
    }
  });
}


// 7. Ubicación: enlace automático de WhatsApp y copiar dirección
(function () {
  const textoDireccion = document.getElementById("texto-direccion");
  const linkWhatsappUbicacion = document.getElementById("link-whatsapp-ubicacion");
  const btnCopiarDireccion = document.getElementById("btn-copiar-direccion");

  const direccionTexto = textoDireccion ? textoDireccion.textContent.trim() : "Desamparados, San José, Costa Rica";

  if (linkWhatsappUbicacion) {
    const mensajeUbicacion = `¡Hola Pastelería Las Esmeraldas! Me gustaría que me compartan la ubicación o el pin del local (${direccionTexto}).`;
    linkWhatsappUbicacion.href = `https://wa.me/${TELEFONO_WA_COMPLETO}?text=${encodeURIComponent(mensajeUbicacion)}`;
  }

  if (btnCopiarDireccion && textoDireccion) {
    btnCopiarDireccion.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(direccionTexto);
        const textoOriginal = btnCopiarDireccion.textContent;
        btnCopiarDireccion.textContent = "¡Dirección copiada!";
        setTimeout(() => {
          btnCopiarDireccion.textContent = textoOriginal;
        }, 2000);
      } catch {
        btnCopiarDireccion.textContent = "Selecciona y copia";
      }
    });
  }
})();

// 8. Filtros de categorías tipo pestaña en el Catálogo y Personalizados
(function () {
  const navWrap = document.getElementById("catalogoNavegacionWrap");
  if (!navWrap) return;

  const botonesFiltro = navWrap.querySelectorAll(".filtro-btn");
  const tarjetasCatalogo = document.querySelectorAll(".catalogo-card");
  const navbarEl = document.querySelector(".navbar");
  const seccionFinFijo =
    document.getElementById("sec-sabores") ||
    document.querySelector(".catalogo-personalizados-puente");

  // Si existen tarjetas de catálogo, calcular conteos y activar filtrado
  if (botonesFiltro.length && tarjetasCatalogo.length) {
    const conteos = { todos: tarjetasCatalogo.length };
    tarjetasCatalogo.forEach((tarjeta) => {
      const cat = tarjeta.dataset.categoria;
      if (cat) {
        conteos[cat] = (conteos[cat] || 0) + 1;
      }
    });

    botonesFiltro.forEach((boton) => {
      const filtro = boton.dataset.filtro;
      const spanConteo = boton.querySelector(".filtro-conteo");
      if (spanConteo && typeof conteos[filtro] === "number") {
        spanConteo.textContent = `(${conteos[filtro]})`;
      }
    });

    function aplicarFiltro(categoriaSeleccionada) {
      botonesFiltro.forEach((btn) => {
        btn.classList.toggle("activo", btn.dataset.filtro === categoriaSeleccionada);
      });

      tarjetasCatalogo.forEach((tarjeta) => {
        const debeMostrar =
          categoriaSeleccionada === "todos" ||
          tarjeta.dataset.categoria === categoriaSeleccionada;

        tarjeta.classList.toggle("oculta", !debeMostrar);
      });
    }

    botonesFiltro.forEach((boton) => {
      boton.addEventListener("click", () => {
        aplicarFiltro(boton.dataset.filtro || "todos");
      });
    });

    aplicarFiltro("todos");
  }

  // En páginas con enlaces de sección (#sec-...), resaltar pestaña activa al hacer scroll
  const enlacesSeccion = Array.from(navWrap.querySelectorAll('a[href^="#"]'));
  function actualizarPestanaActivaPorScroll() {
    if (!enlacesSeccion.length) return;
    const referenciaY = window.scrollY + 260;
    const primerHref = enlacesSeccion[0].getAttribute("href") || "";
    let activaId = primerHref.startsWith("#") ? primerHref.slice(1) : "";

    enlacesSeccion.forEach((enlace) => {
      const href = enlace.getAttribute("href") || "";
      if (!href.startsWith("#")) return;
      const id = href.slice(1);
      const seccion = document.getElementById(id);
      if (seccion && seccion.offsetTop <= referenciaY) {
        activaId = id;
      }
    });

    enlacesSeccion.forEach((enlace) => {
      const esActiva = enlace.getAttribute("href") === `#${activaId}`;
      enlace.classList.toggle("activo", esActiva);
    });
  }

  // Espaciador invisible para evitar saltos bruscos cuando la barra se vuelve fixed
  let espaciador = null;
  if (navWrap.parentNode) {
    espaciador = document.createElement("div");
    espaciador.style.display = "none";
    navWrap.parentNode.insertBefore(espaciador, navWrap.nextSibling);
  }

    function actualizarBarraScroll() {
    if (window.innerWidth <= 820) {
      navWrap.classList.remove("fijada-bajo-logo", "oculta-por-seccion");
      navWrap.style.top = "";
      if (espaciador) {
        espaciador.style.display = "none";
        espaciador.style.height = "0px";
      }
      actualizarPestanaActivaPorScroll();
      return;
    }
    const alturaNavbar = navbarEl
      ? Math.round(navbarEl.getBoundingClientRect().height)
      : (window.innerWidth <= 820 ? 158 : 176);

    const rectWrap = espaciador && navWrap.classList.contains("fijada-bajo-logo")
      ? espaciador.getBoundingClientRect()
      : navWrap.getBoundingClientRect();

    const debeFijarse = rectWrap.top <= alturaNavbar;

    let alcanzoLimiteSeccion = false;
    if (seccionFinFijo) {
      const rectLimite = seccionFinFijo.getBoundingClientRect();
      alcanzoLimiteSeccion = rectLimite.top <= alturaNavbar + 60;
    }

    if (debeFijarse && !alcanzoLimiteSeccion) {
      if (espaciador && !navWrap.classList.contains("fijada-bajo-logo")) {
        espaciador.style.display = "block";
        espaciador.style.height = `${Math.round(navWrap.getBoundingClientRect().height)}px`;
      }
      navWrap.classList.add("fijada-bajo-logo");
      navWrap.classList.remove("oculta-por-seccion");
      navWrap.style.top = `${alturaNavbar}px`;
    } else {
      navWrap.classList.remove("fijada-bajo-logo");
      navWrap.style.top = "";
      if (espaciador) {
        espaciador.style.display = "none";
        espaciador.style.height = "0px";
      }
      navWrap.classList.toggle("oculta-por-seccion", alcanzoLimiteSeccion);
    }

    actualizarPestanaActivaPorScroll();
  }

  window.addEventListener("scroll", actualizarBarraScroll, { passive: true });
  window.addEventListener("resize", actualizarBarraScroll);
  window.addEventListener("load", actualizarBarraScroll);
  actualizarBarraScroll();
})();

// 9. Calculadora de porciones y pisos (Catálogo y Pedidos)
(function () {
  const MOLDES = [
    { id: "mini", nombre: "Queque Mini", porciones: 2, precio: 4000 }, // Ajusta al precio real del Mini
    { id: "pequeno", nombre: "Queque Pequeño", porciones: 12, precio: 10500 },
    { id: "mediano", nombre: "Queque Mediano", porciones: 14, precio: 13000 },
    { id: "grande", nombre: "Queque Grande", porciones: 20, precio: 17000 },
    { id: "q20", nombre: "Queque 20", porciones: 25, precio: 20000 },
    { id: "q24", nombre: "Queque 24", porciones: 30, precio: 24000 },
    { id: "q28", nombre: "Queque 28", porciones: 35, precio: 28000 },
    { id: "q32", nombre: "Queque 32", porciones: 40, precio: 32000 }
  ];

  const MAX_PORCIONES = 105; // Queque 32 (40) + Queque 28 (35) + Queque 24 (30)
  window.resultadoPedidoEspecial = null;

  function formatoColones(monto) {
    return `₡${Number(monto).toLocaleString("es-CR")}`;
  }

  function armarResultado(pisos) {
    const porciones = pisos.reduce((acc, m) => acc + m.porciones, 0);
    const precio = pisos.reduce((acc, m) => acc + m.precio, 0);
    const nombre =
      pisos.length === 1
        ? pisos[0].nombre
        : `Queque ${pisos.length} pisos · ${pisos.map((m) => m.nombre).join(" + ")}`;
    return { excedeMaximo: false, pisos, nombre, porciones, precio };
  }

  function calcularAutomatico(porcionesDeseadas, forzarVariosPisos) {
    const n = Number(porcionesDeseadas);
    if (!Number.isFinite(n) || n <= 0) return null;
    if (n > MAX_PORCIONES) return { excedeMaximo: true, porcionesDeseadas: n };

    if (n <= 40 && !forzarVariosPisos) {
      const molde = MOLDES.find((m) => m.porciones >= n);
      return armarResultado([molde]);
    }

    const candidatos = [];
    if (n <= 75) {
      for (let i = 1; i < MOLDES.length; i++) {
        for (let j = 0; j < i; j++) {
          const pisos = [MOLDES[i], MOLDES[j]];
          const res = armarResultado(pisos);
          if (res.porciones >= n) {
            candidatos.push({ ...res, separacion: i - j });
          }
        }
      }
    } else {
      for (let i = 2; i < MOLDES.length; i++) {
        for (let j = 1; j < i; j++) {
          for (let k = 0; k < j; k++) {
            const pisos = [MOLDES[i], MOLDES[j], MOLDES[k]];
            const res = armarResultado(pisos);
            if (res.porciones >= n) {
              candidatos.push({ ...res, separacion: i - k });
            }
          }
        }
      }
    }

    candidatos.sort(
      (a, b) =>
        a.porciones - b.porciones ||
        a.precio - b.precio ||
        b.separacion - a.separacion
    );

    return candidatos[0] || null;
  }

  function iniciarCalculadora(prefijo, esCatalogo) {
    const inputPorc = document.getElementById(`calc-porciones-${prefijo}`);
    const checkPisos = document.getElementById(`calc-pisos-${prefijo}`);
    const cajaResultado = document.getElementById(`calc-resultado-${prefijo}`);
    const wrapManual = document.getElementById(`calc-manual-wrap-${prefijo}`);
    const sel1 = document.getElementById(`calc-piso1-${prefijo}`);
    const sel2 = document.getElementById(`calc-piso2-${prefijo}`);
    const sel3 = document.getElementById(`calc-piso3-${prefijo}`);

    if (!inputPorc || !checkPisos || !cajaResultado || !sel1 || !sel2 || !sel3) return;

    function llenarOpciones(selectEl, maxIndiceExclusivo, incluirNinguno) {
      const valorPrevio = selectEl.value;
      selectEl.innerHTML = "";
      if (incluirNinguno) {
        selectEl.add(new Option("Ninguno", ""));
      }
      for (let i = maxIndiceExclusivo - 1; i >= 0; i--) {
        const m = MOLDES[i];
        selectEl.add(new Option(`${m.nombre} (${m.porciones} porc · ${formatoColones(m.precio)})`, String(i)));
      }
      if (Array.from(selectEl.options).some((o) => o.value === valorPrevio)) {
        selectEl.value = valorPrevio;
      }
    }

    llenarOpciones(sel1, MOLDES.length, false);

    function sincronizarSelects(pisos) {
      const idx1 = MOLDES.findIndex((m) => m.id === pisos[0].id);
      sel1.value = String(idx1);
      llenarOpciones(sel2, idx1, true);

      if (pisos[1]) {
        const idx2 = MOLDES.findIndex((m) => m.id === pisos[1].id);
        sel2.value = String(idx2);
        llenarOpciones(sel3, idx2, true);
        if (pisos[2]) {
          const idx3 = MOLDES.findIndex((m) => m.id === pisos[2].id);
          sel3.value = String(idx3);
        } else {
          sel3.value = "";
        }
      } else {
        sel2.value = "";
        llenarOpciones(sel3, 0, true);
        sel3.value = "";
      }
    }

    function renderizar(resultado) {
      if (!resultado) {
        cajaResultado.classList.add("oculto");
        if (wrapManual) wrapManual.classList.add("oculto");
        if (!esCatalogo) window.resultadoPedidoEspecial = null;
        return;
      }

      cajaResultado.classList.remove("oculto");

      if (resultado.excedeMaximo) {
        if (wrapManual) wrapManual.classList.add("oculto");
        if (!esCatalogo) window.resultadoPedidoEspecial = resultado;
        const msgWa = `¡Hola Pastelería Las Esmeraldas! Necesito cotizar un queque para evento grande de aproximadamente ${resultado.porcionesDeseadas} porciones.`;
        const linkWa = `https://wa.me/${TELEFONO_WA_COMPLETO}?text=${encodeURIComponent(msgWa)}`;
        cajaResultado.innerHTML = `
          <span class="calc-resultado-titulo">Evento grande (${resultado.porcionesDeseadas} porciones)</span>
          <p class="calc-resultado-meta">Para más de ${MAX_PORCIONES} porciones (máximo 3 pisos) preparamos una cotización a medida o montaje combinado.</p>
          <div class="calc-resultado-acciones">
            <a href="${linkWa}" target="_blank" rel="noopener noreferrer" class="btn btn-primario">Cotizar por WhatsApp</a>
          </div>
        `;
        return;
      }

      if (wrapManual) wrapManual.classList.remove("oculto");

      const botonCatalogo = esCatalogo
        ? `<div class="calc-resultado-acciones">
             <button type="button" class="btn btn-primario" id="btn-ordenar-calc-${prefijo}">Ordenar este tamaño</button>
           </div>`
        : "";

      cajaResultado.innerHTML = `
        <span class="calc-resultado-titulo">${resultado.nombre}</span>
        <p class="calc-resultado-meta"><strong>Cubre:</strong> ${resultado.porciones} porciones · <strong>Base tradicional:</strong> ${formatoColones(resultado.precio)}</p>
        <p class="calc-resultado-nota">Precio base en decoración tradicional. Los diseños personalizados se cotizan sobre esta base al confirmar por WhatsApp. Requiere mínimo 48 horas.</p>
        ${botonCatalogo}
      `;

      if (esCatalogo) {
        const btnOrdenar = document.getElementById(`btn-ordenar-calc-${prefijo}`);
        if (btnOrdenar) {
          btnOrdenar.addEventListener("click", () => {
            seleccionarProducto(
              resultado.nombre,
              String(resultado.precio),
              `${resultado.porciones} porciones`
            );
          });
        }
      } else {
        window.resultadoPedidoEspecial = resultado;
        const inputMonto = document.getElementById("monto_estimado");
        if (inputMonto) inputMonto.value = String(resultado.precio);
        if (typeof actualizarResumenProducto === "function") {
          actualizarResumenProducto(
            resultado.nombre,
            `${resultado.porciones} porciones`,
            String(resultado.precio)
          );
        }
      }
    }

    function recalcularDesdeInput() {
      const res = calcularAutomatico(inputPorc.value, checkPisos.checked);
      if (res && !res.excedeMaximo) {
        sincronizarSelects(res.pisos);
      }
      renderizar(res);
    }

    function recalcularDesdeManual() {
      const idx1 = Number(sel1.value);
      llenarOpciones(sel2, idx1, true);
      const pisos = [MOLDES[idx1]];

      if (sel2.value !== "") {
        const idx2 = Number(sel2.value);
        pisos.push(MOLDES[idx2]);
        llenarOpciones(sel3, idx2, true);
        if (sel3.value !== "") {
          pisos.push(MOLDES[Number(sel3.value)]);
        }
      } else {
        llenarOpciones(sel3, 0, true);
        sel3.value = "";
      }

      renderizar(armarResultado(pisos));
    }

    inputPorc.addEventListener("input", recalcularDesdeInput);
    checkPisos.addEventListener("change", recalcularDesdeInput);
    sel1.addEventListener("change", recalcularDesdeManual);
    sel2.addEventListener("change", recalcularDesdeManual);
    sel3.addEventListener("change", recalcularDesdeManual);
  }

  iniciarCalculadora("cat", true);
  iniciarCalculadora("ped", false);
})();

// Mantener visible el subrayado en el enlace de la página actual
document.addEventListener("DOMContentLoaded", () => {
  const paginaActual = window.location.pathname.split("/").pop() || "index.html";
  const enlacesNav = document.querySelectorAll(".navbar a:not(.logo-link)");

  enlacesNav.forEach((enlace) => {
    const href = enlace.getAttribute("href") || "";
    const destino = href.split("/").pop().split("#")[0].split("?")[0];

    if (destino === paginaActual) {
      enlace.classList.add("activo");
      enlace.setAttribute("aria-current", "page");
    }
  });
});

// Interactividad de Favoritos de la Casa (Mosaico 2x2) y Navbar Hero
document.addEventListener("DOMContentLoaded", () => {
  const navbarHero = document.getElementById("navbarPrincipal");
  if (navbarHero && navbarHero.classList.contains("navbar-hero")) {
    const actualizarNavbarScroll = () => {
      if (window.scrollY > 60) {
        navbarHero.classList.add("navbar--fija");
      } else {
        navbarHero.classList.remove("navbar--fija");
      }
    };

    actualizarNavbarScroll();
    window.addEventListener("scroll", actualizarNavbarScroll, { passive: true });
  }

  const tiles = document.querySelectorAll(".favorito-tile");
  if (!tiles.length) return;

  const titulo = document.getElementById("fav-titulo");
  const descripcion = document.getElementById("fav-descripcion");
  const hint = document.getElementById("fav-hint");
  const detalles = document.getElementById("fav-detalles");
  const porciones = document.getElementById("fav-porciones");
  const relleno = document.getElementById("fav-relleno");
  const precio = document.getElementById("fav-precio");
  const tiempo = document.getElementById("fav-tiempo");
  const btnOrdenar = document.getElementById("fav-btn-ordenar");

  tiles.forEach((tile) => {
    tile.addEventListener("click", () => {
      tiles.forEach((t) => t.classList.remove("activo"));
      tile.classList.add("activo");

      titulo.textContent = tile.dataset.producto || "";
      descripcion.textContent = tile.dataset.descripcion || "";
      porciones.textContent = tile.dataset.porciones || "";
      relleno.textContent = tile.dataset.relleno || "";
      precio.textContent = tile.dataset.precio || "";
      tiempo.textContent = tile.dataset.tiempo || "";

      hint.hidden = true;
      detalles.hidden = false;
      btnOrdenar.hidden = false;

      const params = new URLSearchParams({
        producto: tile.dataset.producto || "",
        porciones: tile.dataset.porcionesNum || "",
        precio: tile.dataset.precioNum || ""
      });
      btnOrdenar.href = `pedidos.html?${params.toString()}`;
    });
  });
});

// Alternar relleno artesanal según tipo de decoración en pedidos.html
document.addEventListener("DOMContentLoaded", () => {
  const radiosDecoracion = document.querySelectorAll('input[name="tipo_decoracion"]');
  const notaTradicional = document.getElementById("relleno-tradicional-nota");
  const grupoPersonalizado = document.getElementById("relleno-personalizado-grupo");
  const selectRelleno = document.getElementById("relleno");

  if (!radiosDecoracion.length || !notaTradicional || !grupoPersonalizado) return;

  function actualizarRelleno() {
    const activo = document.querySelector('input[name="tipo_decoracion"]:checked');
    const esPersonalizado = activo && activo.value === "Personalizado";

    notaTradicional.classList.toggle("oculto", esPersonalizado);
    grupoPersonalizado.classList.toggle("oculto", !esPersonalizado);

    if (!esPersonalizado && selectRelleno) {
      selectRelleno.value = "Leche condensada";
    }
  }

  radiosDecoracion.forEach((radio) => {
    radio.addEventListener("change", actualizarRelleno);
  });

  actualizarRelleno();
});

// Cambiar imagen de vista previa en pedidos.html al marcar "varios pisos"
document.addEventListener("DOMContentLoaded", () => {
  const checkPisos = document.getElementById("calc-pisos-ped");
  const selectProducto = document.getElementById("producto");
  const imgResumen = document.getElementById("resumen-producto-img");

  if (!checkPisos || !imgResumen) return;

  const IMG_VARIOS_PISOS = "img/personalizados/dospisos.webp";
  const IMG_BASE_GRANDE = "img/catalogo/especiales.webp";

  function actualizarImagenPisos() {
    if (checkPisos.checked) {
      imgResumen.src = IMG_VARIOS_PISOS;
      imgResumen.alt = "Queque de varios pisos";
    } else if (selectProducto) {
      const producto = selectProducto.value;
      const rutaOriginal =
        (typeof IMAGENES_PEDIDO !== "undefined" && IMAGENES_PEDIDO[producto]) ||
        IMG_BASE_GRANDE;
      imgResumen.src = rutaOriginal;
      imgResumen.alt = `Imagen de ${producto || "queque seleccionado"}`;
    }
  }

  checkPisos.addEventListener("change", actualizarImagenPisos);
});

// Imagen dinámica Decoración Tradicional con botones
document.addEventListener("DOMContentLoaded", () => {
  const botones = document.querySelectorAll(".trad-opcion");
  const imgEl = document.getElementById("tradImagen");
  const tituloEl = document.getElementById("tradTitulo");
  const descEl = document.getElementById("tradDescripcion");
  const btnPedir = document.getElementById("btnPedirTrad");

  if (!botones.length || !imgEl || !tituloEl || !descEl || !btnPedir) return;

  const DEFAULT_IMG = "img/default.webp";

  const datosTradicionales = {
    mini: {
      nombre: "Queque Mini",
      porciones: "2 porciones",
      imagen: "img/catalogo/qmin.webp",
      descripcion: "Ideal para reuniones pequeñas o un detalle tradicional. Miga suave, relleno de leche condensada, lustre de mantequilla, color y confitillo."
    },
    pequeno: {
      nombre: "Queque Pequeño",
      porciones: "10 a 12 porciones",
      imagen: "img/catalogo/qpeq.webp",
      descripcion: "El tamaño clásico para celebraciones en casa. Combina nuestro queque tradicional con relleno de leche condensada, lustre de mantequilla y confitillo."
    },
    mediano: {
      nombre: "Queque Mediano",
      porciones: "12 a 14 porciones",
      imagen: "img/catalogo/qmed.webp",
      descripcion: "Pensado para compartir en familia con mayor rendimiento. Conserva el relleno de leche condensada, lustre artesanal, color y toque de confitillo."
    }
  };

  let elegido = {
    nombre: "Queque Tradicional",
    porciones: "Por definir"
  };

  botones.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.tamano;
      const info = datosTradicionales[key];
      if (!info) return;

      botones.forEach((b) => b.classList.remove("activo"));
      btn.classList.add("activo");

      tituloEl.textContent = info.nombre;
      descEl.textContent = info.descripcion;
      btnPedir.textContent = `Pedir ${info.nombre}`;
      elegido = { nombre: info.nombre, porciones: info.porciones };

      imgEl.classList.add("cambiando");
      setTimeout(() => {
        imgEl.src = info.imagen || DEFAULT_IMG;
        imgEl.onerror = () => {
          imgEl.onerror = null;
          imgEl.src = DEFAULT_IMG;
        };
        imgEl.classList.remove("cambiando");
      }, 110);
    });
  });

  btnPedir.addEventListener("click", () => {
    if (typeof seleccionarProducto === "function") {
      seleccionarProducto(elegido.nombre, "", elegido.porciones);
    } else {
      window.location.href = "pedidos.html";
    }
  });
});

/* =========================================================
   SELECTOR DE QUEQUES GRANDES (GRANDE A 32)
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  const botonesGrande = document.querySelectorAll(".grande-opcion");
  const grandeImagen = document.getElementById("grandeImagen");
  const grandeDescripcion = document.getElementById("grandeDescripcion");
  const btnPedirGrande = document.getElementById("btnPedirGrande");

  if (!botonesGrande.length || !grandeImagen) return;

  const datosGrandes = {
    grande: {
      nombre: "Queque Grande",
      porciones: "20 a 24 porciones",
      precio: "17000",
      imagen: "img/catalogo/qgrd.webp",
      alt: "Queque Grande redondo con decoración tradicional",
      descripcion: "<strong>Queque Grande (Redondo):</strong> ideal para 20 a 24 porciones. Horneado con ingredientes reales, relleno de leche condensada cocida y lustre de mantequilla artesanal.",
      textoBoton: "Pedir Queque Grande"
    },
    20: {
      nombre: "Queque 20",
      porciones: "25 porciones",
      precio: "20000",
      imagen: "img/catalogo/q20.webp",
      alt: "Queque tamaño 20 redondo con decoración tradicional",
      descripcion: "<strong>Tamaño 20 (Redondo):</strong> opción clásica en formato redondo para reuniones familiares. Disponible con decoración tradicional o personalizada (mínimo 48 horas de anticipación).",
      textoBoton: "Pedir Tamaño 20"
    },
    24: {
      nombre: "Queque 24",
      porciones: "30 porciones",
      precio: "24000",
      imagen: "img/catalogo/q24.webp",
      alt: "Queque tamaño 24 cuadrado con decoración tradicional",
      descripcion: "<strong>Tamaño 24 (Cuadrado):</strong> excelente rendimiento para celebraciones medianas y cumpleaños. Relleno tradicional de leche condensada y lustre de mantequilla.",
      textoBoton: "Pedir Tamaño 24"
    },
    28: {
      nombre: "Queque 28",
      porciones: "35 porciones",
      precio: "28000",
      imagen: "img/catalogo/q28.webp",
      alt: "Queque tamaño 28 cuadrado con decoración tradicional",
      descripcion: "<strong>Tamaño 28 (Cuadrado):</strong> pensado para fiestas y eventos con bastantes invitados. Se prepara bajo pedido con al menos 48 horas de anticipación.",
      textoBoton: "Pedir Tamaño 28"
    },
    32: {
      nombre: "Queque 32",
      porciones: "40 porciones",
      precio: "32000",
      imagen: "img/catalogo/q32.webp",
      alt: "Queque tamaño 32 cuadrado con decoración tradicional",
      descripcion: "<strong>Tamaño 32 (Cuadrado):</strong> nuestro formato cuadrado de mayor capacidad para grandes celebraciones y actividades especiales.",
      textoBoton: "Pedir Tamaño 32"
    }
  };

  let elegidoGrande = {
    nombre: "Queque Grande",
    porciones: "20 a 24 porciones",
    precio: "17000"
  };

  botonesGrande.forEach((boton) => {
    boton.addEventListener("click", () => {
      const tamano = boton.dataset.tamano;
      const info = datosGrandes[tamano];
      if (!info) return;

      botonesGrande.forEach((b) => b.classList.remove("activo"));
      boton.classList.add("activo");

      elegidoGrande = {
        nombre: info.nombre,
        porciones: info.porciones,
        precio: info.precio
      };

      grandeImagen.classList.add("cambiando");
      setTimeout(() => {
        grandeImagen.src = info.imagen;
        grandeImagen.alt = info.alt;
        grandeImagen.classList.remove("cambiando");
      }, 150);

      if (grandeDescripcion) {
        grandeDescripcion.innerHTML = info.descripcion;
      }
      if (btnPedirGrande) {
        btnPedirGrande.textContent = info.textoBoton;
      }
    });
  });

  if (btnPedirGrande) {
    btnPedirGrande.addEventListener("click", () => {
      if (typeof seleccionarProducto === "function") {
        seleccionarProducto(elegidoGrande.nombre, elegidoGrande.precio, elegidoGrande.porciones);
      } else {
        window.location.href = "pedidos.html";
      }
    });
  }
});

/* =========================================================
   PÁGINA DE PERSONALIZADOS
   ========================================================= */

   // Ajustar altura de la franja lateral en personalizados.html hasta la mitad de #sec-infantiles
   
(function () {
  const franja = document.querySelector(".franja-lateral-pers");
  const mainEl = franja ? franja.closest("main") : null;
  const secInfantiles = document.getElementById("sec-infantiles");
  if (!franja || !mainEl || !secInfantiles) return;

  function actualizarAlturaFranja() {
    if (window.innerWidth < 900) {
      franja.style.removeProperty("--alto-franja-pers");
      return;
    }
    const mainRect = mainEl.getBoundingClientRect();
    const secRect = secInfantiles.getBoundingClientRect();
    const inicioSec = secRect.top - mainRect.top;
    const mitadSec = secRect.height / 2;
    const altoTotal = Math.max(200, Math.round(inicioSec + mitadSec));
    franja.style.setProperty("--alto-franja-pers", `${altoTotal}px`);
  }

  window.addEventListener("load", actualizarAlturaFranja);
  window.addEventListener("resize", actualizarAlturaFranja);
  actualizarAlturaFranja();
})();

// Abrir modal de detalles al hacer clic en cualquier tarjeta de Personalizados
(function () {
  const tarjetasPers = document.querySelectorAll(".pers-esp-tarjeta[data-estilo], .pers-unico-card");
  const modal = document.getElementById("modal-detalle");
  if (!tarjetasPers.length || !modal) return;

  const cerrarBtn = document.getElementById("modal-cerrar");
  const ordenarBtn = document.getElementById("btn-modal-ordenar");
  const mediaEl = document.getElementById("modal-media");
  const tituloEl = document.getElementById("modal-titulo");
  const precioEl = document.getElementById("modal-precio");
  const porcionesEl = document.getElementById("modal-porciones");
  const descEl = document.getElementById("modal-descripcion");

  let estiloActual = "";
  let imagenActual = "";

  function abrirModalPersonalizado(tarjeta) {
    const img = tarjeta.querySelector("img");
    imagenActual = img ? (img.getAttribute("src") || "") : "";
    const h3 = tarjeta.querySelector("h3");
    const etiqueta = tarjeta.querySelector(".card-etiqueta");

    const titulo = h3 ? h3.textContent.trim() : "Queque Personalizado";
    const tecnica = etiqueta ? etiqueta.textContent.trim() : "";
    estiloActual = tarjeta.dataset.estilo || `Queque Personalizado (${titulo})`;

    const descripcion =
      tarjeta.dataset.descripcion ||
      `Diseño personalizado (${tecnica ? tecnica.toLowerCase() : titulo.toLowerCase()}) sobre nuestras bases tradicionales con lustre de mantequilla artesanal. Preparado bajo pedido con al menos 48 horas de anticipación. En el siguiente paso podrás elegir el tamaño, porciones y relleno.`;

    if (tituloEl) tituloEl.textContent = titulo;
    if (precioEl) precioEl.textContent = "A cotizar según tamaño";
    if (porcionesEl) porcionesEl.textContent = "A elegir en pedidos (desde 12 porciones)";
    if (descEl) descEl.textContent = descripcion;

    if (mediaEl) {
      if (img && img.getAttribute("src")) {
        mediaEl.innerHTML = `<img src="${img.getAttribute("src")}" alt="${img.alt || titulo}">`;
      } else {
        mediaEl.innerHTML = `<span>${titulo}</span>`;
      }
    }

    modal.classList.add("activo");
    modal.setAttribute("aria-hidden", "false");
    if (cerrarBtn) cerrarBtn.focus();
  }

  tarjetasPers.forEach((tarjeta) => {
    tarjeta.addEventListener("click", () => abrirModalPersonalizado(tarjeta));
    tarjeta.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        abrirModalPersonalizado(tarjeta);
      }
    });
  });

  if (ordenarBtn) {
  ordenarBtn.addEventListener("click", () => {
    if (!estiloActual) return;
    modal.classList.remove("activo");
    modal.setAttribute("aria-hidden", "true");
    seleccionarProducto(estiloActual, "Por definir", "", imagenActual);
  });
}
})();

// Flujo progresivo de pasos en pedidos.html (01 -> 02 -> 03)
(function () {
  const selectProducto = document.getElementById("producto");
  const pasoDatos = document.getElementById("paso-datos");
  const btnContinuar = document.getElementById("btn-continuar-paso3");
  const radiosDecoracion = document.querySelectorAll('input[name="tipo_decoracion"]');
  const formulario = document.getElementById("formularioPedido");
  if (!selectProducto || !pasoDatos) return;

  function actualizarFlujoPasos() {
    const valor = (selectProducto.value || "").toLowerCase();

    // 1. Si no ha elegido nada, todo oculto (incluido el botón)
    if (!valor) {
      pasoDatos.classList.add("oculto");
      if (btnContinuar) btnContinuar.classList.add("oculto");
      return;
    }

    const esQueque = valor.includes("queque");
    const decoSeleccionada = document.querySelector('input[name="tipo_decoracion"]:checked')?.value;
    const esPersonalizado = valor.includes("personalizado") || decoSeleccionada === "Personalizado";

    // 2. Si es Personalizado o no es queque: flujo normal sin botón
    if (!esQueque || esPersonalizado) {
      pasoDatos.classList.remove("oculto");
      if (btnContinuar) btnContinuar.classList.add("oculto");
      return;
    }

    // 3. Si es queque Tradicional: mostrar botón hasta que el cliente continúe
    if (pasoDatos.classList.contains("oculto") && btnContinuar) {
      btnContinuar.classList.remove("oculto");
    }
  }

  selectProducto.addEventListener("change", () => {
    // Al cambiar a un queque tradicional, reinicia el paso 3 para que aparezca el botón
    const valor = (selectProducto.value || "").toLowerCase();
    if (valor.includes("queque") && !valor.includes("personalizado")) {
      pasoDatos.classList.add("oculto");
    }
    actualizarFlujoPasos();
  });

  radiosDecoracion.forEach((radio) => {
    radio.addEventListener("change", actualizarFlujoPasos);
  });

  if (btnContinuar) {
    btnContinuar.addEventListener("click", () => {
      pasoDatos.classList.remove("oculto");
      btnContinuar.classList.add("oculto");
      pasoDatos.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  if (formulario) {
    formulario.addEventListener("reset", () => {
      setTimeout(actualizarFlujoPasos, 0);
    });
  }

// Ejecuta al cargar por si el cliente viene preseleccionado desde Catálogo o Personalizados
  actualizarFlujoPasos();
})();

// Resumen vivo en tiempo real (columna lateral de pedidos.html)
(function () {
  const form = document.getElementById("formularioPedido");
  const ddDeco = document.getElementById("resumen-decoracion");
  const ddRelleno = document.getElementById("resumen-relleno");
  const ddColor = document.getElementById("resumen-color");
  const ddTecnicas = document.getElementById("resumen-tecnicas");
  const ddFecha = document.getElementById("resumen-fecha");

  if (!form || !ddDeco || !ddRelleno || !ddColor || !ddTecnicas || !ddFecha) return;

  const selectProducto = document.getElementById("producto");
  const selectRelleno = document.getElementById("relleno");
  const inputColor = document.getElementById("color_seleccionado");
  const inputColorOtro = document.getElementById("color_otro");
  const inputFecha = document.getElementById("fecha");
  const botonesColor = document.querySelectorAll(".color-btn");

  function formatearFechaResumen(valor) {
    if (!valor) return "Por definir";
    const fecha = new Date(valor);
    if (Number.isNaN(fecha.getTime())) return valor.replace("T", " ");
    return fecha.toLocaleString("es-CR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });
  }

  function actualizarResumenVivo() {
    const productoVal = (selectProducto?.value || "").toLowerCase();
    const esQueque = !productoVal || productoVal.includes("queque");

    // 1. Decoración
    const deco = document.querySelector('input[name="tipo_decoracion"]:checked')?.value || "Tradicional";
    ddDeco.textContent = esQueque ? deco : "No aplica";

    // 2. Relleno (con costo adicional en vivo)
    if (!esQueque) {
      ddRelleno.textContent = "Receta de la casa";
    } else {
      const { nombre: relNombre, costo: relCosto } = obtenerInfoRellenoWeb();
      ddRelleno.textContent = relCosto > 0
        ? `${relNombre} (+₡${relCosto.toLocaleString("es-CR")})`
        : relNombre;
    }

    // 3. Color
    if (!esQueque) {
      ddColor.textContent = "No aplica";
    } else {
      const colorBase = inputColor?.value || "";
      if (colorBase === "Otro") {
        const personalizado = inputColorOtro?.value.trim();
        ddColor.textContent = personalizado || "Personalizado (por escribir)";
      } else {
        ddColor.textContent = colorBase || "Sin seleccionar";
      }
    }

    // 4. Técnicas
    if (!esQueque || deco !== "Personalizado") {
      ddTecnicas.textContent = "Ninguna";
    } else {
      const marcadas = Array.from(document.querySelectorAll('input[name="extras_queque"]:checked'))
        .map((cb) => cb.value);
      ddTecnicas.textContent = marcadas.length ? marcadas.join(", ") : "Ninguna";
    }

    // 5. Fecha y hora de retiro
    ddFecha.textContent = formatearFechaResumen(inputFecha?.value || "");
  }

  form.addEventListener("change", actualizarResumenVivo);
  form.addEventListener("input", actualizarResumenVivo);

  botonesColor.forEach((btn) => {
    btn.addEventListener("click", () => setTimeout(actualizarResumenVivo, 0));
  });

  form.addEventListener("reset", () => setTimeout(actualizarResumenVivo, 0));

  // Sincronización inicial al cargar la página
  actualizarResumenVivo();
})();
// Atajos rápidos de porciones en pedidos.html
(function () {
  const botonesAtajo = document.querySelectorAll(".calc-atajo-btn");
  const inputPorc = document.getElementById("calc-porciones-ped");
  const checkPisos = document.getElementById("calc-pisos-ped");
  if (!botonesAtajo.length || !inputPorc) return;

  botonesAtajo.forEach((btn) => {
    btn.addEventListener("click", () => {
      botonesAtajo.forEach((b) => b.classList.remove("activo"));
      btn.classList.add("activo");

      inputPorc.value = btn.dataset.porciones || "";
      if (checkPisos) {
        checkPisos.checked = btn.dataset.pisos === "true";
        checkPisos.dispatchEvent(new Event("change"));
      }
      inputPorc.dispatchEvent(new Event("input"));
    });
  });

  // Quita el resaltado si el usuario escribe manualmente otro número
  inputPorc.addEventListener("input", () => {
    botonesAtajo.forEach((b) => {
      const coincidePorc = b.dataset.porciones === inputPorc.value;
      const coincidePisos = (b.dataset.pisos === "true") === Boolean(checkPisos?.checked);
      b.classList.toggle("activo", coincidePorc && coincidePisos);
    });
  });
})();

// Selector de fecha + rango horario en pedidos.html

// Selector de fecha + hora en pedidos.html (formato igual al POS)
(function () {
  const inputDia = document.getElementById("fecha-dia");
  const selectHora = document.getElementById("fecha-hora");
  const inputFechaOculto = document.getElementById("fecha");
  const selectProducto = document.getElementById("producto");
  const avisoFecha = document.getElementById("aviso-fecha");
  const ddFecha = document.getElementById("resumen-fecha");
  if (!inputDia || !selectHora || !inputFechaOculto) return;

  function calcularFechaMinima() {
    const prod = (selectProducto?.value || "").toLowerCase();
    const deco = document.querySelector('input[name="tipo_decoracion"]:checked')?.value;
    const requiere48h =
      prod.includes("grande") ||
      prod.includes("mayor") ||
      prod.includes("personalizado") ||
      deco === "Personalizado";

    const hoy = new Date();
    hoy.setDate(hoy.getDate() + (requiere48h ? 2 : 1));
    const pad = (n) => String(n).padStart(2, "0");
    const minStr = `${hoy.getFullYear()}-${pad(hoy.getMonth() + 1)}-${pad(hoy.getDate())}`;
    inputDia.min = minStr;

    if (avisoFecha) {
      const fechaValidaElegida = Boolean(inputDia.value && inputDia.value >= minStr);
      avisoFecha.classList.toggle("oculto", !requiere48h || fechaValidaElegida);
    }
  }

  function sincronizarFechaRetiro() {
    const dia = inputDia.value;
    const hora = selectHora.value;
    calcularFechaMinima();

    if (!dia) {
      inputFechaOculto.value = "";
      if (ddFecha) ddFecha.textContent = "Por definir";
      return;
    }

    // Formato ISO para Google Sheets y Calendario (igual al POS)
    inputFechaOculto.value = hora ? `${dia}T${hora}` : dia;

    // Formato legible para el Resumen Vivo
    const [anio, mes, d] = dia.split("-");
    const horaTexto = selectHora.options[selectHora.selectedIndex]?.text || "";
    if (ddFecha) {
      ddFecha.textContent = hora ? `${d}/${mes}/${anio} · ${horaTexto}` : `${d}/${mes}/${anio}`;
    }
  }

  inputDia.addEventListener("change", sincronizarFechaRetiro);
  selectHora.addEventListener("change", sincronizarFechaRetiro);
  selectProducto?.addEventListener("change", calcularFechaMinima);
  document.querySelectorAll('input[name="tipo_decoracion"]').forEach((r) => {
    r.addEventListener("change", calcularFechaMinima);
  });

  calcularFechaMinima();
})();

// Validación en pantalla sin alert() en pedidos.html
(function () {
  const form = document.getElementById("formularioPedido");
  const aviso = document.getElementById("pedido-error-aviso");
  if (!form || !aviso) return;

  function limpiarErrores() {
    aviso.textContent = "";
    aviso.classList.add("oculto");
    form.querySelectorAll(".campo-invalido").forEach((el) => {
      el.classList.remove("campo-invalido");
    });
  }

  function mostrarError(mensaje, campo) {
    aviso.textContent = mensaje;
    aviso.classList.remove("oculto");
    if (campo) {
      campo.classList.add("campo-invalido");
      campo.scrollIntoView({ behavior: "smooth", block: "center" });
      campo.focus({ preventScroll: true });
    }
  }

  // Limpia el borde rojo apenas el usuario corrige el campo
  form.addEventListener("input", (e) => {
    if (e.target.classList.contains("campo-invalido")) {
      e.target.classList.remove("campo-invalido");
    }
  });
  form.addEventListener("change", (e) => {
    if (e.target.classList.contains("campo-invalido")) {
      e.target.classList.remove("campo-invalido");
    }
  });

  // Se ejecuta en fase de captura antes del envío normal
  form.addEventListener(
    "submit",
    (e) => {
      limpiarErrores();

      const producto = document.getElementById("producto");
      const nombre = document.getElementById("nombre");
      const telefono = document.getElementById("telefono");
      const fechaDia = document.getElementById("fecha-dia");
      const fechaHora = document.getElementById("fecha-hora");

      if (!producto?.value) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return mostrarError("Por favor elige un producto o tamaño de queque.", producto);
      }

      if (!nombre?.value.trim() || nombre.value.trim().length < 2) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return mostrarError("Por favor escribe tu nombre completo.", nombre);
      }

      const soloDigitos = (telefono?.value || "").replace(/\D/g, "");
      if (soloDigitos.length < 8) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return mostrarError("Ingresa un número de WhatsApp válido (mínimo 8 dígitos).", telefono);
      }

      if (!fechaDia?.value) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return mostrarError("Selecciona la fecha en la que retirarás tu pedido.", fechaDia);
      }

      if (fechaDia.min && fechaDia.value < fechaDia.min) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return mostrarError("La fecha elegida no cumple con el tiempo mínimo de anticipación.", fechaDia);
      }

      if (!fechaHora?.value) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return mostrarError("Elige un rango horario aproximado para el retiro.", fechaHora);
      }
    },
    true
  );
})();

// Pequeño "asomo" horizontal en móvil para indicar que los filtros se deslizan
document.addEventListener("DOMContentLoaded", () => {
  if (window.innerWidth > 820) return;
  const filtros = document.querySelector(".catalogo-filtros");
  if (!filtros || filtros.scrollWidth <= filtros.clientWidth) return;

  setTimeout(() => {
    filtros.scrollTo({ left: 75, behavior: "smooth" });
    setTimeout(() => {
      filtros.scrollTo({ left: 0, behavior: "smooth" });
    }, 650);
  }, 500);
});