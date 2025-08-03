import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";

export default function TeamActivity() {
  // Mock team activity data - in a real app this would come from an API
  const activities = [
    {
      id: 1,
      user: { initials: "JS", name: "John Smith", color: "bg-green-100 text-green-600" },
      action: "published a post",
      time: "2 minutes ago"
    },
    {
      id: 2,
      user: { initials: "MJ", name: "Maria Johnson", color: "bg-blue-100 text-blue-600" },
      action: "scheduled 3 posts",
      time: "15 minutes ago"
    },
    {
      id: 3,
      user: { initials: "RK", name: "Robert Kim", color: "bg-purple-100 text-purple-600" },
      action: "uploaded media",
      time: "1 hour ago"
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5" />
          Team Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-center space-x-3">
              <div className={`w-8 h-8 ${activity.user.color} rounded-full flex items-center justify-center`}>
                <span className="text-xs font-bold">{activity.user.initials}</span>
              </div>
              <div className="flex-1">
                <p className="text-sm">
                  <span className="font-medium">{activity.user.name}</span> {activity.action}
                </p>
                <p className="text-xs text-muted-foreground">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
