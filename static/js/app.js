// static/js/app.js
class LaberintoController {
    constructor(view) {
        this.view = view;
        this.view.setController(this);
        
        console.log('✅ Controller inicializado');
    }

    async generarLaberinto(filas, columnas) {
        try {
            this.view.setLoading(true);
            this.view.setStatus('🔄 Generando laberinto con DFS...');
            
            const response = await fetch('/generar_laberinto', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ filas, columnas })
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.view.limpiarVisualizacion();
                this.view.dibujarLaberinto(data.matriz, data.filas, data.columnas);
                
                // Animar generación DFS
                await this.view.animarDFS(data.recorrido_dfs);
                
                // Dibujar conexiones del grafo
                this.view.dibujarConexiones(data.conexiones);
                
                this.view.laberintoGenerado = true;
                this.view.setStatus('✅ Laberinto generado! Haz CLIC para seleccionar INICIO (verde) y FIN (rojo)');
                return true;
            } else {
                throw new Error(data.error);
            }
        } catch (error) {
            this.view.setStatus('❌ Error: ' + error.message);
            alert('Error al generar laberinto: ' + error.message);
            return false;
        } finally {
            this.view.setLoading(false);
        }
    }

    async resolverLaberinto(inicio, fin) {
        if (!inicio || !fin) {
            alert('Por favor selecciona INICIO (verde) y FIN (rojo) primero');
            return false;
        }
        
        try {
            this.view.setLoading(true);
            this.view.setStatus('🔍 Resolviendo laberinto con BFS...');
            
            const response = await fetch('/resolver_laberinto', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ inicio, fin })
            });
            
            const data = await response.json();
            
            if (data.success) {
                if (data.camino.length > 0) {
                    await this.view.animarSolucion(data.recorrido_bfs, data.camino);
                    this.view.setStatus('✅ ¡Solución encontrada!');
                    return true;
                } else {
                    this.view.setStatus('❌ No se encontró camino entre los puntos seleccionados');
                    return false;
                }
            } else {
                throw new Error(data.error);
            }
        } catch (error) {
            this.view.setStatus('❌ Error: ' + error.message);
            alert('Error al resolver laberinto: ' + error.message);
            return false;
        } finally {
            this.view.setLoading(false);
        }
    }

        // ==== MÉTODO A* (AGREGAR DESPUÉS DE resolverLaberinto) ====
    async resolverConAStar(inicio, fin) {
        if (!inicio || !fin) {
            alert('Por favor selecciona INICIO (verde) y FIN (rojo) primero');
            return false;
        }
        
        try {
            this.view.setLoading(true);
            this.view.setStatus('🧠 Resolviendo con A*...');
            
            const response = await fetch('/a_star_laberinto', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ inicio, fin })
            });
            
            const data = await response.json();
            
            if (data.success) {
                if (data.camino.length > 0) {
                    await this.view.animarSolucionAStar(data.recorrido_a_star, data.camino);
                    this.view.setStatus('✅ ¡Solución A* encontrada!');
                    return true;
                } else {
                    this.view.setStatus('❌ No se encontró camino con A*');
                    return false;
                }
            } else {
                throw new Error(data.error);
            }
        } catch (error) {
            this.view.setStatus('❌ Error A*: ' + error.message);
            alert('Error al resolver con A*: ' + error.message);
            return false;
        } finally {
            this.view.setLoading(false);
        }
    }

    onCeldaClick(fila, columna) {
        // El controller puede agregar lógica adicional aquí si es necesario
        console.log(`Controller: Celda clickeada (${fila}, ${columna})`);
    }
}