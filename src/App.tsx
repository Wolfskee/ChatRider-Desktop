export default function App() {
  return (
    <div>
      <h1>Hello Electron + Vite + React + TS + SWC 🚀</h1>
      <p>{(window as any).electronAPI.ping()}</p>
    </div>
  );
}
