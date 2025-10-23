import random
import heapq
from grafo import Grafo

class Model:
    def __init__(self, filas, columnas):
        self.filas = filas
        self.columnas = columnas
        self.__grafo = Grafo(filas, columnas)

    def resetear_visitados(self):
        for i in range(self.__grafo.filas):
            for j in range(self.__grafo.columnas):
                self.__grafo.obtener_nodo(i, j).visitado = False

    def generar_laberinto(self, inicio_x=None, inicio_y=None):
        if inicio_x is None: inicio_x = random.randint(0, self.filas - 1)
        if inicio_y is None: inicio_y = random.randint(0, self.columnas - 1)

        self.resetear_visitados()
        recorrido_dfs = [(inicio_x, inicio_y)]
        stack = [(inicio_x, inicio_y)]
        self.__grafo.obtener_nodo(inicio_x, inicio_y).visitado = True

        while stack:
            x, y = stack[-1]
            vecinos = []
            for dx, dy in [(-1,0),(0,1),(1,0),(0,-1)]:
                nx, ny = x + dx, y + dy
                if self.__grafo.es_valido(nx, ny):
                    vecino = self.__grafo.obtener_nodo(nx, ny)
                    if not vecino.visitado: vecinos.append((nx, ny))

            if vecinos:
                nx, ny = random.choice(vecinos)
                self.__grafo.conectar(x, y, nx, ny)
                self.__grafo.obtener_nodo(nx, ny).visitado = True
                recorrido_dfs.append((nx, ny))
                stack.append((nx, ny))
            else: stack.pop()
        
        return recorrido_dfs

    def generar_matriz_laberinto(self):
        filas, columnas = self.filas, self.columnas
        alto = 2 * filas + 1
        ancho = 2 * columnas + 1
        matriz = [[1 for _ in range(ancho)] for _ in range(alto)]

        for i in range(filas):
            for j in range(columnas):
                x = 2 * i + 1
                y = 2 * j + 1
                matriz[x][y] = 0
                nodo = self.__grafo.obtener_nodo(i, j)
                for (vx, vy) in nodo.vecinos:
                    dx, dy = vx - i, vy - j
                    matriz[x + dx][y + dy] = 0

        return matriz

    def obtener_conexiones(self):
        conexiones = set()
        for i in range(self.filas):
            for j in range(self.columnas):
                origen = (i, j)
                for destino in self.__grafo.obtener_nodo(i, j).vecinos:
                    conexiones.add(tuple(sorted([origen, destino])))
        return list(conexiones)

    def bfs_camino(self, inicio_x, inicio_y, fin_x, fin_y):
        self.resetear_visitados()
        queue = [(inicio_x, inicio_y)]
        padres = {}
        recorrido_bfs = []
        self.__grafo.obtener_nodo(inicio_x, inicio_y).visitado = True

        while queue:
            x, y = queue.pop(0)
            recorrido_bfs.append((x, y))

            if (x, y) == (fin_x, fin_y):
                camino = []
                current_x, current_y = x, y
                while (current_x, current_y) != (inicio_x, inicio_y):
                    camino.append((current_x, current_y))
                    current_x, current_y = padres[(current_x, current_y)]
                camino.append((inicio_x, inicio_y))
                camino.reverse()
                return {'camino': camino, 'recorrido_bfs': recorrido_bfs}

            nodo_actual = self.__grafo.obtener_nodo(x, y)
            for (vx, vy) in nodo_actual.vecinos:
                nodo_vecino = self.__grafo.obtener_nodo(vx, vy)
                if not nodo_vecino.visitado:
                    nodo_vecino.visitado = True
                    padres[(vx, vy)] = (x, y)
                    queue.append((vx, vy))

        return {'camino': [], 'recorrido_bfs': recorrido_bfs}

        # ==== MÉTODO A* ====
    def a_star_camino(self, inicio_x, inicio_y, fin_x, fin_y):
        """Algoritmo A* para encontrar camino más corto usando heurística"""
        self.resetear_visitados()
        
        # Función heurística Manhattan (admisible)
        def heuristic(x1, y1, x2, y2):
            return abs(x1 - x2) + abs(y1 - y2)
        
        # Estructuras para A*
        g_costs = [[float('inf') for _ in range(self.columnas)] for _ in range(self.filas)]
        padres = {}
        open_set = []  # Min-heap: (f_score, x, y)
        
        # Inicializar inicio
        g_costs[inicio_x][inicio_y] = 0
        f_start = heuristic(inicio_x, inicio_y, fin_x, fin_y)
        heapq.heappush(open_set, (f_start, inicio_x, inicio_y))
        recorrido_a_star = []
        
        while open_set:
            f_current, x, y = heapq.heappop(open_set)
            
            # Si ya visitamos este nodo, continuar
            if self.__grafo.obtener_nodo(x, y).visitado:
                continue
                
            # Marcar como visitado y agregar al recorrido
            self.__grafo.obtener_nodo(x, y).visitado = True
            recorrido_a_star.append((x, y))
            
            # Si llegamos al fin, reconstruir camino
            if (x, y) == (fin_x, fin_y):
                camino = []
                current_x, current_y = x, y
                while (current_x, current_y) != (inicio_x, inicio_y):
                    camino.append((current_x, current_y))
                    current_x, current_y = padres[(current_x, current_y)]
                camino.append((inicio_x, inicio_y))
                camino.reverse()
                return {'camino': camino, 'recorrido_a_star': recorrido_a_star}
            
            # Explorar vecinos
            nodo_actual = self.__grafo.obtener_nodo(x, y)
            for (vx, vy) in nodo_actual.vecinos:
                if not self.__grafo.obtener_nodo(vx, vy).visitado:
                    # Costo g (siempre 1 en laberintos simples)
                    tentative_g = g_costs[x][y] + 1
                    
                    if tentative_g < g_costs[vx][vy]:
                        # Actualizar costos y padre
                        g_costs[vx][vy] = tentative_g
                        padres[(vx, vy)] = (x, y)
                        
                        # Calcular f = g + h
                        f_score = tentative_g + heuristic(vx, vy, fin_x, fin_y)
                        heapq.heappush(open_set, (f_score, vx, vy))
        
        return {'camino': [], 'recorrido_a_star': recorrido_a_star}
    @property
    def grafo(self): return self.__grafo
