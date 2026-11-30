import type { Metadata } from "next";
import IconoDestacado, { type TipoDestacado } from "@/componentes/IconoDestacado";
import Revelar from "@/componentes/Revelar";

export const metadata: Metadata = {
  title: "Acerca de",
};

const DESTACADOS: { icono: TipoDestacado; texto: string; color: string }[] = [
  { icono: "HEART", texto: "HECHO CON ❤️ PARA JUGADORES", color: "magenta" },
  { icono: "BROWSER", texto: "JUEGOS EN HTML — CORREN EN CUALQUIER NAVEGADOR", color: "cyan" },
  { icono: "PLANT", texto: "PROYECTO EN CONSTANTE CRECIMIENTO", color: "green" },
];

export default function AcercaDe() {
  return (
    <div className="about fade-in">
      <section className="about-hero">
        <div className="kicker pixel neon-yellow">▸ ACERCA DE</div>
        <h1 className="about-title">ACERCA DE ARCADE VAULT</h1>
        <p className="about-mission">
          ARCADE VAULT nació del amor por los videojuegos clásicos. Nuestra misión es preservar y
          celebrar los arcades que definieron una generación, haciéndolos accesibles para todos, en
          cualquier lugar y sin costo.
        </p>

        <div className="highlight-row">
          {DESTACADOS.map((d, i) => (
            <div
              key={d.icono}
              className={"highlight " + d.color}
              style={{ transitionDelay: i * 80 + "ms" }}
            >
              <IconoDestacado tipo={d.icono} />
              <div className="hl-text pixel">{d.texto}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="about-divider reveal" aria-hidden="true">
        <div className="div-bar"></div>
        <div className="div-pixels">
          {Array.from({ length: 24 }).map((_, i) => (
            <span key={i} style={{ animationDelay: i * 80 + "ms" }}></span>
          ))}
        </div>
        <div className="div-bar"></div>
      </div>

      <section className="about-contact reveal">
        <div className="contact-grid">
          <div className="contact-intro">
            <div className="kicker pixel neon-cyan">▸ CONTACTO</div>
            <h2 className="contact-title">CONTÁCTANOS</h2>
            <p className="contact-sub">
              ¿Tienes alguna sugerencia, quieres proponer un juego, o simplemente quieres saludar?
              Escríbenos.
            </p>
            <div className="contact-tips">
              <div className="tip">
                <span className="tip-led"></span>RESPUESTA EN 24-48H
              </div>
              <div className="tip">
                <span className="tip-led y"></span>SUGERENCIAS BIENVENIDAS
              </div>
              <div className="tip">
                <span className="tip-led m"></span>SIN SPAM, JAMÁS
              </div>
            </div>
          </div>

          {/* Visual only for now; the Server Action and its states arrive in step 3. */}
          <form className="contact-form">
            <div className="field">
              <label htmlFor="contacto-nombre">NOMBRE</label>
              <input id="contacto-nombre" name="nombre" placeholder="px_kai" />
            </div>
            <div className="field">
              <label htmlFor="contacto-correo">CORREO ELECTRÓNICO</label>
              <input
                id="contacto-correo"
                name="correo"
                type="email"
                placeholder="jugador@vault.gg"
              />
            </div>
            <div className="field">
              <label htmlFor="contacto-mensaje">MENSAJE</label>
              <textarea
                id="contacto-mensaje"
                name="mensaje"
                rows={5}
                placeholder="Cuéntanos qué tienes en mente…"
              ></textarea>
            </div>
            <button className="btn xl press" type="submit" style={{ width: "100%" }}>
              ▶  ENVIAR MENSAJE
            </button>
          </form>
        </div>
      </section>

      <Revelar />
    </div>
  );
}
