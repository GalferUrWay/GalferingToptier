import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, TrendingUp, AlertTriangle, BarChart3, Users, RefreshCw } from 'lucide-react';

export default function AdminAIInsights() {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);

  const { data: sales = [] } = useQuery({
    queryKey: ['ai-sales'],
    queryFn: () => base44.entities.SaleTransaction.filter({ is_voided: false }, '-created_date', 500),
  });

  const { data: vendors = [] } = useQuery({
    queryKey: ['ai-vendors'],
    queryFn: () => base44.entities.Vendor.list(),
  });

  const { data: products = [] } = useQuery({
    queryKey: ['ai-products'],
    queryFn: () => base44.entities.Product.list(),
  });

  const { data: items = [] } = useQuery({
    queryKey: ['ai-items'],
    queryFn: () => base44.entities.ProductItem.list('-created_date', 1000),
  });

  const generateInsights = async () => {
    setLoading(true);

    const salesSummary = sales.slice(0, 100).map(s => ({
      product: s.product_name,
      price: s.sale_price,
      vendor: s.vendor_name,
      date: s.created_date?.split('T')[0],
    }));

    const vendorSummary = vendors.map(v => ({
      name: v.name,
      totalSales: sales.filter(s => s.vendor_id === v.id).length,
      revenue: sales.filter(s => s.vendor_id === v.id).reduce((sum, s) => sum + (s.sale_price || 0), 0),
    }));

    const stockSummary = {
      total: items.length,
      warehouse: items.filter(i => i.status === 'warehouse').length,
      assigned: items.filter(i => i.status === 'assigned').length,
      sold: items.filter(i => i.status === 'sold').length,
      voided: items.filter(i => i.status === 'voided').length,
    };

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are a retail business intelligence analyst. Analyze the following data for a streetwear clothing business called Galfering and provide actionable insights.

SALES DATA (recent ${salesSummary.length} transactions):
${JSON.stringify(salesSummary)}

VENDOR PERFORMANCE:
${JSON.stringify(vendorSummary)}

STOCK STATUS:
${JSON.stringify(stockSummary)}

PRODUCTS: ${products.length} total products

Provide detailed, specific insights with numbers. Be actionable.`,
      response_json_schema: {
        type: "object",
        properties: {
          sales_prediction: {
            type: "object",
            properties: {
              summary: { type: "string" },
              top_products: { type: "array", items: { type: "string" } },
              recommendations: { type: "array", items: { type: "string" } },
            },
          },
          fraud_detection: {
            type: "object",
            properties: {
              risk_level: { type: "string" },
              flags: { type: "array", items: { type: "string" } },
              recommendations: { type: "array", items: { type: "string" } },
            },
          },
          vendor_performance: {
            type: "object",
            properties: {
              summary: { type: "string" },
              top_vendor: { type: "string" },
              recommendations: { type: "array", items: { type: "string" } },
            },
          },
          inventory_insights: {
            type: "object",
            properties: {
              summary: { type: "string" },
              restock_needed: { type: "array", items: { type: "string" } },
              recommendations: { type: "array", items: { type: "string" } },
            },
          },
          customer_intelligence: {
            type: "object",
            properties: {
              summary: { type: "string" },
              trends: { type: "array", items: { type: "string" } },
              recommendations: { type: "array", items: { type: "string" } },
            },
          },
        },
      },
    });

    setInsights(result);
    setLoading(false);
  };

  const Section = ({ title, icon: Icon, color, data }) => {
    if (!data) return null;
    return (
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className={`p-2 rounded-lg ${color}`}>
            <Icon className="w-4 h-4" />
          </div>
          <h3 className="font-heading font-semibold">{title}</h3>
        </div>
        {data.summary && <p className="text-sm text-muted-foreground mb-3">{data.summary}</p>}
        {data.risk_level && (
          <Badge className={`mb-3 ${data.risk_level === 'low' ? 'bg-green-500/10 text-green-600' : data.risk_level === 'high' ? 'bg-destructive/10 text-destructive' : 'bg-accent/10 text-accent'}`}>
            Risk: {data.risk_level}
          </Badge>
        )}
        {data.top_products && data.top_products.length > 0 && (
          <div className="mb-3">
            <p className="text-xs font-medium text-muted-foreground mb-1">Top Products</p>
            <div className="flex flex-wrap gap-1">
              {data.top_products.map((p, i) => <Badge key={i} variant="secondary" className="text-xs">{p}</Badge>)}
            </div>
          </div>
        )}
        {data.top_vendor && <p className="text-sm mb-3"><strong>Top Vendor:</strong> {data.top_vendor}</p>}
        {data.flags?.length > 0 && (
          <div className="mb-3 space-y-1">
            {data.flags.map((f, i) => (
              <p key={i} className="text-xs flex items-start gap-1.5">
                <AlertTriangle className="w-3 h-3 text-accent mt-0.5 shrink-0" />
                {f}
              </p>
            ))}
          </div>
        )}
        {data.trends?.length > 0 && (
          <div className="mb-3 space-y-1">
            {data.trends.map((t, i) => <p key={i} className="text-xs text-muted-foreground">• {t}</p>)}
          </div>
        )}
        {data.restock_needed?.length > 0 && (
          <div className="mb-3">
            <p className="text-xs font-medium text-muted-foreground mb-1">Restock Needed</p>
            <div className="flex flex-wrap gap-1">
              {data.restock_needed.map((r, i) => <Badge key={i} variant="destructive" className="text-xs">{r}</Badge>)}
            </div>
          </div>
        )}
        {data.recommendations?.length > 0 && (
          <div className="space-y-1 pt-3 border-t border-border">
            <p className="text-xs font-medium mb-1">Recommendations</p>
            {data.recommendations.map((r, i) => (
              <p key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                <Sparkles className="w-3 h-3 text-primary mt-0.5 shrink-0" />
                {r}
              </p>
            ))}
          </div>
        )}
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold">AI Insights</h1>
          <p className="text-muted-foreground text-sm">AI-powered business intelligence</p>
        </div>
        <Button onClick={generateInsights} disabled={loading}>
          {loading ? (
            <><RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Analyzing...</>
          ) : (
            <><Sparkles className="w-4 h-4 mr-2" /> Generate Insights</>
          )}
        </Button>
      </div>

      {!insights && !loading && (
        <Card className="p-12 text-center">
          <Sparkles className="w-12 h-12 mx-auto mb-4 text-primary opacity-50" />
          <h3 className="font-heading font-semibold text-lg mb-2">AI Business Intelligence</h3>
          <p className="text-muted-foreground text-sm max-w-md mx-auto mb-6">
            Get AI-powered insights on sales predictions, fraud detection, vendor performance, inventory optimization, and customer intelligence.
          </p>
          <Button onClick={generateInsights}><Sparkles className="w-4 h-4 mr-2" /> Generate Insights</Button>
        </Card>
      )}

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array(5).fill(0).map((_, i) => (
            <Card key={i} className="p-5">
              <div className="space-y-3 animate-pulse">
                <div className="h-5 bg-muted rounded w-1/3" />
                <div className="h-3 bg-muted rounded w-full" />
                <div className="h-3 bg-muted rounded w-2/3" />
                <div className="h-3 bg-muted rounded w-4/5" />
              </div>
            </Card>
          ))}
        </div>
      )}

      {insights && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Section title="Sales Prediction" icon={TrendingUp} color="bg-primary/10 text-primary" data={insights.sales_prediction} />
          <Section title="Fraud Detection" icon={AlertTriangle} color="bg-destructive/10 text-destructive" data={insights.fraud_detection} />
          <Section title="Vendor Performance" icon={BarChart3} color="bg-accent/10 text-accent" data={insights.vendor_performance} />
          <Section title="Inventory Insights" icon={BarChart3} color="bg-green-500/10 text-green-600" data={insights.inventory_insights} />
          <Section title="Customer Intelligence" icon={Users} color="bg-primary/10 text-primary" data={insights.customer_intelligence} />
        </div>
      )}
    </div>
  );
}