from flask import Flask, render_template, jsonify, request
from model import Model

app = Flask(__name__, static_folder='static')
print(" Servidor Flask iniciado")

laberinto_actual = None
modelo_actual = None

@app.route('/')
def index(): 
    return render_template('index.html')

@app.route('/generar_laberinto', methods=['POST'])
def generar_laberinto():
    global laberinto_actual, modelo_actual
    try:
        data = request.get_json()
        filas = int(data['filas'])
        columnas = int(data['columnas'])
        
        modelo_actual = Model(filas, columnas)
        recorrido_dfs = modelo_actual.generar_laberinto()
        matriz_laberinto = modelo_actual.generar_matriz_laberinto()
        conexiones = modelo_actual.obtener_conexiones()
        
        laberinto_actual = {'matriz': matriz_laberinto, 'conexiones': conexiones, 'recorrido_dfs': recorrido_dfs}
        
        return jsonify({
            'success': True,
            'matriz': matriz_laberinto,
            'recorrido_dfs': recorrido_dfs,
            'conexiones': conexiones,
            'filas': filas,
            'columnas': columnas
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/resolver_laberinto', methods=['POST'])
def resolver_laberinto():
    global modelo_actual
    try:
        if not modelo_actual: 
            return jsonify({'success': False, 'error': 'Genere un laberinto primero'}), 400
        data = request.get_json()
        inicio = data['inicio']
        fin = data['fin']
        resultado = modelo_actual.bfs_camino(inicio[0], inicio[1], fin[0], fin[1])
        return jsonify({
            'success': True, 
            'camino': resultado['camino'], 
            'recorrido_bfs': resultado['recorrido_bfs']
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
    
# ==== RUTA A* ====
@app.route('/a_star_laberinto', methods=['POST'])
def a_star_laberinto():
    global modelo_actual
    try:
        if not modelo_actual: 
            return jsonify({'success': False, 'error': 'Genere un laberinto primero'}), 400
        
        data = request.get_json()
        inicio = data['inicio']
        fin = data['fin']
        
        resultado = modelo_actual.a_star_camino(inicio[0], inicio[1], fin[0], fin[1])
        return jsonify({
            'success': True, 
            'camino': resultado['camino'], 
            'recorrido_a_star': resultado['recorrido_a_star']
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
    
if __name__ == '__main__':
    print("http://localhost:5000")
    app.run(debug=True, port=5000)