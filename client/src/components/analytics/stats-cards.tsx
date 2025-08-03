import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Edit, Heart, Clock, Share2 } from "lucide-react";

export default function StatsCards() {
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

  const { data: scheduledPosts } = useQuery({
    queryKey: ["/api/posts/scheduled"],
    queryFn: async () => {
      const response = await fetch('/api/posts/scheduled', {
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error('Failed to fetch scheduled posts');
      }
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="h-4 bg-muted rounded w-20 mb-2"></div>
                  <div className="h-8 bg-muted rounded w-16"></div>
                </div>
                <div className="w-12 h-12 bg-muted rounded-lg"></div>
              </div>
              <div className="mt-4 h-4 bg-muted rounded w-24"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const totalPosts = analytics?.total_posts || 0;
  const totalEngagement = analytics?.total_engagement || 0;
  const scheduledCount = scheduledPosts?.length || 0;
  const activePlatforms = analytics?.platform_breakdown 
    ? Object.keys(analytics.platform_breakdown).length 
    : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card className="card-shadow">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm font-medium">Total Posts</p>
              <p className="text-3xl font-bold text-foreground mt-1">{totalPosts}</p>
            </div>
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <Edit className="text-primary w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-success">+12%</span>
            <span className="text-muted-foreground ml-1">vs last month</span>
          </div>
        </CardContent>
      </Card>

      <Card className="card-shadow">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm font-medium">Total Engagement</p>
              <p className="text-3xl font-bold text-foreground mt-1">{totalEngagement.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
              <Heart className="text-success w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-success">+28%</span>
            <span className="text-muted-foreground ml-1">vs last month</span>
          </div>
        </CardContent>
      </Card>

      <Card className="card-shadow">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm font-medium">Scheduled Posts</p>
              <p className="text-3xl font-bold text-foreground mt-1">{scheduledCount}</p>
            </div>
            <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
              <Clock className="text-accent w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-success">+{scheduledCount}</span>
            <span className="text-muted-foreground ml-1">this week</span>
          </div>
        </CardContent>
      </Card>

      <Card className="card-shadow">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm font-medium">Active Platforms</p>
              <p className="text-3xl font-bold text-foreground mt-1">{activePlatforms}</p>
            </div>
            <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
              <Share2 className="text-secondary w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center space-x-1">
            <div className="w-4 h-4 platform-facebook rounded-full"></div>
            <div className="w-4 h-4 platform-twitter rounded-full"></div>
            <div className="w-4 h-4 platform-instagram rounded-full"></div>
            <div className="w-4 h-4 platform-linkedin rounded-full"></div>
            <div className="w-4 h-4 platform-tiktok rounded-full"></div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
