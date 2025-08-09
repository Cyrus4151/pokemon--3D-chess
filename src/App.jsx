import React, { useState, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import { Chess } from "chess.js";
import * as THREE from 'three';

/*
  This App renders a playable chessboard (chess.js) with original low-poly,
  Pokémon-inspired 3D character pieces built procedurally (no external assets).
  Click a piece to show legal moves and click a highlighted square to move.
*/

// MAP chess piece type to our procedural character components
const MODEL_MAP = {
  p: "PawnChar",
  r: "RookChar",
  n: "KnightChar",
  b: "BishopChar",
  q: "QueenChar",
  k: "KingChar"
};

function squareToPos(fileIdx, rankIdx) {
  const x = fileIdx - 3.5;
  const z = rankIdx - 3.5;
  return [x, 0, z];
}

// --- Board Square ---
function BoardSquare({ pos, dark, onClick, highlight }) {
  return (
    <mesh position={pos} onClick={onClick}>
      <boxGeometry args={[1, 0.05, 1]} />
      <meshStandardMaterial color={highlight ? "#ffd166" : dark ? "#6b705c" : "#f4f1de"} />
    </mesh>
  );
}

// --- Procedural character pieces (low-poly, stylized) ---
// Each character returns a <group> of meshes. We apply simple idle animation (bob/rotate).

function useIdle(ref, speed = 1, amplitude = 0.06) {
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * speed;
    ref.current.position.y = 0.05 + Math.sin(t) * amplitude;
    ref.current.rotation.y = Math.sin(t * 0.4) * 0.15;
  });
}

// Pawn: small bug-like friendly critter
function PawnChar({ color }) {
  const ref = useRef();
  useIdle(ref, 1.6, 0.04);
  const mat = new THREE.MeshStandardMaterial({ color: color === "w" ? 0xffe4c4 : 0xffb4b4, flatShading: true });
  return (
    <group ref={ref}>
      <mesh position={[0, 0.28, 0]}>
        <sphereGeometry args={[0.22, 8, 8]} />
        <primitive object={mat.clone()} attach="material" />
      </mesh>
      <mesh position={[0, 0.08, 0]} rotation={[0,0,0]}>
        <cylinderGeometry args={[0.35, 0.42, 0.15, 8]} />
        <meshStandardMaterial color={color === "w" ? "#fff" : "#111827"} flatShading />
      </mesh>
      <mesh position={[0.14, 0.45, 0.06]} rotation={[0,0,0]}>
        <coneGeometry args={[0.04, 0.14, 6]} />
        <meshStandardMaterial color={0x7c3aed} flatShading />
      </mesh>
      <Text position={[0, 0.9, 0]} fontSize={0.12} anchorX="center" anchorY="middle">{color==='w'?'Eevee-Like':'Eevee-Like'}</Text>
    </group>
  );
}

// Rook: rock fortress, chunky
function RookChar({ color }) {
  const ref = useRef();
  useIdle(ref, 1.1, 0.03);
  return (
    <group ref={ref}>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[0.56, 0.7, 0.56]} />
        <meshStandardMaterial color={color === "w" ? "#d6e5ff" : "#9ca3ff"} flatShading />
      </mesh>
      {/* battlements */}
      <mesh position={[0, 0.9, 0]}>
        <boxGeometry args={[0.7, 0.15, 0.7]} />
        <meshStandardMaterial color={0x7c7c7c} flatShading />
      </mesh>
      <Text position={[0, 1.25, 0]} fontSize={0.12} anchorX="center" anchorY="middle">Onix-Like</Text>
    </group>
  );
}

// Knight: stylized horse head
function KnightChar({ color }) {
  const ref = useRef();
  useIdle(ref, 1.3, 0.045);
  return (
    <group ref={ref}>
      <mesh position={[0, 0.62, 0]} rotation={[0, Math.PI/8, 0]}>
        <boxGeometry args={[0.34, 0.34, 0.56]} />
        <meshStandardMaterial color={color === "w" ? "#fde68a" : "#fef3c7"} flatShading />
      </mesh>
      <mesh position={[0.0, 0.9, 0.3]} rotation={[0, -0.4, 0]}>
        <coneGeometry args={[0.13, 0.36, 8]} />
        <meshStandardMaterial color={0xffd27f} flatShading />
      </mesh>
      <Text position={[0, 1.25, 0]} fontSize={0.12} anchorX="center" anchorY="middle">Pikachu-Like</Text>
    </group>
  );
}

// Bishop: elegant gem and staff
function BishopChar({ color }) {
  const ref = useRef();
  useIdle(ref, 0.9, 0.04);
  return (
    <group ref={ref}>
      <mesh position={[0, 0.75, 0]}>
        <cylinderGeometry args={[0.18, 0.26, 0.8, 8]} />
        <meshStandardMaterial color={color === "w" ? "#bfdbfe" : "#93c5fd"} flatShading />
      </mesh>
      <mesh position={[0, 1.15, 0]} rotation={[0,0,0]}>
        <torusGeometry args={[0.18, 0.05, 6, 20]} />
        <meshStandardMaterial color={0xffd1dc} flatShading />
      </mesh>
      <Text position={[0, 1.45, 0]} fontSize={0.12} anchorX="center" anchorY="middle">Alakazam-Like</Text>
    </group>
  );
}

// Queen: regal elegant form
function QueenChar({ color }) {
  const ref = useRef();
  useIdle(ref, 0.7, 0.035);
  return (
    <group ref={ref}>
      <mesh position={[0, 0.9, 0]}>
        <coneGeometry args={[0.28, 0.9, 8]} />
        <meshStandardMaterial color={color === "w" ? "#fee2ec" : "#ede9fe"} flatShading />
      </mesh>
      <mesh position={[0, 1.35, 0]}>
        <icosahedronGeometry args={[0.18,0]} />
        <meshStandardMaterial emissive={0xfff7ed} flatShading />
      </mesh>
      <Text position={[0, 1.75, 0]} fontSize={0.12} anchorX="center" anchorY="middle">Mewtwo-Like</Text>
    </group>
  );
}

// King: big dragon-like silhouette with little wings
function KingChar({ color }) {
  const ref = useRef();
  useIdle(ref, 0.6, 0.05);
  return (
    <group ref={ref}>
      <mesh position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.18, 0.3, 1.1, 10]} />
        <meshStandardMaterial color={color === "w" ? "#fecaca" : "#fda4af"} flatShading />
      </mesh>
      {/* wings */}
      <mesh position={[-0.35, 0.9, 0]} rotation={[0,0,0.6]}>
        <coneGeometry args={[0.18, 0.5, 6]} />
        <meshStandardMaterial color={0xffc6c6} flatShading />
      </mesh>
      <mesh position={[0.35, 0.9, 0]} rotation={[0,0,-0.6]}>
        <coneGeometry args={[0.18, 0.5, 6]} />
        <meshStandardMaterial color={0xffc6c6} flatShading />
      </mesh>
      <Text position={[0, 1.9, 0]} fontSize={0.12} anchorX="center" anchorY="middle">Charizard-Like</Text>
    </group>
  );
}

// Wrapper to pick the right char component
function PieceModel({ type, color }) {
  const key = MODEL_MAP[type.toLowerCase()];

  const props = { color };
  if (key === "PawnChar") return <PawnChar {...props} />;
  if (key === "RookChar") return <RookChar {...props} />;
  if (key === "KnightChar") return <KnightChar {...props} />;
  if (key === "BishopChar") return <BishopChar {...props} />;
  if (key === "QueenChar") return <QueenChar {...props} />;
  if (key === "KingChar") return <KingChar {...props} />;
  return null;
}

// Main App
export default function PokemonChessApp() {
  const [chess] = useState(() => new Chess());
  const [fen, setFen] = useState(chess.fen());
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [legalSquares, setLegalSquares] = useState([]);
  const [turn, setTurn] = useState('w');

  function boardFromFen(currentFen) {
    chess.load(currentFen);
    return chess.board();
  }
  const board = useMemo(() => boardFromFen(fen), [fen]);

  function coordToSquare(fileIdx, rankIdx) {
    const file = 'abcdefgh'[fileIdx];
    const rank = String(rankIdx + 1);
    return file + rank;
  }

  function onSquareClick(fileIdx, rankIdx) {
    const square = coordToSquare(fileIdx, rankIdx);
    const piece = chess.get(square);

    if (selectedSquare && legalSquares.includes(square)) {
      const move = chess.move({ from: selectedSquare, to: square, promotion: 'q' });
      if (move) {
        setFen(chess.fen());
        setSelectedSquare(null);
        setLegalSquares([]);
        setTurn(chess.turn());
      }
      return;
    }

    if (piece && piece.color === chess.turn()) {
      setSelectedSquare(square);
      const moves = chess.moves({ square, verbose: true });
      setLegalSquares(moves.map(m => m.to));
      return;
    }

    setSelectedSquare(null);
    setLegalSquares([]);
  }

  return (
    <div style={{height:'100vh', display:'flex', flexDirection:'column'}}>
      <div style={{padding:12, display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h1 style={{fontSize:20, margin:0}}>3D Pokémon-Style Chess (Original Models)</h1>
        <div style={{display:'flex', gap:8, alignItems:'center'}}>
          <button onClick={() => { chess.reset(); setFen(chess.fen()); setTurn(chess.turn()); setSelectedSquare(null); setLegalSquares([]); }}>Reset</button>
          <button onClick={() => { chess.undo(); setFen(chess.fen()); setTurn(chess.turn()); setSelectedSquare(null); setLegalSquares([]); }}>Undo</button>
          <span style={{marginLeft:8}}>Turn: {turn === 'w' ? 'White' : 'Black'}</span>
        </div>
      </div>

      <div style={{flex:1, display:'flex', alignItems:'center', justifyContent:'center'}}>
        <div style={{width:900, height:700, background:'#fff', borderRadius:12, overflow:'hidden', boxShadow:'0 10px 30px rgba(2,6,23,0.1)'}}>
          <Canvas camera={{ position: [6, 8, 8], fov: 50 }}>
            <ambientLight intensity={0.6} />
            <directionalLight position={[5, 10, 5]} intensity={0.9} />
            <OrbitControls target={[0, 0, 0]} enablePan={true} />

            {/* Board squares */}
            {Array.from({ length: 8 }).map((_, rankIdx) =>
              Array.from({ length: 8 }).map((_, fileIdx) => {
                const dark = (rankIdx + fileIdx) % 2 === 1;
                const [x, y, z] = squareToPos(fileIdx, rankIdx);
                const square = coordToSquare(fileIdx, rankIdx);
                const highlight = legalSquares.includes(square) || selectedSquare === square;
                return (
                  <BoardSquare
                    key={`sq-${fileIdx}-${rankIdx}`}
                    pos={[x, 0, z]}
                    dark={dark}
                    highlight={highlight}
                    onClick={() => onSquareClick(fileIdx, rankIdx)}
                  />
                );
              })
            )}

            {/* Pieces */}
            {board.map((row, rowIdx) =>
              row.map((cell, colIdx) => {
                if (!cell) return null;
                const fileIdx = colIdx;
                const rankIdx = 7 - rowIdx;
                const [x, , z] = squareToPos(fileIdx, rankIdx);
                const pos = [x, 0.05, z];
                return (
                  <group key={`p-${fileIdx}-${rankIdx}`} position={pos}>
                    <PieceModel type={cell.type} color={cell.color} />
                  </group>
                );
              })
            )}

            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}> 
              <planeGeometry args={[25, 25]} />
              <meshStandardMaterial opacity={0.03} transparent />
            </mesh>
          </Canvas>
        </div>
      </div>

      <div style={{padding:12, fontSize:13}}>
        Click a piece to show legal moves and click a highlighted square to move. These are original, low-poly character models generated procedurally—no external assets required.
      </div>
    </div>
  );
}
