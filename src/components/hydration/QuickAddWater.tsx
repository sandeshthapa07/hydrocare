import { motion } from 'framer-motion';
import { Droplets, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface QuickAddWaterProps {
  onAdd: (amount: number) => void;
}

const quickAmounts = [
  { ml: 200, label: '200ml', icon: '🥛' },
  { ml: 350, label: '350ml', icon: '🥤' },
  { ml: 500, label: '500ml', icon: '🍶' },
  { ml: 750, label: '750ml', icon: '🫗' },
];

export function QuickAddWater({ onAdd }: QuickAddWaterProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-muted-foreground px-1">Quick Add</h3>
      <div className="grid grid-cols-4 gap-2">
        {quickAmounts.map((amount, index) => (
          <motion.button
            key={amount.ml}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onAdd(amount.ml)}
            className="flex flex-col items-center gap-1 p-3 rounded-xl bg-card shadow-card hover:shadow-soft transition-all"
          >
            <span className="text-xl">{amount.icon}</span>
            <span className="text-xs font-medium text-foreground">{amount.label}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
