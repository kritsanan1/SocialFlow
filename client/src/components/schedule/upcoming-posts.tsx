import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Clock } from "lucide-react";

const platformColors: Record<string, string> = {
  facebook: "bg-blue-600",
  instagram: "bg-pink-600", 
  twitter: "bg-sky-500",
  linkedin: "bg-blue-700",
  tiktok: "bg-black",
};

export default function UpcomingPosts() {
  const { data: scheduledPosts, isLoading } = useQuery({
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
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Upcoming Posts</CardTitle>
            <div className="h-4 bg-muted rounded w-20 animate-pulse"></div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-start space-x-3 p-3 bg-muted/50 rounded-lg animate-pulse">
                <div className="w-8 h-8 bg-muted rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-muted rounded w-3/4 mb-1"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const postCount = scheduledPosts?.length || 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Upcoming Posts
          </CardTitle>
          <span className="text-sm text-muted-foreground">{postCount} scheduled</span>
        </div>
      </CardHeader>
      <CardContent>
        {scheduledPosts && scheduledPosts.length > 0 ? (
          <div className="space-y-3">
            {scheduledPosts.slice(0, 3).map((post: any, index: number) => {
              const scheduleDate = new Date(post.scheduledTime);
              const isToday = scheduleDate.toDateString() === new Date().toDateString();
              const isTomorrow = scheduleDate.toDateString() === new Date(Date.now() + 24 * 60 * 60 * 1000).toDateString();
              
              let dateText = scheduleDate.toLocaleDateString();
              if (isToday) dateText = "Today";
              else if (isTomorrow) dateText = "Tomorrow";
              
              const timeText = scheduleDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              
              return (
                <div key={post.id} className="flex items-start space-x-3 p-3 bg-muted/30 rounded-lg">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-xs font-bold">
                    {scheduleDate.getDate()}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium line-clamp-1">{post.content}</p>
                    <p className="text-xs text-muted-foreground">{dateText}, {timeText}</p>
                    <div className="flex space-x-1 mt-1">
                      {post.platforms.map((platform: string) => (
                        <div
                          key={platform}
                          className={`w-3 h-3 ${platformColors[platform] || 'bg-muted'} rounded-full`}
                        ></div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <Calendar className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="font-semibold mb-2">No Scheduled Posts</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Schedule your next post to see it here
            </p>
          </div>
        )}
        
        <Button variant="ghost" className="w-full mt-4">
          <Calendar className="w-4 h-4 mr-2" />
          View Calendar
        </Button>
      </CardContent>
    </Card>
  );
}
