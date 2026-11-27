export default function CameraView({ videoRef }) {
  return (
    <video
      ref={videoRef}
      playsInline
      muted
      autoPlay
      aria-label="Live camera view"
      className="absolute inset-0 size-full object-cover"
    />
  );
}
