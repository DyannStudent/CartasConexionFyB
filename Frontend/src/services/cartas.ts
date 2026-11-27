export interface Carta {
  id: number;
  nombre: string;
  rareza: string;
  precio: string;
}

export interface CartaInput {
  nombre: string;
  rareza: string;
  precio: string;
}

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/+$/, '');
const API_URL = `${API_BASE_URL}/cartas/`;

async function request(url: string, options?: RequestInit): Promise<Response> {
  const response = await fetch(url, options);

  if (!response.ok) {
    const body = await response.text();
    let message = `Error ${response.status}: no se pudo completar la solicitud.`;

    if (body) {
      try {
        const details: unknown = JSON.parse(body);
        if (typeof details === 'string') {
          message = details;
        } else if (typeof details === 'object' && details !== null) {
          message = Object.entries(details)
            .map(([field, errors]) => {
              const description = Array.isArray(errors) ? errors.join(', ') : String(errors);
              return `${field}: ${description}`;
            })
            .join(' ');
        }
      } catch {
        message = body;
      }
    }

    throw new Error(message);
  }

  return response;
}

function parseCarta(data: unknown): Carta {
  if (
    typeof data !== 'object' ||
    data === null ||
    !('id' in data) ||
    !('nombre' in data) ||
    !('rareza' in data) ||
    !('precio' in data) ||
    typeof data.id !== 'number' ||
    typeof data.nombre !== 'string' ||
    typeof data.rareza !== 'string' ||
    (typeof data.precio !== 'string' && typeof data.precio !== 'number')
  ) {
    throw new Error('El backend devolvió una carta con un formato inesperado.');
  }

  return {
    id: data.id,
    nombre: data.nombre,
    rareza: data.rareza,
    precio: String(data.precio),
  };
}

export async function obtenerCartas(): Promise<Carta[]> {
  const response = await request(API_URL);
  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error('El backend devolvió un catálogo con un formato inesperado.');
  }

  return data.map((item: unknown) => parseCarta(item));
}

export async function crearCarta(carta: CartaInput): Promise<Carta> {
  const response = await request(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(carta),
  });

  return parseCarta(await response.json());
}

export async function actualizarCarta(id: number, carta: CartaInput): Promise<Carta> {
  const response = await request(`${API_URL}${id}/`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(carta),
  });

  return parseCarta(await response.json());
}

export async function eliminarCarta(id: number): Promise<void> {
  await request(`${API_URL}${id}/`, { method: 'DELETE' });
}
