import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScanLine, Keyboard } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useLang } from '@/lib/i18n';

export default function BarcodeScannerDialog({ open, onOpenChange, items, onDetected }) {
  const videoRef = useRef(null);
  const controlsRef = useRef(null);
  const lookupRef = useRef(null);
  const [camError, setCamError] = useState('');
  const [manual, setManual] = useState('');
  const { toast } = useToast();
  const { t } = useLang();

  const lookup = (code) => {
    const c = String(code || '').trim().toLowerCase();
    if (!c) return true;
    const item = items.find((i) => (i.code || '').toLowerCase() === c);
    if (item) {
      onDetected(item);
      onOpenChange(false);
      return true;
    }
    toast({ title: t('لم يتم العثور على صنف بهذا الكود'), description: String(code), variant: 'destructive' });
    return false;
  };
  lookupRef.current = lookup;

  useEffect(() => {
    if (!open) return undefined;
    let stopped = false;
    setManual('');
    setCamError('');
    const reader = new BrowserMultiFormatReader();

    (async () => {
      try {
        const controls = await reader.decodeFromConstraints(
          { video: { facingMode: 'environment' } },
          videoRef.current,
          (result) => {
            if (result) lookupRef.current(result.getText());
          }
        );
        if (stopped) {
          controls.stop();
          return;
        }
        controlsRef.current = controls;
      } catch (e) {
        if (!stopped) setCamError(String(e.message || e));
      }
    })();

    return () => {
      stopped = true;
      if (controlsRef.current) {
        controlsRef.current.stop();
        controlsRef.current = null;
      }
    };
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ScanLine className="w-5 h-5 text-primary" />{t('مسح باركود')}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <video ref={videoRef} autoPlay muted playsInline className="w-full aspect-video object-cover rounded-lg bg-black" />
          {camError ? (
            <p className="text-sm text-destructive text-center">{t('تعذر تشغيل الكاميرا')}: {camError}</p>
          ) : (
            <p className="text-sm text-muted-foreground text-center">{t('وجّه الكاميرا نحو الباركود الخاص بالصنف')}</p>
          )}
        </div>
        <div className="flex gap-2 pt-2 border-t border-border">
          <Input
            value={manual}
            onChange={(e) => setManual(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { if (lookup(manual)) setManual(''); } }}
            placeholder={t('أدخل كود الصنف يدوياً')}
            className="flex-1"
          />
          <Button onClick={() => { if (lookup(manual)) setManual(''); }}>
            <Keyboard className="w-4 h-4 me-1" />{t('تحديد')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}