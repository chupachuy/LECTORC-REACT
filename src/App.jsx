import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SettingsProvider } from "./context/SettingsContext";
import { LibraryView } from "./components/library/LibraryView";
import { ReaderLayout } from "./components/layout/ReaderLayout";
import { ErrorBoundary } from "./components/ui/ErrorBoundary";
import "./styles/index.css";
import "./styles/themes.css";
import "./styles/reader.css";
import "./styles/components.css";

export default function App() {
  return (
    <BrowserRouter>
      <SettingsProvider>
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<LibraryView />} />
            <Route path="/reader/:bookId" element={<ReaderLayout />} />
          </Routes>
        </ErrorBoundary>
      </SettingsProvider>
    </BrowserRouter>
  );
}
