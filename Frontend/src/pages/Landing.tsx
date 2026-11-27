import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  actualizarCarta,
  crearCarta,
  eliminarCarta,
  obtenerCartas,
  type Carta,
  type CartaInput,
} from '../services/cartas';
import './Landing.css';

const formularioVacio: CartaInput = { nombre: '', rareza: '', precio: '' };

function mensajeDeError(error: unknown): string {
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
}

function precioFormateado(precio: string): string {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 2,
  }).format(Number(precio));
}

export function Landing() {
  const [cartas, setCartas] = useState<Carta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [eliminandoId, setEliminandoId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [formularioVisible, setFormularioVisible] = useState(false);
  const [cartaEditada, setCartaEditada] = useState<Carta | null>(null);
  const [formulario, setFormulario] = useState<CartaInput>(formularioVacio);

  const cargarCartas = useCallback(async () => {
    try {
      setCartas(await obtenerCartas());
      setError('');
    } catch (requestError) {
      setError(mensajeDeError(requestError));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    let activa = true;

    async function cargarCatalogoInicial() {
      try {
        const catalogo = await obtenerCartas();
        if (activa) setCartas(catalogo);
      } catch (requestError) {
        if (activa) setError(mensajeDeError(requestError));
      } finally {
        if (activa) setCargando(false);
      }
    }

    void cargarCatalogoInicial();
    return () => {
      activa = false;
    };
  }, []);

  function refrescarCartas() {
    setCargando(true);
    setError('');
    void cargarCartas();
  }

  function abrirFormulario(carta?: Carta) {
    setCartaEditada(carta ?? null);
    setFormulario(
      carta
        ? { nombre: carta.nombre, rareza: carta.rareza, precio: carta.precio }
        : formularioVacio,
    );
    setFormularioVisible(true);
    setError('');
  }

  function cerrarFormulario() {
    setFormularioVisible(false);
    setCartaEditada(null);
    setFormulario(formularioVacio);
  }

  async function guardarCarta(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGuardando(true);
    setError('');

    const carta = {
      nombre: formulario.nombre.trim(),
      rareza: formulario.rareza.trim(),
      precio: formulario.precio,
    };

    try {
      const cartaGuardada = cartaEditada
        ? await actualizarCarta(cartaEditada.id, carta)
        : await crearCarta(carta);

      setCartas((actuales) =>
        cartaEditada
          ? actuales.map((item) => (item.id === cartaGuardada.id ? cartaGuardada : item))
          : [...actuales, cartaGuardada],
      );
      cerrarFormulario();
    } catch (requestError) {
      setError(mensajeDeError(requestError));
    } finally {
      setGuardando(false);
    }
  }

  async function borrarCarta(carta: Carta) {
    if (!window.confirm(`¿Eliminar la carta "${carta.nombre}" del catálogo?`)) return;

    setEliminandoId(carta.id);
    setError('');

    try {
      await eliminarCarta(carta.id);
      setCartas((actuales) => actuales.filter((item) => item.id !== carta.id));
    } catch (requestError) {
      setError(mensajeDeError(requestError));
    } finally {
      setEliminandoId(null);
    }
  }

  return (
    <main className="catalog-page">
      <header className="catalog-header">
        <a className="catalog-brand" href="/" aria-label="PokéColección, inicio">
          Poké<span>Colección</span>
        </a>
        <p className="catalog-header__caption">Catálogo de cartas Pokémon</p>
      </header>

      <section className="catalog-content" aria-labelledby="catalog-title">
        <div className="catalog-hero">
          <div>
            <p className="catalog-eyebrow">Colecciona · descubre · intercambia</p>
            <h1 id="catalog-title">Tu próxima carta favorita.</h1>
            <p className="catalog-hero__description">
              Explora las cartas disponibles y mantén tu catálogo al día.
            </p>
          </div>
          <button
            className="catalog-primary-button"
            type="button"
            onClick={() => abrirFormulario()}
          >
            Añadir carta
          </button>
        </div>

        {error && (
          <div className="catalog-message" role="alert">
            {error}
          </div>
        )}

        {formularioVisible && (
          <form className="catalog-form" onSubmit={guardarCarta}>
            <h2>{cartaEditada ? 'Editar carta' : 'Añadir una carta'}</h2>
            <div className="catalog-form__fields">
              <label>
                Nombre
                <input
                  autoFocus
                  maxLength={100}
                  required
                  value={formulario.nombre}
                  onChange={(event) =>
                    setFormulario({ ...formulario, nombre: event.target.value })
                  }
                  placeholder="Ej. Pikachu"
                />
              </label>
              <label>
                Rareza
                <input
                  maxLength={100}
                  required
                  value={formulario.rareza}
                  onChange={(event) =>
                    setFormulario({ ...formulario, rareza: event.target.value })
                  }
                  placeholder="Ej. Ultra rara"
                />
              </label>
              <label>
                Precio (CLP)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={formulario.precio}
                  onChange={(event) =>
                    setFormulario({ ...formulario, precio: event.target.value })
                  }
                  placeholder="Ej. 15000"
                />
              </label>
            </div>
            <div className="catalog-form__actions">
              <button
                className="catalog-secondary-button"
                type="button"
                onClick={cerrarFormulario}
                disabled={guardando}
              >
                Cancelar
              </button>
              <button className="catalog-primary-button" type="submit" disabled={guardando}>
                {guardando ? 'Guardando…' : cartaEditada ? 'Guardar cambios' : 'Crear carta'}
              </button>
            </div>
          </form>
        )}

        <div className="catalog-toolbar">
          <p>
            {cargando
              ? 'Cargando catálogo…'
              : `${cartas.length} ${cartas.length === 1 ? 'carta disponible' : 'cartas disponibles'}`}
          </p>
          <button
            className="catalog-secondary-button"
            type="button"
            onClick={refrescarCartas}
            disabled={cargando}
          >
            Actualizar
          </button>
        </div>

        <div className="catalog-grid" aria-live="polite">
          {cargando ? (
            <p className="catalog-empty">Conectando con el catálogo…</p>
          ) : error && cartas.length === 0 ? (
            <p className="catalog-empty">No fue posible cargar el catálogo. Inténtalo de nuevo.</p>
          ) : cartas.length === 0 ? (
            <p className="catalog-empty">
              Aún no hay cartas en el catálogo. ¡Añade la primera!
            </p>
          ) : (
            cartas.map((carta) => (
              <article className="pokemon-card" key={carta.id}>
                <div className="pokemon-card__art" aria-hidden="true">
                  <span className="pokemon-card__symbol">
                    {carta.nombre.trim().charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="pokemon-card__body">
                  <div className="pokemon-card__heading">
                    <h2 title={carta.nombre}>{carta.nombre}</h2>
                    <span className="pokemon-card__rarity">{carta.rareza}</span>
                  </div>
                  <div className="pokemon-card__footer">
                    <span className="pokemon-card__price">{precioFormateado(carta.precio)}</span>
                    <div className="pokemon-card__actions">
                      <button
                        className="catalog-secondary-button"
                        type="button"
                        onClick={() => abrirFormulario(carta)}
                        aria-label={`Editar ${carta.nombre}`}
                      >
                        Editar
                      </button>
                      <button
                        className="catalog-danger-button"
                        type="button"
                        onClick={() => void borrarCarta(carta)}
                        disabled={eliminandoId === carta.id}
                        aria-label={`Eliminar ${carta.nombre}`}
                      >
                        {eliminandoId === carta.id ? '…' : 'Eliminar'}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
