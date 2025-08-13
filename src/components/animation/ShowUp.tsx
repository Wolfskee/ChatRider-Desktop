import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-client";

interface ShowUpProps {
  children: React.ReactNode;
  keyId?: string;
}

export default function ShowUp({ children, keyId = "showup" }: ShowUpProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={keyId}
        initial={{ y: 20, opacity: 0, scale: 0.96 }}
        animate={{
          y: 0,
          opacity: 1,
          scale: 1,
          transition: {
            duration: 0.4,
            ease: [0.22, 1, 0.36, 1], 
          },
        }}
        exit={{
          y: -20,
          opacity: 0,
          scale: 0.98,
          transition: { duration: 0.3, ease: "easeInOut" },
        }}
        style={{ width: "100%", height: "100%" }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
