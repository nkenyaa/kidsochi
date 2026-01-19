import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Home, ArrowLeft, Search } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-background gradient-mesh flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <GlassCard className="p-8 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.1 }}
            className="w-20 h-20 mx-auto rounded-2xl bg-accent-cyan/15 flex items-center justify-center mb-6"
          >
            <Search className="w-10 h-10 text-accent-cyan" />
          </motion.div>

          <h1 className="font-display text-6xl font-bold text-foreground mb-2">404</h1>
          <h2 className="font-display text-xl font-semibold text-foreground mb-2">
            Страница не найдена
          </h2>
          <p className="text-muted-foreground mb-8">
            Запрашиваемая страница не существует или была перемещена.
          </p>

          <div className="flex flex-col gap-3">
            <Button asChild className="w-full gap-2">
              <Link to="/">
                <Home className="w-4 h-4" />
                На главную
              </Link>
            </Button>
            <Button variant="outline" asChild className="w-full gap-2">
              <Link to="/programs">
                <ArrowLeft className="w-4 h-4" />
                К программам
              </Link>
            </Button>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
};

export default NotFound;
