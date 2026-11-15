import React from "react";
import { Loader2, VideoOff } from "lucide-react";
import { parseVideo } from "../utils/videoUtils";
import { useWistia } from "../hooks/useWistia";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "wistia-player": any;
    }
  }
}

interface Props {
  videoUrl: string;
  title?: string;
}

export default function VideoPlayer({ videoUrl }: Props) {
  const ready = useWistia();
  const video = parseVideo(videoUrl);

  if (!videoUrl) {
    return (
      <div className="aspect-video bg-[#0a2540] text-white flex flex-col items-center justify-center gap-2 text-xs">
        <VideoOff className="h-6 w-6 text-slate-400" />
        <span>Nenhum vídeo selecionado.</span>
      </div>
    );
  }

  if (video.provider !== "wistia") {
    return (
      <div className="aspect-video bg-rose-950 text-white flex items-center justify-center p-4">
        <div className="text-center text-xs">
          Formato de vídeo não suportado.
        </div>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="aspect-video bg-[#0a2540] flex flex-col items-center justify-center gap-2 text-white text-xs">
        <Loader2 className="h-6 w-6 animate-spin text-[#2dd4bf]" />
        <span>A carregar vídeo...</span>
      </div>
    );
  }

  return (
    <div className="aspect-video">
      <wistia-player
        key={video.id}
        media-id={video.id}
        aspect="1.7777777777777777"
        style={{
          width: "100%",
          height: "100%",
        }}
      ></wistia-player>
    </div>
  );
}
