import { crearCarta, eliminarCarta } from './cartas';

function respuestaJson(datos: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => datos,
    text: async () => JSON.stringify(datos),
  } as Response;
}

describe('servicio de cartas', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock;
  });

  test('crearCarta envía un POST con la carta en JSON y devuelve la carta creada', async () => {
    const nueva = { nombre: 'Bulbasaur', rareza: 'Común', precio: '800.00' };
    fetchMock.mockResolvedValue(respuestaJson({ id: 3, ...nueva }, 201));

    const creada = await crearCarta(nueva);

    expect(creada).toEqual({ id: 3, ...nueva });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/cartas\/$/),
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nueva),
      }),
    );
  });

  test('eliminarCarta envía un DELETE a la URL de la carta', async () => {
    fetchMock.mockResolvedValue(respuestaJson(null, 204));

    await eliminarCarta(5);

    expect(fetchMock).toHaveBeenCalledWith(expect.stringMatching(/\/cartas\/5\/$/), {
      method: 'DELETE',
    });
  });

  test('muestra los errores de validación que devuelve Django', async () => {
    fetchMock.mockResolvedValue(
      respuestaJson({ precio: ['Asegúrese de que este valor sea un número válido.'] }, 400),
    );

    await expect(crearCarta({ nombre: 'Mew', rareza: 'Rara', precio: 'abc' })).rejects.toThrow(
      'precio: Asegúrese de que este valor sea un número válido.',
    );
  });
});
