import { motion, useReducedMotion } from "framer-motion";

export default function FormEntrance({ children, className }) {
  const reducedMotion = useReducedMotion();
  return <motion.div className={className} initial={reducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, ease: "easeOut" }}>{children}</motion.div>;
}
