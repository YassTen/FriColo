import { useState, useRef, useEffect } from 'react';
import { useProductStore } from '../store';

export default function ReceiptScanner({ onClose }) {
  const scanReceipt = useProductStore(s => s.scanReceipt);
  const [scanning, setScanning] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [useFallback, setUseFallback] = useState(false);

  // Start Camera
  useEffect(() => {
    async function startCamera() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.warn("L'API MediaDevices n'est pas disponible (absence de HTTPS local). Passage en mode fallback.");
        setUseFallback(true);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Camera error:", err);
        setUseFallback(true);
      }
    }
    startCamera();

    return () => {
      // Stop Camera
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleScan = async () => {
    if (!videoRef.current) return;
    setScanning(false);
    setAnalyzing(true);
    
    try {
      // Capture frame
      const canvas = document.createElement('canvas');
      // Ensure we don't capture with 0 width if video isn't ready
      const vWidth = videoRef.current.videoWidth || 640;
      const vHeight = videoRef.current.videoHeight || 480;
      canvas.width = vWidth;
      canvas.height = vHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      
      const blob = await new Promise(resolve => canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.9));
      
      if (!blob || blob.size < 100) {
        throw new Error("L'image capturée est invalide ou vide.");
      }
      
      const file = new File([blob], "receipt_real.jpg", { type: "image/jpeg" });
      
      // Stop camera since we got the shot
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      
      const data = await scanReceipt(file);
      setResult(data);
    } catch (err) {
      alert("Erreur lors du scan: " + err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleFallbackScan = async (file) => {
    setScanning(false);
    setAnalyzing(true);
    try {
      const data = await scanReceipt(file);
      setResult(data);
    } catch (err) {
      alert("Erreur lors du scan: " + err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  if (result) {
    return (
      <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="sheet anim-fadeInUp">
          <div className="sheet-handle" />
          <h3 style={{ marginBottom: 8 }}>✅ Ticket analysé !</h3>
          <p style={{ color: 'var(--text-dim)', marginBottom: 16 }}>
            Enseigne détectée : <strong>{result.store}</strong>
          </p>
          
          <div className="flex-col gap-2" style={{ maxHeight: '40dvh', overflowY: 'auto', marginBottom: 16 }}>
            {result.products.map(p => (
              <div key={p.id} className="card" style={{ padding: '8px 12px', display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <span style={{ fontWeight: 600 }}>{p.name}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginLeft: 8 }}>
                    {p.category === 'fridge' ? '❄️' : p.category === 'cupboard' ? '🗃️' : '🧽'} {p.category}
                  </span>
                </div>
                <div>{p.quantity}x - {p.price.toFixed(2)}€</div>
              </div>
            ))}
            {result.products.length === 0 && (
              <div style={{ padding: 16, textAlign: 'center', color: 'var(--text-dim)' }}>
                Aucun produit détecté clairement.
              </div>
            )}
          </div>

          <div style={{ textAlign: 'right', fontWeight: 'bold', marginBottom: 16 }}>
            Total extrait : {result.total.toFixed(2)}€
          </div>

          <button className="btn btn-primary w-full" onClick={onClose}>
            Parfait, fermer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet anim-fadeInUp" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', zIndex: 10, position: 'relative', background: 'var(--bg)' }}>
          <div className="sheet-handle" />
          <h3 style={{ marginBottom: 4 }}>📸 Scanner un ticket</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Cadrez bien les textes de votre ticket de caisse.</p>
        </div>

        <div style={{ 
          background: '#000', 
          height: '60dvh', 
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden'
        }}>
          {!analyzing ? (
            useFallback ? (
              <div style={{ padding: 20, textAlign: 'center', color: 'white', zIndex: 10 }}>
                <div style={{ fontSize: '3rem', marginBottom: 16 }}>📷</div>
                <p style={{ marginBottom: 24, fontSize: '0.9rem', opacity: 0.9 }}>
                  La caméra web n'est pas disponible. Utilisez l'appareil photo natif de votre téléphone.
                </p>
                <label className="btn btn-primary btn-lg" style={{ display: 'inline-block', cursor: 'pointer', background: 'var(--accent)' }}>
                  Prendre une photo
                  <input 
                    type="file" 
                    accept="image/*" 
                    capture="environment" 
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFallbackScan(e.target.files[0]);
                      }
                    }}
                  />
                </label>
              </div>
            ) : (
              <>
                {/* Real Video Feed */}
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted
                  style={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }} 
                />
              
                {/* Camera viewfinder overlay */}
                <div style={{ border: '2px solid rgba(0, 255, 128, 0.4)', width: '80%', height: '85%', borderRadius: 8, position: 'relative', zIndex: 2 }}>
                  <div style={{ position: 'absolute', top: -2, left: -2, width: 20, height: 20, borderTop: '4px solid #00B894', borderLeft: '4px solid #00B894', borderTopLeftRadius: 8 }} />
                  <div style={{ position: 'absolute', top: -2, right: -2, width: 20, height: 20, borderTop: '4px solid #00B894', borderRight: '4px solid #00B894', borderTopRightRadius: 8 }} />
                  <div style={{ position: 'absolute', bottom: -2, left: -2, width: 20, height: 20, borderBottom: '4px solid #00B894', borderLeft: '4px solid #00B894', borderBottomLeftRadius: 8 }} />
                  <div style={{ position: 'absolute', bottom: -2, right: -2, width: 20, height: 20, borderBottom: '4px solid #00B894', borderRight: '4px solid #00B894', borderBottomRightRadius: 8 }} />
                </div>

                {/* Shutter Button */}
                <button 
                  onClick={handleScan}
                  style={{
                    position: 'absolute',
                    bottom: 24,
                    zIndex: 10,
                    width: 64,
                    height: 64,
                    borderRadius: '50%',
                    background: 'white',
                    border: '6px solid rgba(0, 0, 0, 0.3)',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
                  }}
                />
              </>
            )
          ) : (
            <div style={{ textAlign: 'center', color: 'white', padding: 20 }}>
              <div className="spinner" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white', margin: '0 auto 16px' }} />
              <div className="anim-pulse" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Lecture OCR en cours...</div>
              <div style={{ fontSize: '0.85rem', opacity: 0.8, marginTop: 8 }}>
                Extraction du texte brut via Tesseract.js<br/>
                et reconnaissance par expressions régulières.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
