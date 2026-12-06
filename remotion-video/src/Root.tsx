import { Composition } from "remotion";
import { Intro } from "./Intro";

// Videonun ayarları: 1920x1080, saniyede 30 kare, 10 saniye (300 kare)
export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Intro"
      component={Intro}
      durationInFrames={300}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{
        baslik: "Merhaba, Claude Code!",
        altBaslik: "İlk Remotion videom",
      }}
    />
  );
};
