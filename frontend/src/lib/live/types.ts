export type LiveStatus = "IsLive" | "Upcoming" | "Ended";

export type LiveManifestChannel = {
  id: string;
  title: string;
  streamKey: string;
  status: LiveStatus;
  manifestUrl: string;
  expiresAt: number;
};

export type LiveManifestUpdateMessage = {
  type: "live_manifest_update";
  generatedAt: string;
  data: LiveManifestChannel[];
};

export type LiveManifestErrorMessage = {
  type: "error";
  message: string;
};

export type LiveManifestMessage =
  | LiveManifestUpdateMessage
  | LiveManifestErrorMessage
  | { type: "pong"; at: number };
