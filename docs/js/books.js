<!-- ========== JS de la estantería ========== -->
    (function () {
        const lista = document.querySelector(".info-container");
        const mueble = document.getElementById("estanteriaMueble");
        if (!lista || !mueble) return;

        // Colores apagados, tipo lomos de libros de toda la vida
        const PALETA = [
            "#7b2d26", "#1f3a5f", "#2f5d50", "#b5832f", "#4a3b5c",
            "#a24f2a", "#26413c", "#5c6b73", "#8c2f39", "#3d2b1f",
            "#c9b27c", "#40576b"
        ];

        // Número estable a partir del título: el mismo libro siempre sale igual
        function hash(texto) {
            let h = 0;
            for (let i = 0; i < texto.length; i++) {
                h = (h * 31 + texto.charCodeAt(i)) >>> 0;
            }
            return h;
        }

        // Elige texto claro u oscuro según la luminosidad del fondo
        function colorTexto(hex) {
            const n = parseInt(hex.replace("#", ""), 16);
            const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
            const luminosidad = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            return luminosidad > 0.6 ? "#2b2118" : "#f6efe2";
        }

        // 1. Leer la lista existente y agruparla en estantes
        const estantes = [];
        let actual = null;
        let modo = null; // "leyendo" | "leidos"

        Array.from(lista.children).forEach(function (el) {
            if (el.tagName === "H3") {
                modo = /leyendo/i.test(el.textContent) ? "leyendo" : "leidos";
                if (modo === "leyendo") {
                    actual = { titulo: "Leyendo ahora", leyendo: true, libros: [] };
                    estantes.push(actual);
                }
            } else if (el.tagName === "H4") {
                actual = { titulo: el.textContent.trim(), leyendo: false, libros: [] };
                estantes.push(actual);
            } else if (el.tagName === "UL" && actual) {
                el.querySelectorAll("li").forEach(function (li) {
                    const titulo = (li.querySelector("b") || li).textContent.trim();
                    const autor = li.querySelector("i") ? li.querySelector("i").textContent.trim() : "";
                    const h = hash(titulo);
                    actual.libros.push({
                        titulo: titulo,
                        autor: autor,
                        item: li,
                        leyendo: actual.leyendo,
                        lomo: li.dataset.lomo || "",
                        color: li.dataset.color || PALETA[h % PALETA.length],
                        alto: parseInt(li.dataset.alto, 10) || 150 + (h % 45),
                        ancho: parseInt(li.dataset.ancho, 10) || 34 + ((h >> 3) % 20)
                    });
                });
            }
        });

        // 2. Dibujar los estantes
        let seleccionado = null;
        let seleccionadoItem = null;

        estantes.forEach(function (estante) {
            if (!estante.libros.length) return;

            const titulo = document.createElement("h4");
            titulo.className = "estante-titulo";
            titulo.textContent = estante.titulo;

            const fila = document.createElement("div");
            fila.className = "estante-fila";

            const libros = document.createElement("div");
            libros.className = "estante-libros";

            estante.libros.forEach(function (libro) {
                const boton = document.createElement("button");
                boton.type = "button";
                boton.className = "libro" + (libro.leyendo ? " leyendo" : "") + (libro.lomo ? " con-imagen" : "");
                boton.setAttribute("aria-pressed", "false");
                boton.setAttribute("aria-label", libro.titulo + (libro.autor ? ", de " + libro.autor : ""));
                boton.style.setProperty("--h", libro.alto + "px");
                boton.style.setProperty("--w", libro.ancho + "px");
                boton.style.setProperty("--bg", libro.color);
                boton.style.setProperty("--fg", colorTexto(libro.color));
                if (libro.lomo) {
                    boton.style.backgroundImage = "url('" + libro.lomo.replace(/'/g, "%27") + "')";
                }

                const texto = document.createElement("span");
                texto.className = "libro-titulo";
                texto.textContent = libro.titulo;
                boton.appendChild(texto);

                boton.addEventListener("click", function () { seleccionar(boton, libro); });

                // Lista -> estantería: pulsar el nombre resalta el libro
                libro.boton = boton;
                libro.item.classList.add("libro-item");
                libro.item.tabIndex = 0;
                libro.item.addEventListener("click", function () {
                    seleccionar(boton, libro);
                    if (seleccionado === boton) {
                        boton.scrollIntoView({ block: "nearest", inline: "center" });
                    }
                });
                libro.item.addEventListener("keydown", function (e) {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        libro.item.click();
                    }
                });
                libros.appendChild(boton);
            });

            const tabla = document.createElement("div");
            tabla.className = "estante-tabla";

            fila.appendChild(libros);
            fila.appendChild(tabla);
            mueble.appendChild(titulo);
            mueble.appendChild(fila);
        });

        // 3. Seleccionar / deseleccionar: sirve tanto desde la estantería como desde la lista
        function seleccionar(boton, libro) {
            if (seleccionado === boton) { limpiar(); return; }
            limpiar();
            seleccionado = boton;
            seleccionadoItem = libro.item;
            boton.setAttribute("aria-pressed", "true");
            libro.item.classList.add("subrayado");
        }

        function limpiar() {
            if (seleccionado) seleccionado.setAttribute("aria-pressed", "false");
            if (seleccionadoItem) seleccionadoItem.classList.remove("subrayado");
            seleccionado = null;
            seleccionadoItem = null;
        }

        // Escape quita el subrayado
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && seleccionado) limpiar();
        });
    })();

