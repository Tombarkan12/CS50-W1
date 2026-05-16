import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import type { PanInfo } from 'framer-motion';
import type { Email } from '../types';
import EmailCard from './EmailCard';

interface Props {
  email: Email;
  index: number;
  onKeep: () => void;
  onDelete: () => void;
  onUnsubscribe: () => void;
}

const X_THRESHOLD = 110;
const Y_THRESHOLD = 90;

export default function SwipeCard({ email, index, onKeep, onDelete, onUnsubscribe }: Props) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-250, 0, 250], [-18, 0, 18]);

  // Overlay opacities — each clamps via 3-point mapping so they don't bleed into opposite swipes
  const keepOpacity = useTransform(x, [-50, 0, X_THRESHOLD], [0, 0, 1]);
  const deleteOpacity = useTransform(x, [-X_THRESHOLD, 0, 50], [1, 0, 0]);
  const unsubOpacity = useTransform(y, [-20, 0, Y_THRESHOLD], [0, 0, 1]);

  const isTop = index === 0;

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const { offset } = info;
    const absX = Math.abs(offset.x);
    const absY = Math.abs(offset.y);

    if (absX > absY && absX > X_THRESHOLD) {
      if (offset.x > 0) {
        animate(x, 650, { duration: 0.25, ease: 'easeOut' });
        setTimeout(onKeep, 240);
      } else {
        animate(x, -650, { duration: 0.25, ease: 'easeOut' });
        setTimeout(onDelete, 240);
      }
    } else if (absY > absX && offset.y > Y_THRESHOLD) {
      animate(y, 900, { duration: 0.25, ease: 'easeOut' });
      setTimeout(onUnsubscribe, 240);
    } else {
      // Spring back to center
      animate(x, 0, { type: 'spring', stiffness: 400, damping: 30 });
      animate(y, 0, { type: 'spring', stiffness: 400, damping: 30 });
    }
  };

  return (
    <motion.div
      className="absolute inset-4 bg-white rounded-3xl shadow-xl overflow-hidden"
      style={{
        x: isTop ? x : 0,
        y: isTop ? y : index * 14,
        rotate: isTop ? rotate : 0,
        scale: 1 - index * 0.045,
        zIndex: 10 - index,
        cursor: isTop ? 'grab' : 'default',
        touchAction: 'none',
      }}
      drag={isTop}
      dragElastic={0.9}
      dragMomentum={false}
      onDragEnd={isTop ? handleDragEnd : undefined}
      whileTap={isTop ? { cursor: 'grabbing' } : undefined}
    >
      {/* Action overlays — only rendered for the top card */}
      {isTop && (
        <>
          <motion.div
            className="absolute inset-0 bg-green-400/25 flex items-start p-6 z-10 pointer-events-none"
            style={{ opacity: keepOpacity }}
          >
            <span className="text-green-600 text-3xl font-black border-[3px] border-green-600 px-3 py-1 rounded-xl -rotate-12 mt-2">
              KEEP
            </span>
          </motion.div>

          <motion.div
            className="absolute inset-0 bg-red-400/25 flex items-start justify-end p-6 z-10 pointer-events-none"
            style={{ opacity: deleteOpacity }}
          >
            <span className="text-red-600 text-3xl font-black border-[3px] border-red-600 px-3 py-1 rounded-xl rotate-12 mt-2">
              DELETE
            </span>
          </motion.div>

          <motion.div
            className="absolute inset-0 bg-yellow-400/25 flex items-center justify-center z-10 pointer-events-none"
            style={{ opacity: unsubOpacity }}
          >
            <span className="text-yellow-600 text-3xl font-black border-[3px] border-yellow-600 px-3 py-1 rounded-xl">
              UNSUB
            </span>
          </motion.div>
        </>
      )}

      <EmailCard email={email} />
    </motion.div>
  );
}
