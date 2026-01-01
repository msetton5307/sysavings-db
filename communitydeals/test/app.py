from flask import Flask

app = Flask(__name__)

@app.route('/')
def home():
    return "Hello, Flask! bien"

@app.route('test/prueba')
def prueba():
    return "Esta es la página de prueba."

if __name__ == '__main__':
    app.run(debug=True)
