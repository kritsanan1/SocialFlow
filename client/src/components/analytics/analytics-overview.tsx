import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3 } from "lucide-react";

export default function AnalyticsOverview() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ["/api/analytics"],
    queryFn: async () => {
      const response = await fetch('/api/analytics', {
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error('Failed to fetch analytics');
      }
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Analytics Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48 bg-muted rounded-lg animate-pulse"></div>
        </CardContent>
      </Card>
    );
  }

  const totalReach = analytics?.total_reach || 0;
  const totalImpressions = analytics?.total_impressions || 0;
  const totalEngagement = analytics?.total_engagement || 0;
  const totalPosts = analytics?.total_posts || 0;
  const engagementRate = totalPosts > 0 ? ((totalEngagement / totalPosts) * 100).toFixed(1) : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Analytics Overview
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Performance Chart Placeholder */}
        <div className="h-48 gradient-bg rounded-lg mb-4 flex items-center justify-center">
          <div className="text-white text-center">
            <BarChart3 className="w-12 h-12 mx-auto mb-2" />
            <p className="text-sm opacity-90">Engagement Analytics</p>
            <p className="text-xs opacity-75">Chart visualization integration coming soon</p>
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Reach</span>
            <span className="font-semibold">{totalReach.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Impressions</span>
            <span className="font-semibold">{totalImpressions.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Engagement Rate</span>
            <span className="font-semibold text-success">{engagementRate}%</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
