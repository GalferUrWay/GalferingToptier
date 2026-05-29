import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Users } from 'lucide-react';
import { format } from 'date-fns';

export default function AdminCustomers() {
  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => base44.entities.User.list('-created_date', 200),
  });

  const { data: orders = [] } = useQuery({
    queryKey: ['all-orders-customers'],
    queryFn: () => base44.entities.Order.list('-created_date', 1000),
  });

  const customerData = users.map(u => {
    const customerOrders = orders.filter(o => o.customer_email === u.email);
    const totalSpent = customerOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
    return { ...u, orderCount: customerOrders.length, totalSpent };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold">Customers</h1>
        <p className="text-muted-foreground text-sm">{users.length} registered users</p>
      </div>

      {users.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-lg font-medium">No customers yet</p>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Orders</TableHead>
                <TableHead>Total Spent</TableHead>
                <TableHead>Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customerData.map(user => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium text-sm">{user.full_name || 'Unknown'}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-xs capitalize">{user.role || 'user'}</Badge>
                  </TableCell>
                  <TableCell className="text-sm">{user.orderCount}</TableCell>
                  <TableCell className="font-heading font-semibold text-sm">R{user.totalSpent.toFixed(2)}</TableCell>
                  <TableCell className="text-xs">{user.created_date ? format(new Date(user.created_date), 'MMM d, yyyy') : '-'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}