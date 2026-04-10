import { TetrisDemo } from "@/components/tetris-demo";

export default function HomePage() {
  const initialSeed = Math.floor(Math.random() * 0x100000000);

  return <TetrisDemo initialSeed={initialSeed} />;
}
