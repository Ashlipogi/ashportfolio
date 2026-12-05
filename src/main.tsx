import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

const preventImageActions = (event: MouseEvent | DragEvent) => {
  const target = event.target as HTMLElement | null;

  if (target?.closest("img")) {
    event.preventDefault();
  }
};

document.addEventListener("contextmenu", preventImageActions);
document.addEventListener("dragstart", preventImageActions);

createRoot(document.getElementById("root")!).render(<App />);
