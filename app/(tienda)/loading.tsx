// esqueleto que se muestra mientras carga una pagina de la tienda
export default function Loading() {
  return (
    <section className="container" style={{ paddingTop: 24 }}>
      <div className="skeleton" style={{ height: 28, width: 260, marginBottom: 20 }} />
      <div className="product-grid">
        {Array.from({ length: 10 }, (_, i) => (
          <div className="sk-card" key={i}>
            <div className="skeleton sk-img" />
            <div className="sk-lines">
              <div className="skeleton sk-line" style={{ width: '40%' }} />
              <div className="skeleton sk-line" />
              <div className="skeleton sk-line" style={{ width: '60%', height: 18 }} />
              <div className="skeleton sk-line" style={{ height: 34 }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
