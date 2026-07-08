/**
 * Marca de la aplicación: lockup horizontal del icono de hoguera
 * (public/logo-icon.svg) + el wordmark "CampStation" (public/logo-text.svg).
 *
 * Props:
 *  - showText: muestra el wordmark junto al icono (por defecto true).
 *  - light: para fondos oscuros. Los SVG traen un fondo casi blanco, así que
 *    los envolvemos en una tarjeta clara para que se vean intencionales.
 *  - className: clases extra para el contenedor.
 *  - iconClassName: controla el alto del icono (por defecto h-10).
 *  - textClassName: controla el alto del wordmark (por defecto h-6).
 */
const Logo = ({
  showText = true,
  light = false,
  className = '',
  iconClassName = 'h-10 w-auto',
  textClassName = 'h-6 w-auto',
}) => {
  const content = (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <img
        src="/logo-icon.svg"
        alt=""
        aria-hidden="true"
        className={`${iconClassName} select-none`}
        draggable="false"
      />
      {showText && (
        <img
          src="/logo-text.svg"
          alt="CampStation"
          className={`${textClassName} select-none`}
          draggable="false"
        />
      )}
    </span>
  );

  if (light) {
    return (
      <span className="inline-flex items-center justify-center rounded-2xl bg-white px-5 py-3 shadow-lg">
        {content}
      </span>
    );
  }

  return content;
};

export default Logo;
