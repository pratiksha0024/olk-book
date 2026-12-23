import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { loadBooks } from "@/lib/books";

const root = createRoot(document.getElementById("root")!);

const Message = ({ text, retry }: { text: string; retry?: boolean }) => (
  <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", fontFamily: "Georgia, serif", color: "#7a1f1f", textAlign: "center", padding: 24 }}>
    <div>
      <p style={{ fontSize: 20 }}>{text}</p>
      {retry && (
        <button onClick={() => location.reload()} style={{ marginTop: 16, padding: "10px 24px", borderRadius: 999, border: "1px solid #7a1f1f", background: "transparent", color: "#7a1f1f", cursor: "pointer" }}>
          Try again
        </button>
      )}
    </div>
  </div>
);

root.render(<Message text="Loading books…" />);

// Books come from MongoDB through the API; show the site once they have loaded
loadBooks()
  .then(() => root.render(<App />))
  .catch((e) => {
    console.error("Could not load books:", e);
    root.render(<Message text="Sorry, the bookshop could not be loaded right now." retry />);
  });
