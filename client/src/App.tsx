import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@fontsource/inter";
import "./index.css";
import ARMusicGame from "./components/ARMusicGame";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="w-full h-screen overflow-hidden bg-black">
        <Suspense fallback={
          <div className="w-full h-screen flex items-center justify-center bg-gradient-to-b from-blue-400 to-purple-400">
            <div className="text-white text-xl">Preparing your musical experience...</div>
          </div>
        }>
          <ARMusicGame />
        </Suspense>
      </div>
    </QueryClientProvider>
  );
}

export default App;
