from nodoG import NodoG

class Grafo:
    def __init__(self, filas, columnas):
        self.__filas = filas
        self.__columnas = columnas
        self.__nodos = [[NodoG(i, j) for j in range(columnas)] for i in range(filas)]

    @property
    def filas(self): return self.__filas
    @property
    def columnas(self): return self.__columnas
    def obtener_nodo(self, x, y): return self.__nodos[x][y]

    def conectar(self, x1, y1, x2, y2):
        nodo1 = self.__nodos[x1][y1]
        nodo2 = self.__nodos[x2][y2]
        if (x2, y2) not in nodo1.vecinos: nodo1.vecinos.append((x2, y2))
        if (x1, y1) not in nodo2.vecinos: nodo2.vecinos.append((x1, y1))

    def es_valido(self, x, y): return 0 <= x < self.__filas and 0 <= y < self.__columnas
