import React from 'react';
import { Clock, CheckCircle } from 'lucide-react';

export default function OrderTracking({ order }) {
  const statuses = [
    { status: 'pending', label: 'Order Received', icon: CheckCircle },
    { status: 'confirmed', label: 'Confirmed', icon: CheckCircle },
    { status: 'ready_for_pickup', label: 'Ready for Pickup', icon: CheckCircle },
    { status: 'collected', label: 'Collected', icon: CheckCircle },
  ];

  const currentStatusIndex = statuses.findIndex(s => s.status === order?.status);

  return (
    <div className="mt-4 p-4 bg-primary/5 border border-primary/20 rounded-lg">
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-4 h-4 text-primary" />
        <h3 className="font-semibold text-sm">Order Tracking</h3>
      </div>

      <div className="space-y-3">
        {statuses.map((item, index) => (
          <div key={item.status} className="flex items-start gap-3">
            <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
              index <= currentStatusIndex 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-muted text-muted-foreground'
            }`}>
              {index + 1}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium ${
                index <= currentStatusIndex 
                  ? 'text-foreground' 
                  : 'text-muted-foreground'
              }`}>
                {item.label}
              </p>
            </div>
            {index <= currentStatusIndex && (
              <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
            )}
          </div>
        ))}
      </div>

      {order?.notes && (
        <div className="mt-4 pt-4 border-t border-primary/10">
          <p className="text-xs text-muted-foreground mb-1">Notes:</p>
          <p className="text-sm">{order.notes}</p>
        </div>
      )}
    </div>
  );
}
