
import React, { useRef } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { Eraser } from 'lucide-react';

interface SignaturePadProps {
  onEnd: (signature: string) => void;
}

const SignaturePad: React.FC<SignaturePadProps> = ({ onEnd }) => {
  const sigCanvas = useRef<SignatureCanvas>(null);

  const clear = () => {
    sigCanvas.current?.clear();
    onEnd(''); // Clear content in parent state too
  };

  const handleEnd = () => {
    if (sigCanvas.current) {
      // Get base64 string
      const dataURL = sigCanvas.current.getTrimmedCanvas().toDataURL('image/png');
      onEnd(dataURL);
    }
  };

  return (
    <div className="signature-wrapper">
      <div style={{ position: 'relative', height: 200, width: '100%' }}>
        <SignatureCanvas
          ref={sigCanvas}
          penColor="black"
          canvasProps={{
            className: 'signature-canvas',
            style: { width: '100%', height: '100%', borderRadius: '12px', border: '1px solid var(--border)' }
          }}
          onEnd={handleEnd}
        />
        <button
          type="button"
          onClick={clear}
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-sm)',
            cursor: 'pointer'
          }}
          title="Clear Signature"
        >
          <Eraser size={16} color="var(--text-muted)" />
        </button>
      </div>
      <p className="text-sm text-muted" style={{ marginTop: '0.5rem', textAlign: 'center' }}>
        Sign above
      </p>
    </div>
  );
};

export default SignaturePad;
