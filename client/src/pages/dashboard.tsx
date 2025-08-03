import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/topbar";
import StatsCards from "@/components/analytics/stats-cards";
import CreatePostForm from "@/components/post/create-post-form";
import RecentPosts from "@/components/post/recent-posts";
import AnalyticsOverview from "@/components/analytics/analytics-overview";
import UpcomingPosts from "@/components/schedule/upcoming-posts";
import TeamActivity from "@/components/team/team-activity";
import ProfileManagement from "@/components/profile/profile-management";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar title="Dashboard" subtitle="Manage your social media presence" />
        
        <main className="flex-1 overflow-y-auto p-6">
          <StatsCards />
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
            <div className="lg:col-span-2 space-y-6">
              <CreatePostForm />
              <RecentPosts />
            </div>
            
            <div className="space-y-6">
              <AnalyticsOverview />
              <UpcomingPosts />
              <TeamActivity />
              <ProfileManagement />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
