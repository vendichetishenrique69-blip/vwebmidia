import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, Clock } from "lucide-react";
import CherryBlossoms from "@/components/CherryBlossoms";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-6">
      <CherryBlossoms />

      {/* Radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-20"
      style={{ background: "radial-gradient(circle, hsl(342 70% 41% / 0.3), transparent 70%)" }} />

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 flex flex-col items-center text-center">
        
        <motion.img
          src="/logo.png"
          alt="Hana Nori"
          className="mb-6 h-28 w-28 md:h-36 md:w-36 drop-shadow-2xl"
          initial={{ y: -20 }}
          animate={{ y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }} />
        

        <h1 className="font-display text-5xl font-bold tracking-wide text-gradient-gold md:text-5xl">
          HANA NORI
        </h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-3 text-lg md:text-xl text-muted-foreground font-body italic">
          
          Seu novo vício oriental
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="mt-4 text-sm text-secondary font-body font-medium tracking-widest uppercase">
          
          Temaki &bull; Poke &bull; Sushi Burguer
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="mt-6 flex items-center gap-4 text-xs text-muted-foreground">
          
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-primary" />
            Garopaba / SC
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-primary" />
            Delivery rápido
          </span>
        </motion.div>

        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate("/cardapio")}
          className="mt-10 rounded-full bg-primary px-10 py-4 text-base font-semibold text-primary-foreground glow-cherry transition-all hover:brightness-110">
          
          Ver Cardápio
        </motion.button>
      </motion.div>
    </div>);

};

export default Index;