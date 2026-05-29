import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Navigate } from 'react-router-dom';

export default function RoleRouter() {
  const { data: user, isLoading } = useQuery({
    queryKey: ['role-router-user'],
    queryFn: () => base44.auth.me(),
  });

  if (isLoading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (user?.role === 'admin') return <Navigate to="/admin" replace />;
  if (user?.role === 'vendor') return <Navigate to="/vendor" replace />;
  return <Navigate to="/shop" replace />;
}