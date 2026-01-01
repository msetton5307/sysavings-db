import sys
import os

# Añade el directorio de la aplicación a sys.path
sys.path.insert(0, '/var/www/communitydeals/test')

# Establece la variable de entorno FLASK_APP
os.environ['FLASK_APP'] = 'app'

from app import app as application
