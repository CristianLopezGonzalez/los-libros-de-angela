import { InfoPage } from "@/features/info/info-layout"

export function FaqPage() {
  return (
    <InfoPage title="Preguntas frecuentes" intro="Cómo funciona la lista de libros de Angela.">
      <section>
        <h2>¿Qué es esta app?</h2>
        <p>
          Una lista de libros y ediciones que a Angela le haría ilusión recibir. Ella los publica y sus amigos y familiares
          pueden reservar uno para regalárselo.
        </p>
      </section>
      <section>
        <h2>¿Para qué sirve reservar un libro?</h2>
        <p>
          Para que nadie más lo compre. Cuando reservas un libro, deja de estar disponible para los demás y así no se repiten
          los regalos.
        </p>
      </section>
      <section>
        <h2>¿Angela puede ver qué libros están reservados?</h2>
        <p>No. Angela no ve qué libros se han reservado, así la sorpresa queda a salvo.</p>
      </section>
      <section>
        <h2>¿Cómo están organizados los libros?</h2>
        <p>
          Por tipo de edición: tapa dura en español, tapa blanda en español, libros de bolsillo, ediciones especiales y
          ediciones especiales en inglés. Puedes verlas en el menú.
        </p>
      </section>
    </InfoPage>
  )
}

export function TermsPage() {
  return (
    <InfoPage title="Condiciones de uso" draft>
      <section>
        <h2>Uso de la app</h2>
        <p>
          Esta app es privada y está pensada para Angela, sus amigos y su familia. Sirve para consultar la lista de libros y
          reservar los que se vayan a regalar.
        </p>
      </section>
      <section>
        <h2>Cómo se accede</h2>
        <p>
          Solo con invitación: un administrador te invita y tú creas tu contraseña. Cada persona reserva a su nombre, puede
          cancelar sus reservas cuando quiera y Angela nunca ve qué le han reservado. Los administradores pueden invitar, quitar
          el acceso y gestionar las colecciones y las fechas especiales.
        </p>
      </section>
    </InfoPage>
  )
}

export function PrivacyPage() {
  return (
    <InfoPage title="Política de privacidad" draft>
      <section>
        <h2>Qué datos se guardan</h2>
        <ul>
          <li>Tu cuenta: correo, nombre, foto si la subes, y si eres administrador. La contraseña se guarda cifrada y nadie puede verla.</li>
          <li>Tus reservas y cuándo las hiciste. Angela no puede verlas.</li>
          <li>Tus preferencias de avisos.</li>
          <li>Solo de Angela: los libros que publica, su estantería, sus lecturas, notas, citas, valoraciones y retos.</li>
        </ul>
      </section>
      <section>
        <h2>Para qué y dónde</h2>
        <p>
          Solo para que la app funcione: entrar, reservar sin que se repitan los regalos y guardar la lista de Angela. Los datos
          están en Supabase, en servidores de la Unión Europea (Irlanda). No se venden ni se comparten con nadie, y no hay
          publicidad ni analítica.
        </p>
      </section>
      <section>
        <h2>Cuánto tiempo</h2>
        <p>
          Mientras tengas cuenta. Puedes borrarla tú en Configuración › Cuenta: se borran tu perfil y tus reservas, y esos libros
          vuelven a estar disponibles. Si un administrador te quita el acceso, pasa lo mismo.
        </p>
      </section>
      <section>
        <h2>Pendiente de completar</h2>
        <p>Responsable de los datos y forma de contacto para ejercer tus derechos de acceso, rectificación y borrado.</p>
      </section>
    </InfoPage>
  )
}

export function CookiesPage() {
  return (
    <InfoPage title="Política de cookies" intro="Qué guarda la app en tu navegador y por qué.">
      <section>
        <h2>Lo que guardamos en tu navegador</h2>
        <p>Solo lo imprescindible para que la app funcione. Por eso no te pedimos permiso: no sirve para seguirte ni se comparte.</p>
        <ul>
          <li>
            <code className="rounded-[6px] bg-foreground/[0.07] px-1.5 py-0.5 text-[14px]">sidebar_state</code> (cookie, 7 días): si tienes el menú lateral abierto o plegado.
          </li>
          <li>Tu sesión (almacenamiento local): para no tener que escribir la contraseña cada vez. Se borra al cerrar sesión.</li>
          <li>Tu apariencia (almacenamiento local): tema claro u oscuro y colores elegidos en este dispositivo.</li>
          <li>Lo que escribes en una nota o cita sin guardar (solo mientras está abierta la pestaña).</li>
        </ul>
      </section>
      <section>
        <h2>Cookies de análisis o publicidad</h2>
        <p>No usamos ninguna. Si algún día se añadieran, se actualizaría esta página y se pediría tu permiso antes.</p>
      </section>
    </InfoPage>
  )
}
