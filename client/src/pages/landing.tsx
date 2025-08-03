import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Share2, BarChart3, Calendar, Users, Zap, Shield } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Share2 className="text-white w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              SocialSync
            </h1>
          </div>
          <Button 
            onClick={() => window.location.href = '/api/login'}
            className="gradient-bg hover:opacity-90 transition-opacity"
          >
            Get Started
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-5xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Manage All Your Social Media in One Place
          </h2>
          <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
            Streamline your social media workflow with our comprehensive platform. 
            Create, schedule, and analyze content across all major platforms with ease.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg"
              onClick={() => window.location.href = '/api/login'}
              className="gradient-bg hover:opacity-90 transition-opacity text-lg px-8 py-6"
            >
              Start Free Trial
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="text-lg px-8 py-6 border-primary/20 hover:bg-primary/5"
            >
              Watch Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold mb-4">Everything You Need to Succeed</h3>
          <p className="text-muted-foreground text-lg">
            Powerful features to help you grow your social media presence
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card className="card-shadow hover:shadow-lg transition-shadow border-0">
            <CardContent className="p-6">
              <div className="w-12 h-12 gradient-bg rounded-lg flex items-center justify-center mb-4">
                <Share2 className="text-white w-6 h-6" />
              </div>
              <h4 className="text-xl font-semibold mb-2">Multi-Platform Posting</h4>
              <p className="text-muted-foreground">
                Publish to Facebook, Instagram, Twitter, LinkedIn, and TikTok simultaneously
              </p>
            </CardContent>
          </Card>

          <Card className="card-shadow hover:shadow-lg transition-shadow border-0">
            <CardContent className="p-6">
              <div className="w-12 h-12 gradient-bg rounded-lg flex items-center justify-center mb-4">
                <Calendar className="text-white w-6 h-6" />
              </div>
              <h4 className="text-xl font-semibold mb-2">Smart Scheduling</h4>
              <p className="text-muted-foreground">
                Schedule posts for optimal engagement times across different time zones
              </p>
            </CardContent>
          </Card>

          <Card className="card-shadow hover:shadow-lg transition-shadow border-0">
            <CardContent className="p-6">
              <div className="w-12 h-12 gradient-bg rounded-lg flex items-center justify-center mb-4">
                <BarChart3 className="text-white w-6 h-6" />
              </div>
              <h4 className="text-xl font-semibold mb-2">Advanced Analytics</h4>
              <p className="text-muted-foreground">
                Track performance, engagement, and ROI with comprehensive reporting
              </p>
            </CardContent>
          </Card>

          <Card className="card-shadow hover:shadow-lg transition-shadow border-0">
            <CardContent className="p-6">
              <div className="w-12 h-12 gradient-bg rounded-lg flex items-center justify-center mb-4">
                <Users className="text-white w-6 h-6" />
              </div>
              <h4 className="text-xl font-semibold mb-2">Team Collaboration</h4>
              <p className="text-muted-foreground">
                Work together with your team using roles, permissions, and approval workflows
              </p>
            </CardContent>
          </Card>

          <Card className="card-shadow hover:shadow-lg transition-shadow border-0">
            <CardContent className="p-6">
              <div className="w-12 h-12 gradient-bg rounded-lg flex items-center justify-center mb-4">
                <Zap className="text-white w-6 h-6" />
              </div>
              <h4 className="text-xl font-semibold mb-2">AI-Powered Insights</h4>
              <p className="text-muted-foreground">
                Get content suggestions and optimal posting times powered by AI
              </p>
            </CardContent>
          </Card>

          <Card className="card-shadow hover:shadow-lg transition-shadow border-0">
            <CardContent className="p-6">
              <div className="w-12 h-12 gradient-bg rounded-lg flex items-center justify-center mb-4">
                <Shield className="text-white w-6 h-6" />
              </div>
              <h4 className="text-xl font-semibold mb-2">Enterprise Security</h4>
              <p className="text-muted-foreground">
                Bank-level security with SSO, 2FA, and compliance features
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white/50 backdrop-blur-sm border-y">
        <div className="container mx-auto px-4 py-16">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">10K+</div>
              <div className="text-muted-foreground">Active Users</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">1M+</div>
              <div className="text-muted-foreground">Posts Published</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">5+</div>
              <div className="text-muted-foreground">Platforms Supported</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">99.9%</div>
              <div className="text-muted-foreground">Uptime</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-2xl mx-auto">
          <h3 className="text-3xl font-bold mb-4">Ready to Transform Your Social Media?</h3>
          <p className="text-muted-foreground text-lg mb-8">
            Join thousands of creators and businesses who trust SocialSync for their social media management
          </p>
          <Button 
            size="lg"
            onClick={() => window.location.href = '/api/login'}
            className="gradient-bg hover:opacity-90 transition-opacity text-lg px-8 py-6"
          >
            Get Started Now
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Share2 className="text-white w-4 h-4" />
              </div>
              <span className="font-semibold">SocialSync</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2025 SocialSync. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
