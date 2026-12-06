import { Composition } from "remotion";
import { Video } from "./Video";
import { FPS, TOPLAM } from "./veri/zaman";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Video" component={Video} durationInFrames={TOPLAM} fps={FPS} width={1920} height={1080} />
    {/* Still kontrolleri için aynı sahne */}
    <Composition id="Onizleme" component={Video} durationInFrames={TOPLAM} fps={FPS} width={1920} height={1080} />
  </>
);
