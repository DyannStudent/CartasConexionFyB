# CartasConexionFyB

Catálogo de cartas Pokémon Full Stack: un backend en Django REST Framework y un frontend en React + Vite que consume sus datos.

## Estructura

| Carpeta | Contenido |
|---|---|
| `Backend/` | Proyecto Django `proyectocartas` con la app `catalogo` (modelos `cartas`, `Vendedor` y `Cliente`, con CRUD). |
| `Frontend/` | Aplicación React + TypeScript. La pantalla principal (`Landing`) lista, crea, edita y elimina cartas. |

## Backend (Django)

Requiere Python y un servidor MySQL con una base de datos llamada `lab7`.

```powershell
cd Backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

El backend queda en `http://localhost:8000`:

- `GET/POST /cartas/`, `GET/PUT/DELETE /cartas/<id>/`
- `/vendedores/` y `/clientes/` con las mismas operaciones
- Panel de administración en `/admin/`

## Frontend (React + Vite)

Requiere Node.js.

```powershell
cd Frontend
npm install
Copy-Item .env.example .env
npm run dev
```

El frontend queda en `http://localhost:5173`. La URL del backend se toma de la variable `VITE_API_URL` del archivo `.env`.

## Pruebas

Backend (TestCase de Django):

```powershell
cd Backend
python manage.py test
```

Frontend (Jest y React Testing Library):

```powershell
cd Frontend
npm test
```
