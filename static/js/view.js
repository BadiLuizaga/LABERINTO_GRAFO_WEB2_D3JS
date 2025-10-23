// static/js/view.js
class LaberintoView {
    // ==== CONSTRUCTOR MODIFICADO (más robusto) ====
    constructor() {
        this.cellSize = 35;
        this.nodes = new Map();
        this.cells = new Map();
        
        // Elementos del DOM - CON VERIFICACIÓN
        this.svgLaberinto = d3.select('#svg-laberinto');
        this.svgGrafo = d3.select('#svg-grafo');
        this.btnGenerar = document.getElementById('generar-dfs');
        this.btnResolver = document.getElementById('solucionar-bfs');
        this.btnAStar = document.getElementById('a-star'); // <=== NUEVO
        this.statusElement = document.getElementById('status');
        
        // VERIFICAR que los elementos existen
        if (!this.btnGenerar || !this.btnResolver || !this.statusElement) {
            console.error('❌ No se encontraron elementos esenciales del DOM');
            return;
        }
        
        this.inicio = null;
        this.fin = null;
        this.laberintoGenerado = false;
        this.controller = null;
        
        this.inicializarEventos();
        this.setStatus('✅ Listo para generar laberinto');
    }

    setController(controller) {
        this.controller = controller;
    }

    inicializarEventos() {
        // Verificar que los botones existen antes de agregar eventos
        if (this.btnGenerar) {
            this.btnGenerar.addEventListener('click', async () => {
                const filas = parseInt(document.getElementById('filas').value) || 8;
                const columnas = parseInt(document.getElementById('columnas').value) || 8;
                
                if (this.controller) {
                    await this.controller.generarLaberinto(filas, columnas);
                }
            });
        }
        
        if (this.btnResolver) {
            this.btnResolver.addEventListener('click', async () => {
                if (this.controller) {
                    await this.controller.resolverLaberinto(this.inicio, this.fin);
                }
            });
        }
        
        // ==== A* - SOLO si el botón existe ====
        if (this.btnAStar) {
            this.btnAStar.addEventListener('click', async () => {
                if (this.controller) {
                    await this.controller.resolverConAStar(this.inicio, this.fin);
                }
            });
        } else {
            console.warn('⚠️ Botón A* no encontrado, pero la aplicación funcionará sin él');
        }
    }

    setStatus(mensaje) {
        this.statusElement.textContent = mensaje;
        console.log('Status:', mensaje);
    }

    setLoading(cargando) {
        this.btnGenerar.disabled = cargando;
        this.btnResolver.disabled = cargando;
        
        if (this.btnAStar) this.btnAStar.disabled = cargando;
    }

    // MÉTODOS DE DIBUJO Y VISUALIZACIÓN
    dibujarLaberinto(matriz, filas, columnas) {
        const width = columnas * this.cellSize;
        const height = filas * this.cellSize;
        
        this.svgLaberinto
            .attr('width', width)
            .attr('height', height)
            .attr('viewBox', `0 0 ${width} ${height}`);
        
        this.cells.clear();
        
        // Dibujar celdas y paredes
        for (let i = 1; i < matriz.length - 1; i += 2) {
            for (let j = 1; j < matriz[0].length - 1; j += 2) {
                const fila = (i - 1) / 2;
                const columna = (j - 1) / 2;
                this.crearCeldaLaberinto(matriz, i, j, fila, columna);
            }
        }
    }

    crearCeldaLaberinto(matriz, i, j, fila, columna) {
        const x = columna * this.cellSize;
        const y = fila * this.cellSize;
        const id = `${fila},${columna}`;
        
        // Grupo para la celda
        const grupo = this.svgLaberinto.append('g')
            .attr('class', 'celda')
            .attr('transform', `translate(${x}, ${y})`)
            .style('cursor', 'pointer')
            .on('click', () => this.manejarClickCelda(fila, columna));
        
        // Fondo de la celda
        const fondo = grupo.append('rect')
            .attr('width', this.cellSize)
            .attr('height', this.cellSize)
            .attr('fill', 'white')
            .attr('stroke', '#ddd')
            .attr('stroke-width', 1);
        
        // Almacenar referencia
        this.cells.set(id, { grupo, fondo, fila, columna, estado: 'normal' });
        
        // Dibujar paredes
        this.dibujarParedes(grupo, matriz, i, j);
    }

    dibujarParedes(grupo, matriz, i, j) {
        const wallSize = 4;
        const wallColor = document.body.classList.contains('dark-mode') ? '#666' : '#333';
        
        if (matriz[i][j-1] === 1) {
            grupo.append('rect')
                .attr('class', 'pared')
                .attr('x', 0)
                .attr('y', 0)
                .attr('width', wallSize)
                .attr('height', this.cellSize)
                .attr('fill', wallColor);  // <=== COLOR DINÁMICO
        }
        
        if (matriz[i][j+1] === 1) {
            grupo.append('rect')
                .attr('class', 'pared')
                .attr('x', this.cellSize - wallSize)
                .attr('y', 0)
                .attr('width', wallSize)
                .attr('height', this.cellSize)
                .attr('fill', wallColor);  // <=== COLOR DINÁMICO
        }
        
        if (matriz[i-1][j] === 1) {
            grupo.append('rect')
                .attr('class', 'pared')
                .attr('x', 0)
                .attr('y', 0)
                .attr('width', this.cellSize)
                .attr('height', wallSize)
                .attr('fill', wallColor);  // <=== COLOR DINÁMICO
        }
        
        if (matriz[i+1][j] === 1) {
            grupo.append('rect')
                .attr('class', 'pared')
                .attr('x', 0)
                .attr('y', this.cellSize - wallSize)
                .attr('width', this.cellSize)
                .attr('height', wallSize)
                .attr('fill', wallColor);  // <=== COLOR DINÁMICO
        }
    }

    manejarClickCelda(fila, columna) {
        if (!this.laberintoGenerado) return;
        
        const id = `${fila},${columna}`;
        const celda = this.cells.get(id);
        
        if (!celda) return;
        
        // Notificar al controller
        if (this.controller) {
            this.controller.onCeldaClick(fila, columna);
        }
        
        // Resetear selecciones anteriores si es necesario
        if (celda.estado === 'inicio') {
            celda.fondo.attr('fill', 'white');
            celda.estado = 'normal';
            this.inicio = null;
        } else if (celda.estado === 'fin') {
            celda.fondo.attr('fill', 'white');
            celda.estado = 'normal';
            this.fin = null;
        } else {
            // Nueva selección
            if (!this.inicio) {
                celda.fondo.attr('fill', '#4CAF50');
                celda.estado = 'inicio';
                this.inicio = [fila, columna];
                this.setStatus(`✅ INICIO seleccionado: (${fila},${columna}). Selecciona FIN`);
            } else if (!this.fin) {
                celda.fondo.attr('fill', '#f44336');
                celda.estado = 'fin';
                this.fin = [fila, columna];
                this.setStatus(`🎯 INICIO: (${this.inicio[0]},${this.inicio[1]}), FIN: (${fila},${columna})`);
                this.btnResolver.disabled = false;
            }
        }
    }

    async animarDFS(recorrido) {
        this.svgGrafo.selectAll('*').remove();
        this.nodes.clear();
        
        const filas = parseInt(document.getElementById('filas').value) || 8;
        const columnas = parseInt(document.getElementById('columnas').value) || 8;
        const width = columnas * this.cellSize;
        const height = filas * this.cellSize;
        
        this.svgGrafo
            .attr('width', width)
            .attr('height', height)
            .attr('viewBox', `0 0 ${width} ${height}`);
        
        return new Promise((resolve) => {
            let index = 0;
            
            const animar = () => {
                if (index < recorrido.length) {
                    const [fila, columna] = recorrido[index];
                    this.crearNodo(fila, columna, '#2196F3');
                    index++;
                    setTimeout(animar, 50);
                } else {
                    resolve();
                }
            };
            
            animar();
        });
    }

    crearNodo(fila, columna, color) {
        const x = columna * this.cellSize + this.cellSize / 2;
        const y = fila * this.cellSize + this.cellSize / 2;
        const id = `${fila},${columna}`;
        
        const node = this.svgGrafo.append('circle')
            .attr('cx', x)
            .attr('cy', y)
            .attr('r', 6)
            .attr('fill', color)
            .attr('stroke', '#000')
            .attr('stroke-width', 1.5);
        
        this.nodes.set(id, { node, fila, columna });
    }

    dibujarConexiones(conexiones) {
        conexiones.forEach(([nodo1, nodo2]) => {
            this.dibujarArista(nodo1[0], nodo1[1], nodo2[0], nodo2[1]);
        });
    }

    dibujarArista(fila1, col1, fila2, col2) {
        const x1 = col1 * this.cellSize + this.cellSize / 2;
        const y1 = fila1 * this.cellSize + this.cellSize / 2;
        const x2 = col2 * this.cellSize + this.cellSize / 2;
        const y2 = fila2 * this.cellSize + this.cellSize / 2;
        
        this.svgGrafo.append('line')
            .attr('x1', x1)
            .attr('y1', y1)
            .attr('x2', x2)
            .attr('y2', y2)
            .attr('stroke', '#666')
            .attr('stroke-width', 2)
            .attr('stroke-linecap', 'round');
    }

    async animarSolucion(recorridoBFS, camino) {
        await this.animarRecorridoBFS(recorridoBFS);
        await this.animarCaminoSolucion(camino);
    }

        // ==== ANIMACIÓN A* (AGREGAR DESPUÉS DE animarSolucion) ====
    async animarSolucionAStar(recorridoAStar, camino) {
        // Solo mostrar el camino solución para A* también
        await this.animarCaminoSolucionAStar(camino);
    }

    animarCaminoSolucionAStar(camino) {
        return new Promise((resolve) => {
            let index = 0;
            
            const animar = () => {
                if (index < camino.length) {
                    const [fila, columna] = camino[index];
                    const celdaId = `${fila},${columna}`;
                    const nodeId = `${fila},${columna}`;
                    
                    // Resaltar celda en el laberinto (color diferente para A*)
                    const celda = this.cells.get(celdaId);
                    if (celda && celda.estado !== 'inicio' && celda.estado !== 'fin') {
                        celda.fondo
                            .transition()
                            .duration(300)
                            .attr('fill', '#9C27B0');  // Púrpura para A*
                    }
                    
                    // Resaltar nodo en el grafo
                    const node = this.nodes.get(nodeId);
                    if (node) {
                        node.node
                            .transition()
                            .duration(300)
                            .attr('fill', '#9C27B0')  // Púrpura para A*
                            .attr('r', 8);
                    }
                    
                    // Dibujar conexiones del camino (color A*)
                    if (index > 0) {
                        const [prevFila, prevCol] = camino[index - 1];
                        this.dibujarConexionCaminoAStar(prevFila, prevCol, fila, columna);
                    }
                    
                    index++;
                    setTimeout(animar, 100);
                } else {
                    resolve();
                }
            };
            
            animar();
        });
    }

    dibujarConexionCaminoAStar(fila1, col1, fila2, col2) {
        const x1 = col1 * this.cellSize + this.cellSize / 2;
        const y1 = fila1 * this.cellSize + this.cellSize / 2;
        const x2 = col2 * this.cellSize + this.cellSize / 2;
        const y2 = fila2 * this.cellSize + this.cellSize / 2;
        
        this.svgGrafo.append('line')
            .attr('x1', x1)
            .attr('y1', y1)
            .attr('x2', x2)
            .attr('y2', y2)
            .attr('stroke', '#9C27B0')  // Púrpura para A*
            .attr('stroke-width', 3)
            .attr('stroke-linecap', 'round');
    }

    animarRecorridoBFS(recorrido) {
        return new Promise((resolve) => {
            let index = 0;
            
            const animar = () => {
                if (index < recorrido.length) {
                    const [fila, columna] = recorrido[index];
                    const id = `${fila},${columna}`;
                    const node = this.nodes.get(id);
                    
                    if (node) {
                        node.node
                            .transition()
                            .duration(300)
                            .attr('fill', '#FFC107');
                    }
                    
                    index++;
                    setTimeout(animar, 70);
                } else {
                    resolve();
                }
            };
            
            animar();
        });
    }

    animarCaminoSolucion(camino) {
        return new Promise((resolve) => {
            let index = 0;
            
            const animar = () => {
                if (index < camino.length) {
                    const [fila, columna] = camino[index];
                    const celdaId = `${fila},${columna}`;
                    const nodeId = `${fila},${columna}`;
                    
                    // Resaltar celda en el laberinto
                    const celda = this.cells.get(celdaId);
                    if (celda && celda.estado !== 'inicio' && celda.estado !== 'fin') {
                        celda.fondo
                            .transition()
                            .duration(300)
                            .attr('fill', '#FFEB3B');
                    }
                    
                    // Resaltar nodo en el grafo
                    const node = this.nodes.get(nodeId);
                    if (node) {
                        node.node
                            .transition()
                            .duration(300)
                            .attr('fill', '#FF9800')
                            .attr('r', 8);
                    }
                    
                    // Dibujar conexiones del camino
                    if (index > 0) {
                        const [prevFila, prevCol] = camino[index - 1];
                        this.dibujarConexionCamino(prevFila, prevCol, fila, columna);
                    }
                    
                    index++;
                    setTimeout(animar, 100);
                } else {
                    resolve();
                }
            };
            
            animar();
        });
    }

    dibujarConexionCamino(fila1, col1, fila2, col2) {
        const x1 = col1 * this.cellSize + this.cellSize / 2;
        const y1 = fila1 * this.cellSize + this.cellSize / 2;
        const x2 = col2 * this.cellSize + this.cellSize / 2;
        const y2 = fila2 * this.cellSize + this.cellSize / 2;
        
        this.svgGrafo.append('line')
            .attr('x1', x1)
            .attr('y1', y1)
            .attr('x2', x2)
            .attr('y2', y2)
            .attr('stroke', '#FF9800')
            .attr('stroke-width', 3)
            .attr('stroke-linecap', 'round');
    }

    limpiarVisualizacion() {
        this.svgLaberinto.selectAll('*').remove();
        this.svgGrafo.selectAll('*').remove();
        this.nodes.clear();
        this.cells.clear();
        this.inicio = null;
        this.fin = null;
        this.laberintoGenerado = false;
        this.btnResolver.disabled = true;
    }
    aplicarModoOscuro(esOscuro) {
        if (esOscuro) {
            document.body.classList.add('dark-mode');
            // Ajustar colores de las celdas para modo oscuro
            this.ajustarColoresModoOscuro();
        } else {
            document.body.classList.remove('dark-mode');
            this.revertirColoresModoClaro();
        }
    }

    ajustarColoresModoOscuro() {
        // Ajustar colores de las celdas existentes
        this.svgLaberinto.selectAll('rect.cell')
            .filter(function() {
                const fill = d3.select(this).attr('fill');
                return fill === 'white' || fill === '#f0f0f0';
            })
            .attr('fill', '#2d2d2d');
    }

    revertirColoresModoClaro() {
        // Revertir colores de las celdas
        this.svgLaberinto.selectAll('rect.cell')
            .filter(function() {
                const fill = d3.select(this).attr('fill');
                return fill === '#2d2d2d';
            })
            .attr('fill', 'white');
    }
}