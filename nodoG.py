class NodoG:
    def __init__(self, x, y):
        self.__x = x
        self.__y = y
        self.__visitado = False
        self.__vecinos = []

    @property
    def x(self): return self.__x
    @property
    def y(self): return self.__y
    @property
    def visitado(self): return self.__visitado
    @visitado.setter
    def visitado(self, condicion): self.__visitado = condicion
    @property
    def vecinos(self): return self.__vecinos
