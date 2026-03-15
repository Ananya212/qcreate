import "./Results.css";

export default function Results({ error, images, loading }) {
  if (loading) {
    return (
      <section className="results">
        <h2 className="results-title">Creating your images…</h2>
        <div className="results-loading" aria-busy="true">
          <div className="spinner" />
          <p>This may take a moment.</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="results">
        <h2 className="results-title">Something went wrong</h2>
        <div className="results-error">
          <p>{error}</p>
        </div>
      </section>
    );
  }

  if (!images?.length) return null;

  return (
    <section className="results">
      <h2 className="results-title">Your creatives</h2>
      <div className="results-grid">
        {images.map((src, i) => (
          <div key={i} className="result-item">
            <img src={src} alt={`Generated creative ${i + 1}`} />
            <a
              href={src}
              download={`qcreate-${i + 1}.png`}
              className="result-download"
            >
              Download
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
