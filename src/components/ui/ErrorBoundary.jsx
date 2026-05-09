import { Component } from "react";

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Reader ErrorBoundary caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            height: "100vh",
            background: "#4e4e4e",
            color: "#fff",
            fontFamily: "Georgia, serif",
            padding: "2rem",
            textAlign: "center",
          }}
        >
          <h2 style={{ marginBottom: "1rem", color: "#f88" }}>
            Something went wrong
          </h2>
          <p style={{ color: "#ccc", maxWidth: "500px", marginBottom: "1rem" }}>
            {this.state.error &&
              (this.state.error.message || String(this.state.error))}
          </p>
          <button
            onClick={() => {
              this.setState({ hasError: false, error: null });
              window.location.href = "/";
            }}
            style={{
              padding: "10px 24px",
              background: "#fff",
              color: "#333",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "14px",
              fontFamily: "Georgia, serif",
            }}
          >
            Go back to Library
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
