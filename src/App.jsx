import { Canvas } from '@react-three/fiber';
import { ScrollControls } from '@react-three/drei';
import Cursor from './components/Cursor';
import Scene from './components/Scene';
import HtmlContent from './components/HtmlContent';

function App() {
  return (
    <>
      <Cursor />
      <div className="canvas-container">
        <Canvas camera={{ position: [0, 1.5, 5], fov: 50 }}>
          {/* Cinematic Lighting Setup */}
          <color attach="background" args={['#050505']} />
          <ambientLight intensity={0.2} />
          <directionalLight position={[5, 5, 5]} intensity={1} color="#ffffff" castShadow />
          {/* Rim light */}
          <pointLight position={[-5, 5, -5]} intensity={2} color="#9b51e0" />
          {/* Fill light */}
          <pointLight position={[5, 0, 0]} intensity={1} color="#00f2fe" />
          {/* Key light for face */}
          <spotLight position={[0, 5, 5]} angle={0.3} penumbra={1} intensity={2} color="#ff758c" />
          
          <ScrollControls pages={7} damping={0.2}>
            <Scene />
            <HtmlContent />
          </ScrollControls>
        </Canvas>
      </div>
    </>
  );
}

export default App;
