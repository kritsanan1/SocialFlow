import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Share, MessageCircle, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const platformColors: Record<string, string> = {
  facebook: "bg-blue-600",
  instagram: "bg-pink-600", 
  twitter: "bg-sky-500",
  linkedin: "bg-blue-700",
  tiktok: "bg-black",
};

const platformIcons: Record<string, string> = {
  facebook: "📘",
  instagram: "📷",
  twitter: "🐦", 
  linkedin: "💼",
  tiktok: "🎵",
};

export default function RecentPosts() {
  const { data: posts, isLoading } = useQuery({
    queryKey: ["/api/posts"],
    queryFn: async () => {
      const response = await fetch('/api/posts?limit=10', {
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error('Failed to fetch posts');
      }
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Posts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-start space-x-4 p-4 border border-border rounded-lg animate-pulse">
                <div className="flex space-x-2">
                  <div className="w-6 h-6 bg-muted rounded-full"></div>
                  <div className="w-6 h-6 bg-muted rounded-full"></div>
                </div>
                <div className="flex-1">
                  <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Recent Posts</CardTitle>
          <Button variant="ghost" size="sm">
            <ExternalLink className="w-4 h-4 mr-2" />
            View All
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {posts && posts.length > 0 ? (
          <div className="space-y-4">
            {posts.map((post: any) => (
              <div key={post.id} className="flex items-start space-x-4 p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex space-x-2">
                  {post.platforms.map((platform: string) => (
                    <div
                      key={platform}
                      className={`w-6 h-6 ${platformColors[platform] || 'bg-muted'} rounded-full flex items-center justify-center text-white text-xs`}
                    >
                      {platformIcons[platform] || '📱'}
                    </div>
                  ))}
                </div>
                <div className="flex-1">
                  <p className="font-medium mb-2 line-clamp-2">{post.content}</p>
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <span>
                      {post.publishedTime 
                        ? new Date(post.publishedTime).toLocaleDateString()
                        : new Date(post.createdAt).toLocaleDateString()
                      }
                    </span>
                    <Badge variant={post.status === 'published' ? 'default' : 'secondary'}>
                      {post.status}
                    </Badge>
                    <div className="flex items-center space-x-3">
                      <span className="flex items-center">
                        <Heart className="w-4 h-4 text-red-500 mr-1" />
                        0
                      </span>
                      <span className="flex items-center">
                        <Share className="w-4 h-4 text-blue-500 mr-1" />
                        0
                      </span>
                      <span className="flex items-center">
                        <MessageCircle className="w-4 h-4 text-green-500 mr-1" />
                        0
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Share className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold mb-2">No Posts Yet</h3>
            <p className="text-muted-foreground text-sm">
              Create your first post to get started
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
