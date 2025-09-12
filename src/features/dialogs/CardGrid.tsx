import { Card, CardBody, CardHeader } from '@heroui/react';
import { Wand2, Star, AlertTriangle, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import type { CardData } from '@/types/dialogsTypes';

const cardData: CardData[] = [
  {
    id: 'initialize',
    title: 'Initialize/ Training',
    icon: Wand2,
    iconColor: 'text-purple-600',
    bgColor: 'bg-purple-50',
    items: [
      'Explain quantum computing in simple terms →',
      'Got any creative ideas for a 10 year old\'s birthday? →',
      'How do I make an HTTP request in Javascript? →'
    ]
  },
  {
    id: 'testing',
    title: 'Testing Mode',
    icon: Star,
    iconColor: 'text-blue-600',
    bgColor: 'bg-blue-50',
    items: [
      'Remembers what user said earlier in the conversation',
      'Allows user to provide follow-up corrections',
      'Trained to decline inappropriate requests'
    ]
  },
  {
    id: 'standard',
    title: 'Standard Mode',
    icon: AlertTriangle,
    iconColor: 'text-orange-600',
    bgColor: 'bg-orange-50',
    items: [
      'May occasionally generate incorrect information',
      'May occasionally produce harmful instructions or biased',
      'Limited knowledge of world and events after 2021'
    ]
  }
];

export default function CardGrid() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="w-full max-w-6xl"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {cardData.map((card) => {
          const Icon = card.icon;
          return (
            <Card
              key={card.id}
              className="border border-default-200 hover:border-default-300 transition-colors duration-200 rounded-2xl shadow-sm hover:shadow-md"
            >
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 ${card.bgColor} rounded-lg flex items-center justify-center`}>
                    <Icon size={20} className={card.iconColor} />
                  </div>
                  <h3 className="text-lg font-semibold text-default-800">
                    {card.title}
                  </h3>
                </div>
              </CardHeader>
              <CardBody className="pt-0">
                <div className="space-y-3">
                  {card.items.map((item, index) => (
                    <div
                      key={index}
                      className="text-sm text-default-600 leading-relaxed flex items-start gap-2"
                    >
                      {item.includes('→') && (
                        <ArrowRight size={14} className="text-default-400 mt-0.5 flex-shrink-0" />
                      )}
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>
    </motion.div>
  );
}
