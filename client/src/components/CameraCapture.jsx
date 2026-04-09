import { useState, useRef, useEffect } from "react";
import { Camera, X, RotateCcw, Check, Sparkles, Video, StopCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function CameraCapture({ onCapture, onClose }) {
  const [stream, setStream] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "user" }, 
        audio: false 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const takePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg");
      setCapturedImage(dataUrl);
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
  };

  const handleConfirm = () => {
    onCapture(capturedImage);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black flex flex-col items-center justify-center p-4">
      <div className="absolute top-6 left-6 flex items-center gap-2 text-white/80">
        <Sparkles className="w-5 h-5 text-blue-400" />
        <span className="text-sm font-black uppercase tracking-widest">TimeSnap Studio</span>
      </div>

      <button 
        onClick={onClose}
        className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
      >
        <X className="w-6 h-6" />
      </button>

      <div className="relative w-full max-w-lg aspect-[3/4] bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-white/10">
        {!capturedImage ? (
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="w-full h-full object-cover"
          />
        ) : (
          <img src={capturedImage} alt="captured" className="w-full h-full object-cover" />
        )}
        
        <canvas ref={canvasRef} className="hidden" />
      </div>

      <div className="mt-8 flex items-center gap-8">
        {!capturedImage ? (
          <button 
            onClick={takePhoto}
            className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center group active:scale-95 transition-transform"
          >
            <div className="w-16 h-16 bg-white rounded-full group-hover:scale-90 transition-transform" />
          </button>
        ) : (
          <>
            <button 
              onClick={handleRetake}
              className="flex flex-col items-center gap-2 group"
            >
              <div className="p-4 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all group-hover:scale-110">
                <RotateCcw className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-black text-white uppercase tracking-widest">Retake</span>
            </button>
            <button 
              onClick={handleConfirm}
              className="flex flex-col items-center gap-2 group"
            >
              <div className="p-6 bg-blue-600 hover:bg-blue-700 rounded-full text-white transition-all shadow-xl shadow-blue-600/30 group-hover:scale-110">
                <Check className="w-8 h-8" />
              </div>
              <span className="text-[10px] font-black text-white uppercase tracking-widest">Use Photo</span>
            </button>
          </>
        )}
      </div>

      <p className="mt-8 text-[10px] font-medium text-white/40 uppercase tracking-[0.2em]">
        Capturing Memory at {new Date().toLocaleTimeString()}
      </p>
    </div>
  );
}
