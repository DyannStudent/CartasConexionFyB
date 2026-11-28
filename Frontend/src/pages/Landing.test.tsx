import { render, screen } from '@testing-library/react';
import { Landing } from './Landing';

const cartasDePrueba = [
  { id: 1, nombre: 'Pikachu', rareza: 'Rara', precio: '1500.00' },
  { id: 2, nombre: 'Charizard', rareza: 'Ultra rara', precio: '25000.00' },
];

function respuestaJson(datos: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => datos,
    text: async () => JSON.stringify(datos),
  } as Response;
}

describe('Landing (listado de cartas)', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock;
  });

  test('renderiza sin errores y muestra el estado de carga', () => {
    fetchMock.mockReturnValue(new Promise(() => {}));

    render(<Landing />);

    expect(screen.getByRole('heading', { name: 'Tu próxima carta favorita.' })).toBeInTheDocument();
    expect(screen.getByText('Cargando catálogo…')).toBeInTheDocument();
  });

  test('muestra las cartas que devuelve el backend', async () => {
    fetchMock.mockResolvedValue(respuestaJson(cartasDePrueba));

    render(<Landing />);

    expect(await screen.findByText('Pikachu')).toBeInTheDocument();
    expect(screen.getByText('Charizard')).toBeInTheDocument();
    expect(screen.getByText('2 cartas disponibles')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(expect.stringMatching(/\/cartas\/$/), undefined);
  });

  test('muestra un mensaje cuando el backend responde con error', async () => {
    fetchMock.mockResolvedValue(respuestaJson('Servidor no disponible', 500));

    render(<Landing />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Servidor no disponible');
    expect(
      screen.getByText('No fue posible cargar el catálogo. Inténtalo de nuevo.'),
    ).toBeInTheDocument();
  });
});
